/** Mode-owned bracket-fill conversions (P3.5): how the plan's own mode sizes each year's conversion
 *  as a function of the year's draw split, measured through the engine at the linearization
 *  reference.
 *
 *  The engine sizes cv = min(maxConv, max(0, H)), H = ceiling·IF − (estimated ordinary income −
 *  deduction), where the estimate counts pctTraditional·gapEst and pctRoth·gapEst from the year's
 *  window (P:716-741, 819-827; PI_est sees pctTraditional only, so the two shares enter apart).
 *  A year's window acts from that year on, so moving its split changes nothing before it: the
 *  year's start balances stay fixed and the engine's conversion that year is H at the new split,
 *  clamped. Central differences in the split give ∂H/∂pctTraditional and ∂H/∂pctRoth (each moved
 *  against pctTaxable), exact within a piece of the estimate (SS segment, senior-bonus phase).
 *  Where the reference conversion is clamped (0, or the pre-tax cap) H is not observable there: the
 *  split is walked toward the side that opens it (more taxable share raises H) and H is
 *  extrapolated back with the slopes measured at the first open point.
 *
 *  The balance terms are analytic (the estimate's direct dividend and RMD terms) and refreshed by
 *  every pass with the rest. */
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../../projection';
import { optimizerOwnsConversions } from '../../../strategy/optimizerInput';
import { expandPerYear } from '../../core/years';
import type { PlanConstants } from './constants';
import { DE_MINIMIS_PRETAX } from './realize';

export interface ConvSizing {
  /** H at the reference split (extrapolated where the conversion is clamped). */
  H: number;
  /** ∂H per unit of pctTraditional / pctRoth (each against pctTaxable). */
  hTr: number;
  hR: number;
  /** The split `realize` writes for the reference's draws (w / D, taxable net of the pull), where
   *  the slopes were measured, and D, the blend draws (a window's split can differ from its draws
   *  where a bucket ran short and the draw spilled). */
  pT: number; pTr: number; pR: number;
  D: number;
  /** ∂H per $ of start-of-year taxable and pre-tax balance (direct terms of the estimate). */
  aT: number;
  aTr: number;
  /** Start-of-year taxable and pre-tax balances at the reference (the balance terms' origin). */
  T: number;
  Tr: number;
  /** The reference conversion sat on the pre-tax cap. */
  capped: boolean;
}

/** Share step for the differences. */
const STEP = 0.02;
/** Bisection steps when walking out of a clamp. */
const WALK = 12;
/** A conversion within this of 0 or the cap counts as clamped. */
const CLAMP = 0.01;

type Split = { pT: number; pTr: number; pR: number };

/** Sizing per model year: null where the plan's mode does not size from the split (not
 *  bracket-fill, outside the mode's window, not retired, or a window that carries `convAmt`), and
 *  `'fixed'` where no split opens the conversion (the year's cv is the reference's). */
