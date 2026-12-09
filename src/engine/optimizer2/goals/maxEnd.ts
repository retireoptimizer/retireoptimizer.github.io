/** v2 Max End Balance (redesign §7.3, P4.3): solve → no-conversion baseline → canonicalize →
 *  adoption guard.
 *
 *  1. `solve` / `solveParallel` on the plan, with the second LP reference (`secondReference`, P5.10).
 *     Its result is canonicalized (`canonicalize.ts`) right away.
 *  2. The no-conversion baseline, always: a solve on the plan with conversions off (light budgets,
 *     `BASELINE_SOLVE`) plus an improve of step 1's canonical form stripped of conversions (v1's warm
 *     competitor; canonicalize has already folded convert-then-draw-Roth years into pre-tax draws);
 *     the better one. On a pool with `solve`, the baseline solve starts beside step 1's LP stage
 *     (P5.10 D3: the other workers sit idle there); same result. The baseline's outputs
 *     (`conversionBaselineWindows`/`Metric`) keep v1's skip rule (step 1 converts > $1,000,
 *     optimizer.ts:1322).
 *  3. The baseline canonicalized.
 *  4. When the optimizer owns conversions, v1's guard on the canonical forms: conversions ship only
 *     when they beat the baseline by `CONVERSION_MIN_GAIN` (depletion first); otherwise the baseline
 *     ships with `conversionsDisabled`. A conversion mode the user chose is never overridden; the
 *     baseline then only feeds `conversionBaselineMetric`.
 *  5. Certificate of the shipped policy (`certify.ts`): candidates of the solve behind it, the main
 *     solve's LP bound (a bound for the plan with conversions also bounds the baseline).
 *
 *  Conversions off ("None", not owned, mode 'off'): steps 1–3 run exactly as for "Optimizer decides"
 *  (step 1 on the owned plan, conversion settings reset as `optimizerInput` resets them) and the
 *  baseline ships. "Optimizer decides" ships that same baseline unless its conversions (or its
 *  conversion-free canonical form) beat it, so it never ships below "None". The off solve alone is a
 *  local search that misses the convert-then-draw-Roth basin; the owned plan's policy space contains
 *  the off plan's, so step 1's LP bound still bounds the answer.
 *
 *  Unless the plan allows early withdrawals, every step holds the pre-59½ lock (`earlyLockAge`, P7.0):
 *  solve, baseline and warm competitor prefer policies that draw nothing early, canonicalize and the
 *  certificate keep it. When none can, the best policy ships with the penalty in its score.
 *
 *  `plan` must already be `optimizerInput(plan)`. */
import type { Highs } from 'highs';
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import type { ProjectionResult } from '../../projection';
import { CONVERSION_MIN_GAIN } from '../../optimizer';
import { optimizerInput, optimizerOwnsConversions } from '../../strategy/optimizerInput';
import { canonicalize, type CanonicalizeOptions, type CanonicalizeResult } from '../canonicalize';
import { certify, type Certificate, type CertifyOptions } from '../certify';
import { improve } from '../moves/improve';
import { applyLock } from '../propose/seeds';
import { earlyLockAge } from '../../earlyWithdrawal';
import { better, lockHolds, solve, solveParallel, type ImproveRunner, type SolveCandidate, type SolveOptions, type SolveResult } from '../core/solve';

export interface MaxEndOptions {
  highs?: Highs;
  solve?: Omit<SolveOptions, 'highs' | 'onProgress' | 'lockAge'>;
  /** The baseline solve's budgets (merged over `solve`; default `BASELINE_SOLVE`). */
  baseline?: Omit<SolveOptions, 'highs' | 'onProgress' | 'lockAge'>;
  /** Projections for the warm competitor's improve. */
  warmBudget?: number;
  canonicalize?: CanonicalizeOptions;
  certify?: CertifyOptions;
  onProgress?: (frac: number, message?: string) => void;
}

/** v1 computes no baseline at or below this lifetime conversion (today's $). */
export const BASELINE_MIN_CONVERSION = 1000;

/** The baseline solve's budgets (Earliest Retire's light final solve). Paired sample, 16 full-set
 *  plans, v1 on the scorecard's app options: v2 / v1 median 0.88× with these, 1.04× and one
 *  per-case breach with the full Max End budgets, for the same baseline within $53 on every plan
 *  (`phase4-canonicalize.md`). */
export const BASELINE_SOLVE: Omit<SolveOptions, 'highs' | 'onProgress' | 'lockAge'> = {
  seedBudget: 8000, gridSeeds: 1, gridBudget: 4000, lpBudget: 8000, passes: { maxPasses: 1, propose: { widths: [1], maxPasses: 1 } },
  secondReference: false,
};
export const MAX_END_DEFAULTS = { baseline: BASELINE_SOLVE, warmBudget: 8000 };

