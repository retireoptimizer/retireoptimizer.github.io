import type { Plan } from '../../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { REC_GOALS } from '../../recommender';
import { applyResultToPlan } from '../../applyOptimizerResult';
import { shiftRetirementAge } from '../../retirementAgeShift';
import { calendarYearAge } from '../../../lib/ageUtils';
import { FED_BRACKETS_MFJ } from '../../taxConstants';
import { mulberry32 } from '../../returnModels';
import { earlyLockAge } from '../../earlyWithdrawal';
import type { OptimizeResult } from '../../optimizer';
import { auditPolicy, contractClean, expandPerYear, policyStartAge, type AuditOptions } from './audit';

/**
 * Independent verifier for the optimizer scorecard (redesign-plan §4.4).
 *
 * Judges a finished OptimizeResult on the plan it was scored against (applyResultToPlan: solved
 * spend / age). Four checks, none of which share code with the optimizer under test:
 *   audit       — the frozen audit with a configuration no optimizer uses (finer shifts, 20 rounds)
 *   perturb     — seeded random multi-year perturbations of the result, each re-audited; finds
 *                 basins the audit's moves can't reach from the result itself
 *   floor       — best constant split (45) and preset ordering (6) with no optimizer conversions
 *   boundary    — Max Spending: can the verifier fund spend + tolerance? Earliest Retire: can it fund
 *                 one year earlier under the pre-59 lock? Either "yes" means the goal stopped short.
 * The gap is max(audit, perturb) − metric: a lower bound on how far the result is from optimal.
 *
 * P5.5 (redesign-plan §0.7 2026-11-27): only contract-clean policies count (`contractClean`: no
 * conversion + Roth draw in one year when the policy owns conversions, no pre-59 pre-tax draw under
 * the lock), for the audit, the perturbations, the floor and both boundary checks; and the policy
 * is read from its earliest window (`policyStartAge`), not from person A's retirement age.
 */

export interface VerifyOptions {
  /** Perturbation starts. Default 12; 0 disables. */
  perturbations?: number;
  /** Evaluation budget per audit run. Default 20000 for the main audit, 4000 per perturbation. */
  auditBudget?: number;
  perturbBudget?: number;
  /** Run the goal boundary check. Default true. */
  boundary?: boolean;
  seed?: number;
}

export interface BoundaryCheck {
  /** Spend (today's $) or age probed. */
  probe: number;
  /** True when the verifier found a policy meeting the goal at the probe: the result stopped short. */
  feasible: boolean;
  /** After-tax end balance the verifier reached at the probe (today's $). */
  endValue: number;
}

export interface VerifyResult {
  /** Max-end score of the shipped result on its applied plan (today's $). */
  baseScore: number;
  auditScore: number;
  perturbScore: number;
  /** max(audit, perturb) − base. ≥ 0. */
  gap: number;
  gapPct: number;
  floorScore: number;
  /** floor − base. > 0 means a hand-set policy beats the result. */
  floorMargin: number;
  inversionsBefore: number;
  inversionsAfter: number;
  boundary?: BoundaryCheck;
  evaluations: number;
}

const score = REC_GOALS['max-end'].score;

/** Same tolerance the v1 bisection stops at (optimizer.ts SWL_TOL_ABS / SWL_TOL_REL). Copied, not
 *  imported, so the verifier doesn't move if an optimizer constant does. */
export const SPEND_TOL = (spend: number) => Math.max(500, spend * 0.0025);

/** Pre-59½ lock (P7.0, §0.7 2026-11-30): every goal, unless the plan allows early withdrawals. Shares
 *  before the age stay pre-tax-free (every pre-tax owner under 59½); `contractClean` checks the rows.
 *  -Infinity: no lock. The dates of birth are fixed, so the age does not move with retirement. */
const lockAgeOf = (plan: Plan): number => earlyLockAge(plan) ?? -Infinity;

const VERIFIER_AUDIT: AuditOptions = { shiftDeltas: [20000, 5000, 1000, 500, 250], maxRounds: 20 };

const perYear = (plan: Plan, policy: BlendPolicy) =>
  expandPerYear(policy, policyStartAge(plan, policy), householdPlanThroughAgeA(plan));

