/** Realize LP decisions as a per-year `BlendPolicy` (spec §6, redesign P3.1).
 *
 *  The engine applies a window's percentages to the year's gap (spending + taxes − income − RMD −
 *  tax paid from brokerage) and refills short buckets taxable → pre-tax → Roth, so the LP's dollar
 *  draws cannot be written down directly. Fixed-point loop: one window per decision year with
 *  `pctX ∝ target draw` (taxable net of the year's tax-from-brokerage pull, which the engine adds on
 *  top of the blend), run the engine, refresh the pull, repeat until every year's draws sit within
 *  `tol` of the targets or stop moving, at most `maxIters` runs. A pre-tax target under the
 *  engine's de-minimis $100 is written as 0 (the engine then clamps tiny spills, P:1045).
 *
 *  Conversions: `convAmt = floor(cv / IF)` when the optimizer owns them (never above the LP's dollars,
 *  so rounding cannot carry MAGI over a cliff the LP filled to); otherwise `convAmt` stays
 *  undefined so the plan's own conversion mode sizes them (the model fixes them, `fixConversions`).
 *  What the loop cannot reproduce is reported as the residual; the engine is never changed. */
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../../projection';
import type { PlanConstants } from './constants';
import type { LpBuilder } from './lpText';
import { V } from './model';

export interface DrawTarget { wT: number; wTr: number; wR: number; cv: number }

export interface RealizeOptions {
  /** Optimizer owns conversions (`conversion.optimize`): write `convAmt`. */
  owns: boolean;
  /** Engine runs. Default 6. */
  maxIters?: number;
  /** Stop when every year's |Δdraw| (vs target, or vs the previous run) is below this. Default $5. */
  tol?: number;
}

export interface RealizeResult {
  policy: BlendPolicy;
  proj: ProjectionResult;
  /** Engine runs used. */
  iterations: number;
  /** Max over decision years and buckets of |engine draw − target draw|, $ nominal. */
  residual: number;
  /** Person A's age in the year of `residual` (−1 when 0). */
  residualAge: number;
  /** Max |engine conversion − target| over decision years. Owned: flooring, < IF. Mode-owned: how far
   *  the plan's mode moved from the frozen reference conversion (bracket-fill responds to the draws). */
  convResidual: number;
  /** Target vs engine draws in the `residual` year (diagnostics). */
  worst?: { target: DrawTarget; got: DrawTarget };
}

export const REALIZE_DEFAULTS = { maxIters: 6, tol: 5 };
/** Engine's de-minimis pre-tax clamp (P:1045): draws under this are dropped when pctTraditional = 0. */
export const DE_MINIMIS_PRETAX = 100;
/** Last window's upper age: covers every later row. */
const LAST_AGE = 120;
/** LP float noise below this is a zero draw. */
const ZERO = 0.01;

/** The LP solution's draws and conversion per year. */
export function drawTargets(c: PlanConstants, lp: LpBuilder, values: ReadonlyMap<string, number>): DrawTarget[] {
  const v = (n: string) => Math.max(0, lp.value(values, n));
  return c.years.map((_, t) => ({ wT: v(V.wT(t)), wTr: v(V.wTr(t)), wR: v(V.wR(t)), cv: v(V.cv(t)) }));
}

/** One window per decision year (either person retired), the last open-ended. `tfb[t]`: the
 *  year's tax-from-brokerage pull, which the engine draws on top of the blend. */
export function windowsFor(c: PlanConstants, targets: DrawTarget[], tfb: number[], owns: boolean): BlendWindow[] {
  const out: BlendWindow[] = [];
  c.years.forEach((y, t) => {
    if (!y.eitherRetired) return;
    const g = targets[t];
    const tx = Math.max(0, g.wT - tfb[t]);
    const tr = g.wTr < DE_MINIMIS_PRETAX ? 0 : g.wTr;
    const ro = g.wR;
    const sum = (tx > ZERO ? tx : 0) + (tr > ZERO ? tr : 0) + (ro > ZERO ? ro : 0);
    const split = sum > 0
      ? { pctTaxable: tx > ZERO ? tx / sum : 0, pctTraditional: tr > ZERO ? tr / sum : 0, pctRoth: ro > ZERO ? ro / sum : 0 }
      : { pctTaxable: 1, pctTraditional: 0, pctRoth: 0 };
    out.push({ fromAge: y.ageA, toAge: y.ageA, ...split, convAmt: owns ? Math.floor(g.cv / y.IF + 1e-9) : undefined });
  });
  if (out.length) out[out.length - 1] = { ...out[out.length - 1], toAge: LAST_AGE };
  return out;
}

function mismatch(c: PlanConstants, targets: DrawTarget[], proj: ProjectionResult) {
  let residual = 0, residualAge = -1, convResidual = 0;
  let worst: RealizeResult['worst'];
  proj.rows.forEach((r, t) => {
    if (!c.years[t]?.eitherRetired) return;
    const g = targets[t];
    const d = Math.max(Math.abs(r.wdTax - g.wT), Math.abs(r.wdTrd - g.wTr), Math.abs(r.wdRth - g.wR));
    if (d > residual) {
      residual = d; residualAge = r.ageA;
      worst = { target: g, got: { wT: r.wdTax, wTr: r.wdTrd, wR: r.wdRth, cv: r.rothConv } };
    }
    convResidual = Math.max(convResidual, Math.abs(r.rothConv - g.cv));
  });
  return { residual, residualAge, convResidual, worst };
}

const drawsMoved = (a: ProjectionResult, b: ProjectionResult): number =>
  Math.max(0, ...a.rows.map((r, t) => {
    const s = b.rows[t];
    return Math.max(Math.abs(r.wdTax - s.wdTax), Math.abs(r.wdTrd - s.wdTrd), Math.abs(r.wdRth - s.wdRth));
  }));

/** Fixed-point realization. Returns the run with the smallest residual (the first on ties). */
export function realize(plan: Plan, c: PlanConstants, targets: DrawTarget[], opts: RealizeOptions): RealizeResult {
  const o = { ...REALIZE_DEFAULTS, ...opts };
  // First guess for the pull: the linearization reference's.
  let tfb = c.years.map((y) => y.ref.taxFromBrok);
  let best: RealizeResult | null = null;
  let prev: ProjectionResult | null = null;
  let prevKey = '';
  for (let k = 0; k < o.maxIters; k++) {
    const windows = windowsFor(c, targets, tfb, o.owns);
    const key = JSON.stringify(windows);
    if (key === prevKey) break; // fixed point: the next run would repeat the last
    prevKey = key;
    const policy: BlendPolicy = { windows, source: 'optimizer' };
    const proj = runProjection(plan, { policy });
    const m = mismatch(c, targets, proj);
    if (!best || m.residual < best.residual) best = { policy, proj, iterations: k + 1, ...m };
    best.iterations = k + 1;
    if (m.residual < o.tol || (prev && drawsMoved(prev, proj) < o.tol)) break;
    prev = proj;
    tfb = proj.rows.map((r) => r.taxFromBrokerage);
  }
  return best!;
}