export interface MaxEndResult {
  /** The plan the shipped policy is scored on (the baseline plan when conversions were disabled). */
  evalPlan: Plan;
  windows: BlendWindow[];
  proj: ProjectionResult;
  score: number;
  conversionsDisabled?: boolean;
  /** Canonical baseline, shipped beside conversions (absent when adopted or not computed). */
  conversionBaselineWindows?: BlendWindow[];
  conversionBaselineMetric?: number;
  solve: SolveResult;
  baseline?: { solve: SolveResult; warm: boolean };
  canon: CanonicalizeResult;
  canonBaseline?: CanonicalizeResult;
  certificate: Certificate;
  evaluations: number;
  seconds: { solve: number; baseline: number; canonicalize: number; certify: number; total: number };
}

type SolveRequest = { plan: Plan; opts: SolveOptions; baseline?: true };
type Steps = Generator<SolveRequest, MaxEndResult, SolveResult>;

export function maxEnd(plan: Plan, opts: MaxEndOptions = {}): MaxEndResult {
  const steps = maxEndSteps(plan, opts);
  let r = steps.next();
  while (!r.done) r = steps.next(solve(r.value.plan, r.value.opts));
  return r.value;
}

/** `maxEnd` with the seed improves on `runner` (a worker pool); same result. */
export async function maxEndParallel(plan: Plan, runner: ImproveRunner, opts: MaxEndOptions = {}): Promise<MaxEndResult> {
  const steps = maxEndSteps(plan, opts);
  const spec = speculativeBaseline(plan, runner, opts);
  let r = steps.next();
  let first = true;
  while (!r.done) {
    const req = r.value;
    const res = req.baseline && spec.pending ? await spec.pending : await solveParallel(req.plan, first ? spec.runner : runner, req.opts);
    first = false;
    r = steps.next(res);
  }
  spec.pending?.catch(() => {});
  return r.value;
}

/** The user turned conversions off ("None"). */
const isOff = (plan: Plan): boolean => !optimizerOwnsConversions(plan.conversion) && plan.conversion.mode === 'off';

/** The baseline's plan and options (step 2), without HiGHS and progress; the plan's pre-59½ lock
 *  included, so the speculative solve on a worker is the same request. */
function baselineRequest(plan: Plan, o: MaxEndOptions & typeof MAX_END_DEFAULTS): { plan: Plan; opts: Omit<SolveOptions, 'highs' | 'onProgress'> } {
  const lockAge = earlyLockAge(plan);
  return {
    plan: { ...plan, customPolicy: undefined, conversion: { ...plan.conversion, mode: 'off', optimize: false } },
    opts: { ...o.solve, ...o.baseline, ...(lockAge != null ? { lockAge } : {}) },
  };
}

/** Step 1's runner that starts the baseline solve on `runner.solve` once step 1's seed improves are
 *  back, so it runs on a free worker while the main thread does step 1's LP stage. Only its trigger
 *  depends on step 1. Not with a trace (`onImprove` must see every improve in process). */
function speculativeBaseline(plan: Plan, runner: ImproveRunner, opts: MaxEndOptions): { runner: ImproveRunner; pending?: Promise<SolveResult> } {
  const o = { ...MAX_END_DEFAULTS, ...opts };
  const { plan: bPlan, opts: { onImprove, ...bOpts } } = baselineRequest(plan, o);
  const spec: { runner: ImproveRunner; pending?: Promise<SolveResult> } = { runner };
  if (!runner.solve || onImprove) return spec;
  const start = runner.solve;
  spec.runner = Object.assign((...a: Parameters<ImproveRunner>) => runner(...a).then((x) => {
    spec.pending ??= start(bPlan, bOpts, o.highs != null);
    return x;
  }), { passes: runner.passes });
  return spec;
}

/** v1's `conversionsEarnTheirPlace` (optimizer.ts:1299): depletion first, then a strict gain
 *  beyond `CONVERSION_MIN_GAIN`. */
function conversionsEarnTheirPlace(withConv: { proj: ProjectionResult; score: number }, base: { proj: ProjectionResult; score: number }): boolean {
  if (withConv.proj.ranOut && !base.proj.ranOut) return false;
  if (!withConv.proj.ranOut && base.proj.ranOut) return true;
  return withConv.score - base.score > CONVERSION_MIN_GAIN(base.score);
}

