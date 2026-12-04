// Post-hoc ACA facts for a projected row, so every explanation names the same ACA driver the
// optimizer priced (P:924-933 in projection.ts, `acaRegimes` in optimizer2's LP). Zero engine coupling.
import type { Plan } from '../../schemas/plan';
import type { ProjectionRow } from '../projection';
import { acaNetPremium, federalPovertyLevel } from '../aca';
import { fmtUSD } from '../../lib/format';

/** Where ACA MAGI sits: below 100% FPL (no APTC), 100–133% (Medicaid, $0), 133–400% (subsidized),
 *  at or above 400% (the cliff: no APTC). */
export type AcaZone = 'below-fpl' | 'medicaid' | 'subsidized' | 'above-cliff';

export interface AcaYear {
  ageA: number;
  /** People on marketplace coverage this year (pre-Medicare, past their ACA start age). */
  covered: number;
  /** Unsubsidized premium for the covered people (nominal). */
  benchmark: number;
  /** Top of the Medicaid range (133% FPL) and the subsidy cliff (400% FPL), nominal. */
  medicaidTop: number;
  cliff: number;
  zone: AcaZone;
  magi: number;
  premium: number;
}

/** ACA MAGI this close below a threshold (fraction of it) counts as "stopped at" that threshold. */
const EDGE_FRACTION = 0.01;

/** The row's ACA facts, or null when the premium does not depend on income this year
 *  (ACA not modeled, nobody on marketplace coverage, or subsidies switched off). */
export function acaYear(plan: Plan, row: ProjectionRow): AcaYear | null {
  const a = plan.assumptions;
  if (!a.modelACA || a.acaBenchmarkPremium <= 0 || a.acaNoSubsidy) return null;
  const startA = a.acaStartAgeA ?? plan.personA.retirementAge;
  const startB = a.acaStartAgeB ?? plan.personB?.retirementAge ?? startA;
  const aliveA = row.ageA <= plan.personA.planThroughAge;
  const aliveB = plan.personB != null && row.ageB != null && row.ageB <= plan.personB.planThroughAge;
  const covered = (aliveA && row.ageA >= startA && row.ageA < 65 ? 1 : 0)
    + (aliveB && row.ageB! >= startB && row.ageB! < 65 ? 1 : 0);
  if (covered === 0) return null;
  const fpl = federalPovertyLevel(a.acaHouseholdSize) * row.inflationFactor;
  const magi = row.acaMagi;
  const ratio = magi / fpl;
  const zone: AcaZone = ratio < 1 ? 'below-fpl' : ratio < 1.33 ? 'medicaid' : ratio < 4 ? 'subsidized' : 'above-cliff';
  return {
    ageA: row.ageA, covered, benchmark: a.acaBenchmarkPremium * row.inflationFactor * covered,
    medicaidTop: 1.33 * fpl, cliff: 4 * fpl, zone, magi, premium: row.acaPremium,
  };
}

/** The ACA premium this year at another ACA MAGI, all else equal. */
export function acaPremiumAt(plan: Plan, y: AcaYear, magi: number, inflationFactor: number): number {
  return acaNetPremium({ magi, householdSize: plan.assumptions.acaHouseholdSize, annualBenchmarkPremium: y.benchmark, inflationFactor });
}

/** The threshold ACA MAGI was held just under, if any: the Medicaid-range top or the 400% cliff. */
export function acaEdge(y: AcaYear): { kind: 'medicaid' | 'cliff'; limit: number; gap: number } | null {
  for (const [kind, limit] of [['medicaid', y.medicaidTop], ['cliff', y.cliff]] as const) {
    const gap = limit - y.magi;
    if (gap >= 0 && gap <= limit * EDGE_FRACTION) return { kind, limit, gap };
  }
  return null;
}

/** Premium a conversion added this year: the premium at ACA MAGI less the conversion, compared with now. */
export function acaCostOfConversion(plan: Plan, y: AcaYear, row: ProjectionRow): number {
  if (row.rothConv <= 1) return 0;
  return Math.max(0, y.premium - acaPremiumAt(plan, y, Math.max(0, y.magi - row.rothConv), row.inflationFactor));
}

/** "the 400% FPL subsidy cliff ($109,280)" / "the top of the Medicaid range (133% FPL, $38,200)". */
export function acaEdgeLabel(kind: 'medicaid' | 'cliff', limit: number): string {
  return kind === 'cliff'
    ? `the 400% FPL subsidy cliff (${fmtUSD(limit)})`
    : `the top of the Medicaid range (133% FPL, ${fmtUSD(limit)})`;
}

/** True when the optimizer wrote this plan's conversion amounts. */
export function optimizerOwnsConversions(plan: Plan): boolean {
  return plan.customPolicy?.source === 'optimizer' && plan.customPolicy.windows.some((w) => w.convAmt != null);
}
