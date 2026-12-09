/** Linearization passes (spec §5.3, redesign P3.1): reference → constants → `proposeSolve` →
 *  realize → engine → re-extract constants (refreshing the gain fraction, RMD rate, frozen
 *  residuals and mode-owned conversions) → solve again, warm-started from the previous pass's
 *  values. Stops when the engine score moves < `tol` between passes, when a pass does not beat the
 *  best by `tol`, after `maxPasses`, or when the
 *  model finds no feasible policy (the plan runs out: the LP proposes nothing for this run).
 *
 *  Every score here is the engine's (`endTaxAdjustedReal`); the model score is reported beside it
 *  as the model-vs-engine gap. The best engine-scored policy wins (not running out first). */
import type { Highs } from 'highs';
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy } from '../../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../../projection';
import { optimizerOwnsConversions } from '../../../strategy/optimizerInput';
import { decisionYears } from '../../core/years';
import { extractConstants, type PlanConstants } from './constants';
import { coverage, type Coverage } from './coverage';
import { bracketFillSizing } from './convSizing';
import type { ModelOptions } from './model';
import { proposeSolve, type ProposeOptions } from './search';
import type { LpStatus } from './solve';
import { applyLock } from '../seeds';
import { drawTargets, realize, type RealizeOptions, type RealizeResult } from './realize';

export interface PassesOptions {
  /** Default 4 (spec §5.3). */
  maxPasses?: number;
  /** Stop when the engine score moves less than this between passes ($ real), or when a pass
   *  does not beat the best so far by this much (re-linearizing at a worse point diverged on G). Default 10. */
  tol?: number;
  propose?: Omit<ProposeOptions, 'start' | 'model'>;
  realize?: Omit<RealizeOptions, 'owns'>;
  /** Earliest Retire (P4.2): the model's pre-tax lock, and every realized policy's pre-lock
   *  pre-tax share moved to Roth (`applyLock`) before the engine scores it. */
  lockAge?: number;
  /** The fraction of `maxPasses` done, between passes and between each pass's solves (progress only). */
  onProgress?: (frac: number) => void;
}

export interface PassRecord {
  pass: number;
  status: LpStatus | 'none';
  /** Model score of the proposal (engine units). */
  modelScore: number;
  /** Engine score of the realized policy. */
  engineScore: number;
  ranOut: boolean;
  /** modelScore − engineScore. */
  scoreGap: number;
  /** The MILP's dual bound in engine units (`endTaxAdjustedReal`): a bound on the model inside this
   *  pass's trust region at this pass's constants, not on the engine. The drift penalty and the two
   *  1e-6 tie-breaks are not added back (≲ $1 per year). null without one. */
  bound: number | null;
  /** Realize: max |Δdraw| ($ nominal), its age, conversion mismatch, engine runs. */
  residual: number;
  residualAge: number;
  convResidual: number;
  realizeIters: number;
  worst?: RealizeResult['worst'];
  /** `proposeSolve` passes and HiGHS seconds. */
  solvePasses: number;
  solveSeconds: number;
  /** Warm start was infeasible in the refreshed model; this pass re-centred on the reference. */
  restarted: boolean;
}

export type PassesStop = 'converged' | 'noGain' | 'maxPasses' | 'noProposal';

export interface Candidate { policy: BlendPolicy; proj: ProjectionResult; score: number; ranOut: boolean }

export interface PassesResult {
  reference: Candidate;
  passes: PassRecord[];
  /** Best of the reference and every realized pass (not running out first, then score). */
  best: Candidate & { pass: number };
  stop: PassesStop;
  /** Coverage at the linearization reference of the last pass. */
  coverage: Coverage;
  seconds: number;
}

export const PASSES_DEFAULTS = { maxPasses: 4, tol: 10 };

const candidate = (policy: BlendPolicy, proj: ProjectionResult): Candidate =>
  ({ policy, proj, score: proj.endTaxAdjustedReal, ranOut: proj.ranOut });

/** `policy` with the pre-lock pre-tax share moved to Roth, re-projected (`runs` = 1) only when
 *  that changed it. */
function lockedCandidate(plan: Plan, policy: BlendPolicy, proj: ProjectionResult, lockAge?: number): Candidate & { runs: number } {
  const windows = lockAge == null ? policy.windows : applyLock(policy.windows, lockAge);
  if (windows.every((w, i) => w === policy.windows[i])) return { ...candidate(policy, proj), runs: 0 };
  const locked = { ...policy, windows };
  return { ...candidate(locked, runProjection(plan, { policy: locked })), runs: 1 };
}

/** Not running out first, then a strictly higher score. */
export const beats = (a: Candidate, b: Candidate): boolean => (a.ranOut !== b.ranOut ? !a.ranOut : a.score > b.score);

/** Phase 3 pass-0 reference until seeds exist (§12): constant 75% pre-tax / 25% Roth from the first
 *  year either person is retired, no conversions (mode-owned: the plan's mode). */