const project = (plan: Plan, windows: BlendWindow[]) => runProjection(plan, { policy: { windows, source: 'optimizer' } });

/** Best constant-split policy (no optimizer conversions; a mode-owned schedule is kept) and best
 *  preset ordering. Respects the pre-59½ lock when given (presets only when contract-clean). */
export function floorScore(plan: Plan, ownsConv: boolean, lockAge = -Infinity): { score: number; evaluations: number } {
  const retireAge = plan.personA.retirementAge;
  const planToAge = householdPlanThroughAgeA(plan);
  const steps = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
  let best = -Infinity, evaluations = 0;
  for (const a of steps) for (const b of steps) {
    if (a + b > 1 + 1e-9) continue;
    const windows: BlendWindow[] = [];
    for (let age = retireAge; age <= planToAge; age++) {
      const trad = age < lockAge ? 0 : b;
      windows.push({ fromAge: age, toAge: age, pctTaxable: a, pctTraditional: trad, pctRoth: Math.max(0, 1 - a - trad), convAmt: ownsConv ? 0 : undefined });
    }
    const p = project(plan, windows);
    evaluations++;
    if (!p.ranOut && contractClean(p, false, lockAge)) best = Math.max(best, score(p));
  }
  {
    const conversion = ownsConv ? { ...plan.conversion, mode: 'off' as const, optimize: false } : plan.conversion;
    const presets: Array<[Plan['withdrawalStrategy'], number]> = [
      ['taxfirst', plan.withdrawalBracketCeiling], ['rothfirst', plan.withdrawalBracketCeiling],
      ['tradfirst', plan.withdrawalBracketCeiling], ['proportional', plan.withdrawalBracketCeiling],
      ['bracketfill', FED_BRACKETS_MFJ[1][0]], ['bracketfill', FED_BRACKETS_MFJ[2][0]],
    ];
    for (const [withdrawalStrategy, withdrawalBracketCeiling] of presets) {
      const p = runProjection({ ...plan, withdrawalStrategy, withdrawalBracketCeiling, customPolicy: undefined, conversion });
      evaluations++;
      if (!p.ranOut && contractClean(p, false, lockAge)) best = Math.max(best, score(p));
    }
  }
  return { score: best, evaluations };
}

/** Random multi-year perturbation: 2–5 years, pre-tax share ±5–20 pt against Roth or taxable, and
 *  conversion ±$5–30K where the policy owns conversions. Locked years never gain pre-tax share. */
function perturb(windows: BlendWindow[], rand: () => number, lockAgeIdx: number): BlendWindow[] {
  const out = windows.map((w) => ({ ...w }));
  const n = 2 + Math.floor(rand() * 4);
  for (let k = 0; k < n; k++) {
    const i = Math.floor(rand() * out.length);
    const w = out[i];
    const d = (0.05 + rand() * 0.15) * (rand() < 0.5 ? -1 : 1);
    const into = rand() < 0.5 ? 'pctRoth' : 'pctTaxable';
    const trad = Math.min(1, Math.max(0, w.pctTraditional + d));
    const delta = trad - w.pctTraditional;
    if (!(i < lockAgeIdx && delta > 0) && w[into] - delta >= 0) {
      w.pctTraditional = Math.round(trad * 10000) / 10000;
      w[into] = Math.max(0, Math.round((w[into] - delta) * 10000) / 10000);
    }
    if (w.convAmt != null) w.convAmt = Math.max(0, Math.round(w.convAmt + (5000 + rand() * 25000) * (rand() < 0.5 ? -1 : 1)));
  }
  return out;
}

/** Can the verifier fund the plan? Audits from `seed` and reports the best feasible end value. */
function bestFeasible(plan: Plan, seed: BlendWindow[], lockAge: number, budget: number): { proj: ProjectionResult; evaluations: number } {
  const a = auditPolicy(plan, { windows: seed, source: 'optimizer' }, { ...VERIFIER_AUDIT, maxEvaluations: budget, lockPreTaxBeforeAge: lockAge });
  return { proj: a.projection, evaluations: a.evaluations };
}

