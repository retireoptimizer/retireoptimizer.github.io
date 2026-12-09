/** Max Spending linearization passes (P4.1, spec §5.5): the LP's spending multiplier proposes the
 *  boundary, re-linearized at its own level.
 *
 *  Pass p linearizes at (s, policy): the plan scaled to s dollars/yr, constants extracted from that
 *  projection, mode-owned conversions sized as in `passes.ts`. The model maximizes m ∈ `range`
 *  (multiples of s) subject to the end value ≥ legacy, from the reference start (m = 1). Its draws
 *  are realized in the engine at s' = m·s, and that realized policy at s' is the next pass's
 *  reference. Stops when s' moves less than one spend tolerance, after `maxPasses`, or when the
 *  model has no feasible policy.
 *
 *  The engine is the judge: every pass's realized policy is returned with its projection at s' and
 *  whether it meets the goal there (not running out, end value ≥ legacy); the caller's bracket
 *  decides what is feasible. */
import type { Highs } from 'highs';
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy } from '../../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../../projection';
import { optimizerOwnsConversions } from '../../../strategy/optimizerInput';
import { spendTol } from '../../goals/spend';
import { extractConstants } from './constants';
import { passModel } from './passes';
import { applyLock } from '../seeds';
import { proposeSolve, type ProposeOptions } from './search';
import type { LpStatus } from './solve';
import { drawTargets, realize, type RealizeOptions } from './realize';
import { SPEND_REF, V } from './model';

export interface SpendPassesOptions {
  /** Default 3. */
  maxPasses?: number;
  /** Multiplier bounds around each pass's level. Default [0.5, 2]. */
  range?: [number, number];
  propose?: Omit<ProposeOptions, 'start' | 'model' | 'minGain'>;
  realize?: Omit<RealizeOptions, 'owns'>;
  /** Pre-59½ lock (`SolveOptions.lockAge`): pre-tax held at 0 in the model's fully locked years and
   *  each realized policy's pre-lock pre-tax share moved to Roth (`applyLock`). */
  lockAge?: number;
  /** The fraction of `maxPasses` done, between passes (progress only). */
  onProgress?: (frac: number) => void;
}

export interface SpendCandidate {
  /** Annual spending, today's $. */
  spend: number;
  policy: BlendPolicy;
  proj: ProjectionResult;
  /** Meets the goal in the engine at `spend`. */
  feasible: boolean;
}

export interface SpendPassRecord {
  pass: number;
  /** Level linearized at, and the proposal m·s. */
  at: number;
  proposed: number;
  status: LpStatus | 'none';
  m: number;
  /** Engine at `proposed`: end value − legacy (NaN when nothing was proposed). */
  margin: number;
  ranOut: boolean;
  residual: number;
  realizeIters: number;
  solvePasses: number;
  solveSeconds: number;
}

export type SpendPassesStop = 'converged' | 'maxPasses' | 'noProposal';

export interface SpendPassesResult {
  passes: SpendPassRecord[];
  /** Every realized pass, in pass order. */
  candidates: SpendCandidate[];
  stop: SpendPassesStop;
  /** Engine projections (the reference of every pass and realize's runs). */
  evaluations: number;
  seconds: number;
}

/** One trust-region solve (width 1) per pass: the engine probes refine the boundary afterwards, and
 *  width 2 tripled the LP stage on the core plans (D 23 s vs 4 s) for +$100 of spending. */
export const SPEND_PASSES_DEFAULTS = { maxPasses: 3, range: [0.5, 2] as [number, number], propose: { widths: [1], maxPasses: 1 } };

export function spendPasses(
  highs: Highs,
  scaleTo: (dollars: number) => Plan,
  reference: { spend: number; policy: BlendPolicy },
  legacy: number,
  opts: SpendPassesOptions = {},
): SpendPassesResult {
  const o = { ...SPEND_PASSES_DEFAULTS, ...opts };
  const t0 = performance.now();
  const passes: SpendPassRecord[] = [];
  const candidates: SpendCandidate[] = [];
  let evaluations = 0;
  let stop: SpendPassesStop = 'maxPasses';
  let s = reference.spend;
  let policy = reference.policy;

  for (let p = 1; p <= o.maxPasses; p++) {
    if (p > 1) o.onProgress?.((p - 1) / o.maxPasses);
    const plan = scaleTo(s);
    const owns = optimizerOwnsConversions(plan.conversion);
    const proj = runProjection(plan, { policy });
    evaluations++;
    const c = extractConstants(plan, proj);
    const model = { ...passModel(plan, { policy, proj }, c), spend: { mLb: o.range[0], mUb: o.range[1], legacy }, ...(o.lockAge != null ? { lockAge: o.lockAge } : {}) };
    // An improvement is worth a third trust-region pass from $1/yr of spending.
    const r = proposeSolve(highs, c, { ...SPEND_PASSES_DEFAULTS.propose, ...o.propose, model, minGain: 1 / s });
    if (r.status === 'none' || r.status === 'infeasible' || !r.lp) {
      passes.push({ pass: p, at: s, proposed: NaN, status: r.status, m: NaN, margin: NaN, ranOut: true, residual: NaN, realizeIters: 0, solvePasses: r.passes.length, solveSeconds: r.seconds });
      stop = 'noProposal';
      break;
    }
    const m = r.lp.value(r.values, V.S) / SPEND_REF;
    const next = m * s;
    let z = realize(scaleTo(next), c, drawTargets(c, r.lp, r.values), { ...o.realize, owns });
    evaluations += z.iterations;
    if (o.lockAge != null) {
      const windows = applyLock(z.policy.windows, o.lockAge);
      if (windows.some((w, i) => w !== z.policy.windows[i])) {
        const locked = { ...z.policy, windows };
        z = { ...z, policy: locked, proj: runProjection(scaleTo(next), { policy: locked }) };
        evaluations++;
      }
    }
    const margin = z.proj.endTaxAdjustedReal - legacy;
    const feasible = !z.proj.ranOut && margin >= 0;
    candidates.push({ spend: next, policy: z.policy, proj: z.proj, feasible });
    passes.push({ pass: p, at: s, proposed: next, status: r.status, m, margin, ranOut: z.proj.ranOut, residual: z.residual, realizeIters: z.iterations, solvePasses: r.passes.length, solveSeconds: r.seconds });
    const moved = Math.abs(next - s);
    s = next;
    policy = z.policy;
    if (moved < spendTol(s)) { stop = 'converged'; break; }
  }

  return { passes, candidates, stop, evaluations, seconds: (performance.now() - t0) / 1000 };
}
