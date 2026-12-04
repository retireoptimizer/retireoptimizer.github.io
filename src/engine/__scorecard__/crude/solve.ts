import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { auditPolicy } from '../../audit/optimalityAudit';
import { plusSeeds } from './plusSeeds';

/**
 * Phase 1 crude inner solve (redesign-plan §5). Test-only yardstick for the move set, not a fix:
 * the fixed seed set of §2 (three constant splits, no conversions), each improved with the
 * original audit's moves at its default configuration. Best of seeds wins on a strict > $1 gain,
 * depletion first, in a fixed order.
 *
 * The outer goals may pass one warm start (the last feasible policy of the same run); see
 * crudeFeasible. Nothing is read from a previous result: output = f(plan, goal).
 *
 * Constraints:
 *  - Mode-owned conversions: seeds carry convAmt undefined, and auditPolicy only builds conversion
 *    moves for windows with a numeric convAmt, so none are ever written.
 *  - Pre-tax lock (Earliest Retire): auditPolicy only refuses to raise a year's pre-tax share above
 *    its input, so the seeds start pre-lock years at 0 (share moved to Roth, as v1's clamp does).
 *    The projection still refills taxable → pre-tax → Roth when buckets run dry, so every
 *    candidate is also checked on its rows and only lock-respecting ones are valid.
 */

export interface CrudeOptions {
  /** Audit evaluation budget per seed. Default: the audit's own default (20000). */
  auditBudget?: number;
  /** P1.3 crude+: add v1's preset and bracket-fill conversion screens as seeds (plusSeeds). */
  plus?: boolean;
}

export interface SolveOptions extends CrudeOptions {
  /** No pre-tax draw before this Person A age (Earliest Retire: 59). */
  lockAge?: number;
}

export interface Candidate {
  windows: BlendWindow[];
  proj: ProjectionResult;
  score: number;
  ranOut: boolean;
  /** Respects the pre-tax lock in every row. */
  valid: boolean;
}

export interface SolveResult {
  best: Candidate;
  evaluations: number;
  /** Seeds whose audit stopped on the budget or round cap rather than converging. */
  capped: number;
}

export const SEED_SPLITS = [
  { pctTaxable: 1, pctTraditional: 0, pctRoth: 0 },
  { pctTaxable: 0, pctTraditional: 1, pctRoth: 0 },
  { pctTaxable: 0, pctTraditional: 0, pctRoth: 1 },
] as const;

export function seeds(plan: Plan, lockAge = -Infinity): BlendWindow[][] {
  const owns = plan.conversion.optimize ?? true;
  const from = plan.personA.retirementAge, to = householdPlanThroughAgeA(plan);
  return SEED_SPLITS.map((s) => {
    const out: BlendWindow[] = [];
    for (let age = from; age <= to; age++) {
      const w = age < lockAge ? { ...s, pctTraditional: 0, pctRoth: s.pctRoth + s.pctTraditional } : s;
      out.push({ fromAge: age, toAge: age, ...w, convAmt: owns ? 0 : undefined });
    }
    return out;
  });
}

export const lockHolds = (proj: ProjectionResult, lockAge = -Infinity): boolean =>
  !proj.rows.some((r) => r.ageA < lockAge && r.netSpend > 0 && r.wdTrd > 1);

export function candidate(plan: Plan, windows: BlendWindow[], lockAge?: number): Candidate {
  const proj = runProjection(plan, { policy: { windows, source: 'optimizer' } });
  return { windows, proj, score: proj.endTaxAdjustedReal, ranOut: proj.ranOut, valid: lockHolds(proj, lockAge) };
}

/** Depletion first, then a strict gain above $1. */
export const better = (a: Candidate, b: Candidate): boolean =>
  a.ranOut !== b.ranOut ? !a.ranOut : a.score > b.score + 1;

