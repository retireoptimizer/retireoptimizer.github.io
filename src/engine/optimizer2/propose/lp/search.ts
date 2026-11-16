/** The LP proposer's solve (decision D10, amended at P2.4): trust region over the model's binary
 *  families, widths 1 → 2 → 2, warm-started, re-centred on its own answer while that answer sits on
 *  the region's edge or the next pass widens the region.
 *
 *  Pass 1 centres on `start` (default: the reference projection evaluated in fixed-decision mode,
 *  so the centre is always feasible and pass 1 never scores below the reference). Each pass solves
 *  within `timeLimitSec`; the search stops when the answer is inside the region (no edge hits),
 *  stops improving, or after `maxPasses`. Every pass rebuilds the model, so equal inputs give equal
 *  output. Evidence: `phase2-solve-spike.md` (P2.3 model), `phase2-propose.md` (P2.4 model, 34 runs:
 *  median 7.7 s, max 15.1 s, worst 0.33% vs width 2's 4.57%). */
import type { Highs } from 'highs';
import type { PlanConstants, FrozenKind } from './constants';
import type { LpBuilder } from './lpText';
import { buildModel, modelScore, type ModelOptions } from './model';
import { solveLp, type LpSolveResult, type LpStatus } from './solve';
import { applyTrustRegion, edgeHits } from './trustRegion';

export interface ProposeOptions {
  /** Regimes either side of the centre a binary family may move, every pass (when `widths` is unset). */
  width?: number;
  /** Per-pass widths (the last repeats); overrides `width`. Default [1, 2]. A pass that widens the region runs
   *  even when the previous answer was inside its region. */
  widths?: number[];
  /** Default 3 (the spike never needed more at width 2). */
  maxPasses?: number;
  /** Per-pass HiGHS limit in seconds. Default 5 (spec §9 G4). */
  timeLimitSec?: number;
  /** Default 1e-4. */
  mipRelGap?: number;
  /** Centre of pass 1 by column name, in model units (another solve's `values`). */
  start?: ReadonlyMap<string, number>;
  /** Minimum score gain ($ real) for a pass to count as an improvement. Default 1. */
  minGain?: number;
  /** Model options for the free solves (`fixDecisions` is ignored). */
  model?: Omit<ModelOptions, 'fixDecisions'>;
}

export interface ProposePass { score: number; seconds: number; status: LpStatus; edge: number; free: number }

export interface ProposeResult {
  /** 'none' when no pass produced a solution (e.g. the plan runs out in every policy). */
  status: LpStatus | 'none';
  /** Model score of the best pass (engine units, `endTaxAdjustedReal`); NaN without a solution. */
  score: number;
  /** Best pass's model, to read columns with `lp.value(values, name)`. */
  lp: LpBuilder | null;
  values: Map<string, number>;
  /** Best pass's raw solve (gap, bound, nodes). */
  solve: LpSolveResult | null;
  /** Model score of the centre of pass 1. */
  startScore: number;
  passes: ProposePass[];
  seconds: number;
  frozenKinds: FrozenKind[];
}

export const PROPOSE_DEFAULTS: Required<Omit<ProposeOptions, 'start' | 'model'>> = { width: 2, widths: [1, 2], maxPasses: 3, timeLimitSec: 5, mipRelGap: 1e-4, minGain: 1 };

/** The centre of pass 1 by default: the reference rows' decisions, fixed and evaluated. */
export function referenceStart(highs: Highs, c: PlanConstants): { values: Map<string, number>; score: number; seconds: number } {
  const { lp } = buildModel(c, { fixDecisions: true });
  const r = solveLp(highs, lp.toLpText(), { mipRelGap: 0 });
  const score = r.values.size ? modelScore(c, (n) => lp.value(r.values, n)) : NaN;
  return { values: r.values, score, seconds: r.seconds };
}

export function proposeSolve(highs: Highs, c: PlanConstants, opts: ProposeOptions = {}): ProposeResult {
  const o = { ...PROPOSE_DEFAULTS, ...opts };
  let seconds = 0;
  let centre: ReadonlyMap<string, number>;
  let startScore: number;
  if (opts.start) {
    centre = opts.start;
    const { lp } = buildModel(c, opts.model);
    startScore = modelScore(c, (n) => lp.value(centre, n));
  } else {
    const ref = referenceStart(highs, c);
    centre = ref.values;
    startScore = ref.score;
    seconds += ref.seconds;
  }

  const passes: ProposePass[] = [];
  let best: { score: number; lp: LpBuilder; solve: LpSolveResult } | null = null;
  let frozenKinds: FrozenKind[] = [];
  // An explicit `width` alone means that width every pass; otherwise the schedule.
  const widths = opts.widths?.length ? opts.widths : opts.width !== undefined ? [opts.width] : PROPOSE_DEFAULTS.widths;
  const widthAt = (p: number) => widths[Math.min(p, widths.length - 1)];
  for (let p = 0; p < o.maxPasses; p++) {
    const width = widthAt(p);
    const built = buildModel(c, opts.model);
    frozenKinds = built.frozenKinds;
    const at = centre;
    const cv = (n: string) => at.get(n) ?? 0;
    const region = applyTrustRegion(built.lp, cv, width);
    const r = solveLp(highs, built.lp.toLpText(), { timeLimitSec: o.timeLimitSec, mipRelGap: o.mipRelGap, start: at });
    seconds += r.seconds;
    if (!r.values.size) {
      passes.push({ score: NaN, seconds: r.seconds, status: r.status, edge: 0, free: region.free });
      break;
    }
    const score = modelScore(c, (n) => built.lp.value(r.values, n));
    const edge = edgeHits(built.lp, cv, (n) => r.values.get(n) ?? 0, width);
    passes.push({ score, seconds: r.seconds, status: r.status, edge, free: region.free });
    const improved = !best || score > best.score + o.minGain;
    if (!best || score > best.score) best = { score, lp: built.lp, solve: r };
    centre = r.values;
    if ((edge === 0 || !improved) && widthAt(p + 1) <= width) break;
  }

  return {
    status: best ? best.solve.status : 'none',
    score: best ? best.score : NaN,
    lp: best?.lp ?? null,
    values: best?.solve.values ?? new Map(),
    solve: best?.solve ?? null,
    startScore,
    passes,
    seconds,
    frozenKinds,
  };
}
