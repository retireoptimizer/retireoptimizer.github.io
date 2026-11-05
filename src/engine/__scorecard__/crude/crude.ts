import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import type { UserGoal } from '../../recommender';
import type { OptimizeResult } from '../../optimizer';
import { runProjection } from '../../projection';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { optimizerInput } from '../../strategy/optimizerInput';
import { shiftRetirementAge } from '../../retirementAgeShift';
import { calendarYearAge } from '../../../lib/ageUtils';
import { resultFromPolicy } from '../resultFromPolicy';
import { crudeFeasible, crudeSolve, type Candidate, type CrudeOptions, type SolveResult } from './solve';

/**
 * Phase 1 crude engine (redesign-plan §5): crudeSolve inside outer loops that mirror v1's.
 * optimizer.ts is frozen and exports neither its outer loops nor their constants, so the loops
 * are re-implemented here; constants copied from it are marked.
 *
 *  - Max End: one crude solve.
 *  - Max Spending: bracket, bisect over absolute spend to v1's tolerance, then v1's two guard
 *    probes upward; each probe is crudeFeasible, the final spend gets a full solve.
 *  - Earliest Retire: walk Person A's age down from the plan's, as v1 does, with the pre-59
 *    lock inside the solve; stop at the first infeasible age.
 *
 * Within a run, the outer loops warm-start each probe from the last feasible policy (as v1 does
 * and plan §7 specifies): the audit cannot climb out of a run-out policy, so near the boundary
 * the fixed seeds alone under-report feasibility. Never seeded from customPolicy or a previous
 * result: output = f(plan, goal).
 */

/** optimizer.ts SWL_TOL_ABS / SWL_TOL_REL (copied: not exported). */
export const SPEND_TOL = (spend: number) => Math.max(500, spend * 0.0025);
/** Earliest Retire: no pre-tax draw before this age (v1's clamp age). */
export const LOCK_AGE = 59;
/** optimizer.ts min-retirement-age floor (copied). */
const MIN_AGE_FLOOR = 40;
const MAX_EXPAND = 10;
/** optimizer.ts SWL_GUARD_STEPS (copied). */
const GUARD_STEPS = 2;
const MAX_BISECT = 40;

/** Crude-only diagnostics, copied into the scorecard record. */
export interface CrudeInfo { capped: number; probes: number; }
export type CrudeResult = OptimizeResult & { crude: CrudeInfo };

const sumSpend = (p: Plan) => p.expenseStreams.reduce((s, e) => s + e.annualAmount, 0);

function pack(evalPlan: Plan, s: SolveResult, goal: UserGoal, evaluations: number, probes: number,
  extras: Parameters<typeof resultFromPolicy>[3] = {}): CrudeResult {
  const r = resultFromPolicy(evalPlan, s.best.windows, goal, { ...extras, evaluations });
  return { ...r, crude: { capped: s.capped, probes } };
}

/** Opening spend for the bracket, independent of the plan's expense scale (so re-running on an
 *  applied result starts from the same point): balances spread over the horizon plus average
 *  outside income, today's $. */
function spendStart(plan: Plan): number {
  const p = plan.portfolio;
  const bal = (x?: { taxable: number; traditional: number; roth: number }) => (x ? x.taxable + x.traditional + x.roth : 0);
  const n = Math.max(1, householdPlanThroughAgeA(plan) - plan.personA.retirementAge + 1);
  const rows = runProjection(plan).rows.filter((r) => r.ageA >= plan.personA.retirementAge);
  const income = rows.length ? rows.reduce((s, r) => s + (r.totalSS + r.otherIncome) / r.inflationFactor, 0) / rows.length : 0;
  return Math.max(1000, Math.round((bal(p.personA) + bal(p.personB) + income * n) / n / 100) * 100);
}