export function crudeReference(plan: Plan): BlendPolicy {
  const { from } = decisionYears(plan);
  const owns = optimizerOwnsConversions(plan.conversion);
  return { windows: [{ fromAge: from, toAge: 120, pctTaxable: 0, pctTraditional: 0.75, pctRoth: 0.25, convAmt: owns ? 0 : undefined }], source: 'optimizer' };
}

/** Model options owned by the plan's conversion mode at a linearization reference: mode-owned
 *  conversions are fixed, bracket-fill sized by the plan's own rule measured there. */
export function passModel(plan: Plan, x: { policy: BlendPolicy; proj: ProjectionResult }, c: PlanConstants): Pick<ModelOptions, 'fixConversions' | 'convSizing'> {
  const owns = optimizerOwnsConversions(plan.conversion);
  return { fixConversions: !owns, ...(owns ? {} : { convSizing: bracketFillSizing(plan, x.policy, x.proj, c) }) };
}

export function linearizationPasses(highs: Highs, plan: Plan, reference: BlendPolicy, opts: PassesOptions = {}): PassesResult {
  const o = { ...PASSES_DEFAULTS, ...opts };
  const owns = optimizerOwnsConversions(plan.conversion);
  const lock = o.lockAge != null ? { lockAge: o.lockAge } : {};
  const modelAt = (x: Candidate, cx: PlanConstants): ModelOptions => ({ ...passModel(plan, x, cx), ...lock });
  const t0 = performance.now();

  const ref = candidate(reference, runProjection(plan, { policy: reference }));
  let best: Candidate & { pass: number } = { ...ref, pass: 0 };
  // The current linearization reference: constants are extracted from its projection.
  let at: Candidate = ref;
  let c: PlanConstants = extractConstants(plan, at.proj);
  let cov: Coverage = coverage(plan, c, [], { rows: at.proj.rows, policy: at.policy });
  let model = modelAt(at, c);
  let prevScore = ref.score;
  let start: ReadonlyMap<string, number> | undefined;
  const passes: PassRecord[] = [];
  let stop: PassesStop = 'maxPasses';

  for (let p = 1; p <= o.maxPasses; p++) {
    if (p > 1) o.onProgress?.((p - 1) / o.maxPasses);
    const onSolve = o.onProgress && ((done: number, max: number) => o.onProgress!((p - 1 + done / max) / o.maxPasses));
    let r = proposeSolve(highs, c, { ...o.propose, model, ...(start ? { start } : {}), ...(onSolve ? { onSolve } : {}) });
    let restarted = false;
    // A warm start from the previous model can sit outside the refreshed one's trust region
    // feasibility; the reference centre (the realized policy, evaluated) is always feasible.
    if (start && (r.status === 'none' || r.status === 'infeasible')) {
      const again = proposeSolve(highs, c, { ...o.propose, model });
      again.seconds += r.seconds;
      r = again;
      restarted = true;
    }
    cov = coverage(plan, c, r.frozenKinds, { rows: at.proj.rows, policy: at.policy });
    if (r.status === 'none' || r.status === 'infeasible' || !r.lp) {
      passes.push({ pass: p, status: r.status, modelScore: NaN, engineScore: NaN, ranOut: true, scoreGap: NaN, bound: null, residual: NaN,
        residualAge: -1, convResidual: NaN, realizeIters: 0, solvePasses: r.passes.length, solveSeconds: r.seconds, restarted });
      stop = 'noProposal';
      break;
    }
    const targets = drawTargets(c, r.lp, r.values);
    const z = realize(plan, c, targets, { ...o.realize, owns });
    const { runs, ...cand } = lockedCandidate(plan, z.policy, z.proj, o.lockAge);
    passes.push({
      pass: p, status: r.status, modelScore: r.score, engineScore: cand.score, ranOut: cand.ranOut,
      scoreGap: r.score - cand.score, bound: r.solve?.bound != null ? r.solve.bound * r.lp.scale + c.scoreOffset : null,
      residual: z.residual, residualAge: z.residualAge, convResidual: z.convResidual,
      realizeIters: z.iterations + runs, worst: z.worst, solvePasses: r.passes.length, solveSeconds: r.seconds, restarted,
    });
    const gained = beats(cand, best) && (cand.ranOut !== best.ranOut || cand.score >= best.score + o.tol);
    if (beats(cand, best)) best = { ...cand, pass: p };
    const moved = Math.abs(cand.score - prevScore);
    prevScore = cand.score;
    if (moved < o.tol) { stop = 'converged'; break; }
    if (!gained) { stop = 'noGain'; break; }
    at = cand;
    c = extractConstants(plan, at.proj);
    model = modelAt(at, c);
    start = r.values;
  }

  return { reference: ref, passes, best, stop, coverage: cov, seconds: (performance.now() - t0) / 1000 };
}