function audit(plan: Plan, seed: BlendWindow[], o: SolveOptions) {
  const a = auditPolicy(plan, { windows: seed, source: 'optimizer' }, {
    ...(o.auditBudget != null ? { maxEvaluations: o.auditBudget } : {}),
    ...(o.lockAge != null ? { lockPreTaxBeforeAge: o.lockAge } : {}),
  });
  const c: Candidate = { windows: a.policy.windows, proj: a.projection, score: a.auditedScore, ranOut: a.auditedRanOut, valid: lockHolds(a.projection, o.lockAge) };
  return { c, evaluations: a.evaluations, capped: !a.converged };
}

/** Pre-lock years of a warm start moved off pre-tax, the same rule the seeds use. */
const locked = (ws: BlendWindow[], lockAge = -Infinity): BlendWindow[] =>
  ws.map((w) => (w.fromAge < lockAge && w.pctTraditional > 0 ? { ...w, pctTraditional: 0, pctRoth: w.pctRoth + w.pctTraditional } : w));

/** The solve's seed list: the fixed seeds, then (crude+) the screens, lock applied, duplicates dropped. */
function seedList(plan: Plan, o: SolveOptions): BlendWindow[][] {
  const all = [...seeds(plan, o.lockAge), ...(o.plus ? plusSeeds(plan).map((ws) => locked(ws, o.lockAge)) : [])];
  const seen = new Set<string>();
  return all.filter((ws) => { const k = JSON.stringify(ws); return !seen.has(k) && !!seen.add(k); });
}

/** Full solve: every seed (then the warm start, if any) and its audited result; best valid
 *  candidate wins (best overall when none is valid, so the caller can see the failure). */
export function crudeSolve(plan: Plan, o: SolveOptions = {}, warm?: BlendWindow[]): SolveResult {
  const cands: Candidate[] = [];
  let evaluations = 0, capped = 0;
  for (const s of [...seedList(plan, o), ...(warm ? [locked(warm, o.lockAge)] : [])]) {
    cands.push(candidate(plan, s, o.lockAge));
    const a = audit(plan, s, o);
    cands.push(a.c);
    evaluations += 1 + a.evaluations;
    if (a.capped) capped++;
  }
  const pool = cands.some((c) => c.valid) ? cands.filter((c) => c.valid) : cands;
  let best = pool[0];
  for (const c of pool.slice(1)) if (better(c, best)) best = c;
  return { best, evaluations, capped };
}

export interface Probe {
  feasible: boolean;
  evaluations: number;
  /** When feasible: the audited policy that meets the goal (the next probe's warm start). */
  windows?: BlendWindow[];
}

/** Feasibility probe for the outer goals. The audit scores a run-out policy as 0 whatever it does,
 *  so it cannot climb out of depletion: near the boundary every seed runs out and the moves have
 *  no signal. Like v1 (and plan §7), the outer loop therefore passes the last feasible policy as a
 *  warm start, tried first. Order: audited warm start; raw seeds; audited seeds. The first
 *  candidate that meets the goal settles it (a real projection, so a "yes" is exact); a raw seed
 *  that meets it is audited once so the warm start handed on carries the most slack. */
export function crudeFeasible(plan: Plan, meets: (c: Candidate) => boolean, o: SolveOptions = {}, warm?: BlendWindow[]): Probe {
  const ss = seedList(plan, o);
  let evaluations = 0;
  if (warm) {
    const a = audit(plan, locked(warm, o.lockAge), o);
    evaluations += a.evaluations;
    if (meets(a.c)) return { feasible: true, evaluations, windows: a.c.windows };
  }
  for (const s of ss) {
    evaluations++;
    if (!meets(candidate(plan, s, o.lockAge))) continue;
    const a = audit(plan, s, o);
    evaluations += a.evaluations;
    return { feasible: true, evaluations, windows: meets(a.c) ? a.c.windows : s };
  }
  for (const s of ss) {
    const a = audit(plan, s, o);
    evaluations += a.evaluations;
    if (meets(a.c)) return { feasible: true, evaluations, windows: a.c.windows };
  }
  return { feasible: false, evaluations };
}