function maxSpending(plan: Plan, o: CrudeOptions): CrudeResult {
  const goal: UserGoal = 'max-sustainable-spending';
  const base = sumSpend(plan);
  const legacy = plan.assumptions.legacyTargetTaxAdjReal ?? 0;
  // Zero-expense plans get v1's proxy stream so the projection sees real spending.
  const basePlan: Plan = base > 0 ? plan : {
    ...plan,
    expenseStreams: [{
      id: '__amort_proxy__', description: 'Spending', whose: 'Household', startAge: plan.personA.retirementAge,
      end: { mode: 'lastSurvivor' }, survivorPct: 1, annualAmount: 1, inflationPct: { mode: 'cpi' },
    }],
  };
  const scaleBase = base > 0 ? base : 1;
  const scaleTo = (d: number): Plan => ({ ...basePlan, expenseStreams: basePlan.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * d / scaleBase })) });
  const meets = (c: Candidate) => !c.ranOut && c.proj.endTaxAdjustedReal >= legacy;

  let evaluations = 0, probes = 0;
  /** Policy of the highest feasible spend so far: the warm start for later probes. */
  let warm: BlendWindow[] | undefined;
  const feasible = (d: number) => {
    probes++;
    const f = crudeFeasible(scaleTo(d), meets, o, warm);
    evaluations += f.evaluations;
    if (f.feasible) warm = f.windows;
    return f.feasible;
  };

  const s0 = spendStart(plan);
  let lo: number | null = null, hi: number;
  if (feasible(s0)) {
    lo = s0; hi = s0 * 2;
    for (let i = 0; i < MAX_EXPAND && feasible(hi); i++) { lo = hi; hi *= 2; }
  } else {
    hi = s0;
    let d = s0 / 2;
    for (let i = 0; i < MAX_EXPAND; i++, d /= 2) {
      if (feasible(d)) { lo = d; break; }
      hi = d;
    }
  }
  if (lo != null) {
    let a: number = lo;
    for (let i = 0; i < MAX_BISECT && hi - a > SPEND_TOL(a); i++) {
      const mid = (a + hi) / 2;
      if (feasible(mid)) a = mid; else hi = mid;
    }
    // v1's bounded-loss guard: probe hi (the lowest spend seen to fail), then step up by one
    // tolerance, promoting each feasible probe.
    for (let i = 0; i < GUARD_STEPS; i++) {
      const d = i === 0 && hi > a ? hi : a + SPEND_TOL(a);
      if (!feasible(d)) break;
      a = d;
    }
    lo = a;
  }
  const spend = lo ?? hi; // nothing feasible: the smallest spend probed (ships ranOut / legacy missed)
  const evalPlan = scaleTo(spend);
  const s = crudeSolve(evalPlan, o, warm);
  return pack(evalPlan, s, goal, evaluations + s.evaluations, probes, {
    recommendedAnnualSpend: spend,
    solvedSpendingMultiplier: base > 0 ? spend / base : NaN,
  });
}

function earliestRetire(plan: Plan, o: CrudeOptions): CrudeResult {
  const goal: UserGoal = 'min-retirement-age';
  const lock = { ...o, lockAge: LOCK_AGE };
  const startAge = plan.personA.retirementAge;
  const minAge = Math.max(calendarYearAge(plan.personA.dob), MIN_AGE_FLOOR);
  const meets = (c: Candidate) => !c.ranOut && c.valid;
  let evaluations = 0, probes = 0;
  const owns = plan.conversion.optimize ?? true;
  let best: number | null = null;
  // Warm start: the next-older age's feasible policy with the new first year taxable-first (v1's
  // rule); crudeFeasible moves any pre-59 pre-tax share to Roth.
  let warm: BlendWindow[] | undefined;
  let bestWarm: BlendWindow[] | undefined;
  for (let age = startAge; age >= minAge; age--) {
    probes++;
    const front: BlendWindow = { fromAge: age, toAge: age, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: owns ? 0 : undefined };
    const seed = warm && [front, ...warm.filter((w) => w.fromAge > age)];
    const f = crudeFeasible(shiftRetirementAge(plan, age), meets, lock, seed);
    evaluations += f.evaluations;
    if (!f.feasible) break;
    best = age;
    warm = bestWarm = f.windows;
  }
  const age = best ?? startAge;
  const evalPlan = best != null ? shiftRetirementAge(plan, age) : plan;
  const s = crudeSolve(evalPlan, lock, bestWarm);
  return pack(evalPlan, s, goal, evaluations + s.evaluations, probes, { solvedRetirementAge: age });
}

export function crudeOptimize(livePlan: Plan, goal: UserGoal, o: CrudeOptions = {}): CrudeResult {
  const plan = optimizerInput(livePlan);
  if (goal === 'max-end-balance') {
    const s = crudeSolve(plan, o);
    return pack(plan, s, goal, s.evaluations, 0);
  }
  if (goal === 'max-sustainable-spending') return maxSpending(plan, o);
  if (goal === 'min-retirement-age') return earliestRetire(plan, o);
  throw new Error(`crude: unknown goal ${goal}`);
}