export function verifyResult(livePlan: Plan, result: OptimizeResult, opts: VerifyOptions = {}): VerifyResult {
  const applied = applyResultToPlan(livePlan, result);
  const policy = applied.customPolicy as BlendPolicy;
  const windows = perYear(applied, policy);
  const ownsConv = windows.some((w) => w.convAmt != null);
  const lockAge = lockAgeOf(applied);
  const lock = lockAge > -Infinity ? { lockPreTaxBeforeAge: lockAge } : {};
  let evaluations = 0;

  const main = auditPolicy(applied, policy, { ...VERIFIER_AUDIT, ...lock, maxEvaluations: opts.auditBudget ?? 20000 });
  evaluations += main.evaluations;
  const baseScore = main.baseScore;

  let perturbScore = -Infinity;
  const rand = mulberry32(opts.seed ?? 7);
  const lockIdx = lockAge - windows[0].fromAge;
  for (let k = 0; k < (opts.perturbations ?? 12); k++) {
    const start = perturb(main.policy.windows, rand, lockIdx);
    const a = auditPolicy(applied, { windows: start, source: 'optimizer' }, { ...VERIFIER_AUDIT, ...lock, maxEvaluations: opts.perturbBudget ?? 4000 });
    evaluations += a.evaluations;
    if (!a.auditedRanOut && contractClean(a.projection, ownsConv, lockAge)) perturbScore = Math.max(perturbScore, a.auditedScore);
  }

  const floor = floorScore(applied, ownsConv, lockAge);
  evaluations += floor.evaluations;

  const bestScore = Math.max(main.auditedRanOut ? -Infinity : main.auditedScore, perturbScore);
  const gap = Number.isFinite(bestScore) && !main.baseRanOut ? Math.max(0, bestScore - baseScore) : 0;

  let boundary: BoundaryCheck | undefined;
  if (opts.boundary ?? true) {
    if (result.goal === 'max-sustainable-spending' && result.recommendedAnnualSpend != null) {
      const spend = result.recommendedAnnualSpend;
      const probe = spend + SPEND_TOL(spend);
      const scale = probe / spend;
      const up: Plan = { ...applied, expenseStreams: applied.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * scale })) };
      const legacy = applied.assumptions.legacyTargetTaxAdjReal ?? 0;
      const seedWindows = main.auditedRanOut ? windows : main.policy.windows;
      const f = bestFeasible(up, seedWindows, lockAge, opts.auditBudget ?? 20000);
      evaluations += f.evaluations;
      boundary = { probe, feasible: !f.proj.ranOut && f.proj.endTaxAdjustedReal >= legacy && contractClean(f.proj, ownsConv, lockAge), endValue: f.proj.endTaxAdjustedReal };
    } else if (result.goal === 'min-retirement-age' && result.solvedRetirementAge != null) {
      const probe = result.solvedRetirementAge - 1;
      const floorAge = Math.max(calendarYearAge(livePlan.personA.dob), 40);
      if (probe >= floorAge) {
        const earlier = shiftRetirementAge(livePlan, probe);
        // Seed: the shipped schedule, the new first year taxable-first, pre-lock pre-tax moved to Roth.
        const seed = expandPerYear(policy, Math.min(probe, policyStartAge(earlier, policy)), householdPlanThroughAgeA(earlier)).map((w) =>
          w.fromAge < lockAge ? { ...w, pctRoth: w.pctRoth + w.pctTraditional, pctTraditional: 0 } : w);
        const f = bestFeasible(earlier, seed, lockAge, opts.auditBudget ?? 20000);
        evaluations += f.evaluations;
        const fl = floorScore(earlier, ownsConv, lockAge);
        evaluations += fl.evaluations;
        const clean = !f.proj.ranOut && contractClean(f.proj, ownsConv, lockAge);
        boundary = { probe, feasible: clean || Number.isFinite(fl.score), endValue: Math.max(clean ? f.proj.endTaxAdjustedReal : -Infinity, fl.score) };
      }
    }
  }

  return {
    baseScore,
    auditScore: main.auditedScore,
    perturbScore,
    gap,
    gapPct: Math.abs(baseScore) > 1 ? (gap / Math.abs(baseScore)) * 100 : 0,
    floorScore: floor.score,
    floorMargin: floor.score - baseScore,
    inversionsBefore: main.baseInversions.length,
    inversionsAfter: main.auditedInversions.length,
    boundary,
    evaluations,
  };
}
