import { law } from './law';

/** Annual federal poverty level for a given household size, for the session law year's coverage
 *  (the prior year's HHS guidelines, 48 contiguous states + DC). */
export function federalPovertyLevel(householdSize: number): number {
  const L = law();
  return L.fplBase + Math.max(0, householdSize - 1) * L.fplIncrement;
}

/**
 * ACA applicable percentage for a given FPL ratio (linearly interpolated per IRS Rev. Proc. 2024-35).
 * Returns the fraction of MAGI the household must contribute toward the benchmark premium.
 */
function applicablePercentage(fplRatio: number): number {
  for (const [fplLow, fplHigh, pctLow, pctHigh] of law().acaPctBands) {
    if (fplRatio >= fplLow && fplRatio < fplHigh) {
      const t = (fplRatio - fplLow) / (fplHigh - fplLow);
      return pctLow + t * (pctHigh - pctLow);
    }
  }
  return Infinity; // ≥400% FPL: ARP/IRA subsidies expired Dec 2025; cliff restored — no APTC
}

/** ACA MAGI below this counts as zero income (no premium). A spent-down taxable account can leave ~$1e-11
 *  in the projection, whose dividends would otherwise land just above 0 and in the "below 100% FPL" rule. */
export const ACA_MAGI_FLOOR = 1;

/**
 * Net annual ACA marketplace premium after the advance premium tax credit (APTC).
 *
 * The APTC offsets the portion of the benchmark (SLCSP) premium above the household's
 * required contribution (applicable_pct × MAGI). The household pays the lesser of:
 *   - the full benchmark premium (no subsidy when income is very high), or
 *   - applicable_percentage × MAGI.
 *
 * Returns 0 when:
 *   - annualBenchmarkPremium is 0 (user hasn't entered a premium),
 *   - MAGI is under ACA_MAGI_FLOOR (no income),
 *   - MAGI is below 100% FPL (marketplace eligibility requires ≥100% FPL), or
 *   - MAGI is between 100-133% FPL (Medicaid-eligible range — no marketplace premium).
 *
 * @param magi                    Household MAGI for the year (nominal)
 * @param householdSize           Tax household size (for FPL lookup)
 * @param annualBenchmarkPremium  Annual SLCSP cost for the household (user-entered, inflation-scaled)
 * @param inflationFactor         Cumulative inflation index so FPL thresholds track nominal MAGI
 */
export function acaNetPremium(params: {
  magi: number;
  householdSize: number;
  annualBenchmarkPremium: number;
  inflationFactor: number;
}): number {
  const { magi, householdSize, annualBenchmarkPremium, inflationFactor } = params;
  if (annualBenchmarkPremium <= 0 || magi < ACA_MAGI_FLOOR) return 0;

  // Scale the base FPL by cumulative inflation so the ratio stays real (consistent with
  // how IRMAA tiers are indexed in irmaa.ts and how the optimizer's cliff anchor seeds
  // the target MAGI at optimizer.ts:317).
  const fpl = federalPovertyLevel(householdSize) * inflationFactor;
  const fplRatio = magi / fpl;

  if (fplRatio < 1.00) return annualBenchmarkPremium; // below poverty: no APTC available
  if (fplRatio < 1.33) return 0;                      // Medicaid-eligible: no marketplace premium

  const appPct = applicablePercentage(fplRatio);
  if (!isFinite(appPct)) return annualBenchmarkPremium; // above 400% FPL cliff: no APTC
  const maxContribution = appPct * magi;
  return Math.min(annualBenchmarkPremium, Math.max(0, maxContribution));
}