function* maxEndSteps(plan: Plan, opts: MaxEndOptions): Steps {
  const o = { ...MAX_END_DEFAULTS, ...opts };
  const t0 = performance.now();
  const progress = (frac: number, message: string) => o.onProgress?.(frac, message);
  const highs = o.highs ? { highs: o.highs } : {};
  // Pre-59½ lock (P7.0): the plan's own option; the baseline plan has the same people.
  const lockAge = earlyLockAge(plan);
  const lock = lockAge != null ? { lockAge } : {};

  // Conversions off by the user's choice: search exactly as "Optimizer decides" does, then ship the
  // baseline. The owned search reaches policies that convert and draw Roth back out, which
  // canonicalize folds into pre-tax draws; split moves alone miss them.
  const off = isOff(plan);
  const searchPlan: Plan = off ? optimizerInput({ ...plan, conversion: { ...plan.conversion, optimize: true } }) : plan;

  // 1. Solve, canonicalized now: its form (round-trips folded) seeds the baseline's warm competitor.
  const s = yield { plan: searchPlan, opts: { secondReference: true, ...o.solve, ...highs, ...lock, onProgress: (f) => progress(0.75 * f, off ? 'Optimizing withdrawals…' : 'Optimizing withdrawals and conversions…') } };
  const canon = canonicalize(searchPlan, s.best.windows, lock, o.canonicalize);
  let evaluations = s.evaluations + canon.evaluations;
  const tSolve = performance.now();

  // 2. No-conversion baseline (always; its outputs only when step 1 converts, v1's skip rule).
  const measured = s.best.proj.lifetimeConversion > BASELINE_MIN_CONVERSION;
  const { plan: baselinePlan, opts: baselineOpts } = baselineRequest(plan, o);
  const msg = off ? 'Optimizing withdrawals without conversions…' : 'Measuring conversion benefit…';
  progress(0.75, msg);
  const b = yield { plan: baselinePlan, opts: { ...baselineOpts, ...highs, onProgress: (f) => progress(0.75 + 0.2 * f, msg) }, baseline: true };
  evaluations += b.evaluations;
  const warmSeed = canon.windows.map((w) => ({ ...w, convAmt: undefined }));
  const r = improve(baselinePlan, { windows: applyLock(warmSeed, lockAge), source: 'optimizer' },
    { ...o.solve?.moves, maxEvaluations: o.warmBudget, ...(lockAge != null ? { lockPreTaxBeforeAge: lockAge, holdLock: true } : {}) });
  evaluations += r.evaluations;
  const warm: SolveCandidate = { source: 'improved:warm', windows: r.windows, proj: r.proj, score: r.score, ranOut: r.ranOut, valid: lockHolds(r.proj, lockAge) };
  const useWarm = warm.valid !== b.best.valid ? warm.valid : better(warm, b.best);
  const baseline = { cand: useWarm ? warm : b.best, solve: b, warm: useWarm };
  const tBaseline = performance.now();

  // 3. Canonicalize the baseline.
  progress(0.95, 'Finishing…');
  const canonBaseline = canonicalize(baselinePlan, baseline.cand.windows, lock, o.canonicalize);
  evaluations += canonBaseline.evaluations;
  const tEnd = performance.now();

  // 4. Adoption guard (off: the baseline is the answer, not an alternative to it).
  const adopt = optimizerOwnsConversions(plan.conversion) && !conversionsEarnTheirPlace(canon, canonBaseline);
  const shipped = off ? { evalPlan: plan, ...canonBaseline } : adopt ? { evalPlan: baselinePlan, ...canonBaseline } : { evalPlan: plan, ...canon };

  // 5. Certificate.
  const cert = certify({
    plan: shipped.evalPlan, windows: shipped.windows, proj: shipped.proj, ...lock,
    candidates: adopt || off ? baseline.solve.candidates : s.candidates, lp: s.lp,
  }, o.certify);
  evaluations += cert.evaluations;
  const tCert = performance.now();
  progress(1, 'Done');
  return {
    evalPlan: shipped.evalPlan, windows: shipped.windows, proj: shipped.proj, score: shipped.score,
    ...(adopt ? { conversionsDisabled: true } : {}),
    ...(measured && !adopt && !off ? { conversionBaselineWindows: canonBaseline.windows } : {}),
    ...(measured && !off ? { conversionBaselineMetric: canonBaseline.score } : {}),
    solve: s, baseline: { solve: baseline.solve, warm: baseline.warm },
    canon, canonBaseline,
    certificate: cert.certificate,
    evaluations,
    seconds: {
      solve: (tSolve - t0) / 1000, baseline: (tBaseline - tSolve) / 1000, canonicalize: (tEnd - tBaseline) / 1000,
      certify: (tCert - tEnd) / 1000, total: (tCert - t0) / 1000,
    },
  };
}
