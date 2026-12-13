/** Mode-owned bracket-fill conversions (P3.5, rebuilt for docs/conversion-cap/design.md §7): how the
 *  plan's own mode sizes each year's conversion as a function of the year's draws, at the
 *  linearization reference.
 *
 *  The engine fills to the ceiling against the year's actual income (P: gross-up loop and the
 *  post-top-up trim): cv = max(0, min(H, K)), H = the fill on top of the draws less the year's Roth
 *  draw, K = the pre-tax money the draws leave. A pre-tax dollar drawn and a
 *  dollar converted enter every income term alike (provisional income, ordinary income, MAGI), so
 *  ∂H/∂wTr = −1 exactly, and ∂H/∂wR = −1 by the round-trip rule. A taxable draw moves H only through
 *  its realized gain (§86 provisional income, the senior-bonus phase-out): the engine reports that
 *  slope, and H itself, from one projection (`convFillProbe`), exact within an SS segment / bonus phase.
 *
 *  Balance terms: ordinary dividends are ordinary income like a pre-tax draw; qualified dividends are
 *  gain-like, at the taxable draw's slope per dollar of gain; the RMD is ordinary income. */
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy } from '../../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../../projection';
import { optimizerOwnsConversions } from '../../../strategy/optimizerInput';
import type { PlanConstants } from './constants';

export interface ConvSizing {
  /** H at the reference draws (negative where income alone passes the ceiling). */
  H: number;
  /** ∂H per $ of taxable, pre-tax and Roth draw. */
  cT: number;
  cTr: number;
  cR: number;
  /** ∂H per $ of start-of-year taxable and pre-tax balance. */
  aT: number;
  aTr: number;
  /** Start-of-year taxable and pre-tax balances at the reference (the balance terms' origin). */
  T: number;
  Tr: number;
  /** The reference conversion sat on the pre-tax cap (H above what was converted). */
  capped: boolean;
}

/** A conversion within this of H counts as filling it. */
const CLAMP = 0.01;

/** Sizing per model year: null where the plan's mode does not size the conversion (not bracket-fill,
 *  outside the mode's window, not retired, or a window that carries `convAmt`), or where no draws
 *  could open it. */
export function bracketFillSizing(plan: Plan, policy: BlendPolicy, proj: ProjectionResult, c: PlanConstants): Array<ConvSizing | null> {
  const conv = plan.conversion;
  if (optimizerOwnsConversions(conv) || conv.mode !== 'bracket-fill') return c.years.map(() => null);
  const probe: Array<{ room: number; dT: number } | undefined> = [];
  runProjection(plan, { policy, convFillProbe: probe });
  const div = plan.assumptions.taxableDivYield ?? 0;
  const qual = plan.assumptions.taxableQualifiedPct ?? 0.8;

  return c.years.map((y, t) => {
    const p = probe[t];
    if (!p) return null;
    const r = proj.rows[t];
    // Closed for any draws: income without them already passes the ceiling (H at zero draws ≤ 0).
    // The conversion stays the reference's 0, frozen, with no on/off binary for the MILP.
    if (p.room - p.dT * r.wdTax + r.wdTrd + r.wdRth <= 0) return null;
    const perGain = y.gf > 0.01 ? p.dT / y.gf : 0;
    return {
      H: p.room, cT: p.dT, cTr: -1, cR: -1,
      aT: -(1 - qual) * div + qual * div * perGain,
      aTr: -y.rmdK,
      T: r.begTaxable, Tr: r.begTraditional,
      capped: p.room > r.rothConv + CLAMP,
    };
  });
}