export function bracketFillSizing(plan: Plan, policy: BlendPolicy, proj: ProjectionResult, c: PlanConstants): Array<ConvSizing | 'fixed' | null> {
  const conv = plan.conversion;
  if (optimizerOwnsConversions(conv) || conv.mode !== 'bracket-fill') return c.years.map(() => null);
  const windows = expandPerYear(plan, policy);
  const div = plan.assumptions.taxableDivYield ?? 0;
  const qual = plan.assumptions.taxableQualifiedPct ?? 0.8;
  const ex = plan.assumptions.taxableExemptYield ?? 0;
  const dist = plan.assumptions.taxableDistributePct ?? 0;

  return c.years.map((y, t) => {
    const w = windows.find((x) => x.fromAge === y.ageA);
    if (!y.eitherRetired || !w || w.convAmt != null || y.ageA < conv.startAge || y.ageA > conv.endAge) return null;
    const r = proj.rows[t];
    const at = (s: Split): number => {
      const ws: BlendWindow[] = windows.map((x) => (x === w ? { ...x, pctTaxable: s.pT, pctTraditional: s.pTr, pctRoth: s.pR } : x));
      return runProjection(plan, { policy: { windows: ws, source: 'optimizer' } }).rows[t].rothConv;
    };
    // Pre-tax cap (P:796) at the reference: after growth and contributions, less forced draws.
    const cap = Math.max(0, r.begTraditional * (1 + y.gTr) + y.cTrad - r.rmd);
    const open = (v: number) => v > CLAMP && v < cap - CLAMP;
    // The per-year expansion must reproduce the reference (it fills ages the policy leaves open).
    if (Math.abs(at({ pT: w.pctTaxable, pTr: w.pctTraditional, pR: w.pctRoth }) - r.rothConv) > CLAMP) return 'fixed';
    // The split realize would write for the reference draws (`windowsFor`).
    const tx = Math.max(0, r.wdTax - r.taxFromBrokerage), tr = r.wdTrd < DE_MINIMIS_PRETAX ? 0 : r.wdTrd, ro = r.wdRth;
    const sum = tx + tr + ro;
    const ref: Split = sum > 0 ? { pT: tx / sum, pTr: tr / sum, pR: ro / sum } : { pT: 1, pTr: 0, pR: 0 };
    const cv0 = at(ref);

    // A point where the conversion is open: the reference, or walked from the clamp it sits on.
    let q = ref, cq = cv0;
    if (!open(cv0)) {
      const low = cv0 <= CLAMP;
      // Low clamp: shift pre-tax/Roth share to taxable (raises H). Cap: taxable share to pre-tax.
      const end: Split = low ? { pT: 1, pTr: 0, pR: 0 } : { pT: 0, pTr: ref.pTr + ref.pT, pR: ref.pR };
      const mix = (l: number): Split => ({ pT: ref.pT + l * (end.pT - ref.pT), pTr: ref.pTr + l * (end.pTr - ref.pTr), pR: ref.pR + l * (end.pR - ref.pR) });
      const cEnd = at(end);
      if (!open(cEnd)) return 'fixed';
      let lo = 0, hi = 1;
      for (let k = 0; k < WALK; k++) {
        const m = (lo + hi) / 2;
        if (open(at(mix(m)))) hi = m; else lo = m;
      }
      // Step a little further in so the differences stay inside the open range.
      const l = Math.min(1, hi + 2 * STEP);
      q = mix(l); cq = at(q);
      if (!open(cq)) { q = end; cq = cEnd; }
    }

    // Directional differences on the simplex: +k −j for (k, j) = (Tr, T), (R, T), (Tr, R), central
    // where both sides have room, one-sided at an edge. Any two give hTr and hR (at a vertex or on an
    // edge one of the share-against-taxable moves has no room).
    const dir = (k: keyof Split, j: keyof Split): number | null => {
      const fwd = q[j] >= STEP ? STEP : 0, back = q[k] >= STEP ? STEP : 0;
      const a = fwd ? at({ ...q, [k]: q[k] + fwd, [j]: q[j] - fwd }) : cq;
      const b = back ? at({ ...q, [k]: q[k] - back, [j]: q[j] + back }) : cq;
      const okA = fwd > 0 && open(a), okB = back > 0 && open(b);
      if (okA && okB) return (a - b) / (fwd + back);
      if (okA) return (a - cq) / fwd;
      if (okB) return (cq - b) / back;
      return null;
    };
    const dTr = dir('pTr', 'pT'), dR = dir('pR', 'pT'), dTrR = dir('pTr', 'pR');
    let hTr: number, hR: number;
    if (dTr !== null && dR !== null) { hTr = dTr; hR = dR; }
    else if (dTr !== null && dTrR !== null) { hTr = dTr; hR = dTr - dTrR; }
    else if (dR !== null && dTrR !== null) { hR = dR; hTr = dTrR + dR; }
    else return 'fixed';
    const H = cq + hTr * (ref.pTr - q.pTr) + hR * (ref.pR - q.pR);

    // Balance terms: ordinary dividends are base income; distributed cash lowers gapEst, and with
    // it the pre-tax/Roth share's estimated draws. Pre-tax: RMD is base income and lowers gapEst.
    const x = ref.pTr + ref.pR;
    const aT = -(1 - qual) * div + x * (div + ex) * dist;
    const aTr = -y.rmdK + x * y.rmdK;
    const D = Math.max(0, r.wdTax - r.taxFromBrokerage) + r.wdTrd + r.wdRth;
    return { H, hTr, hR, ...ref, D, aT, aTr, T: r.begTaxable, Tr: r.begTraditional, capped: cv0 >= cap - CLAMP };
  });
}
