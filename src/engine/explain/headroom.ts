// Pure post-hoc IRMAA and ACA headroom notes over already-built rows; zero engine coupling.
import type { ProjectionRow } from '../projection';
import type { YearDecision } from './yearDecisions';
import { IRMAA_TIERS_MFJ, IRMAA_TIERS_SINGLE } from '../taxConstants';
import { federalPovertyLevel } from '../aca';
import { fmtUSD } from '../../lib/format';

/**
 * Forward-framed IRMAA headroom: this year's surchargeMAGI (magi + exemptInterest) will be
 * used to compute the Medicare Part B surcharge two years hence. Emits when the future age
 * is Medicare-eligible and the user is in a surcharge tier or within 20% of the first tier.
 *
 * Nominal (default): MAGI and thresholds in their own years' dollars, surcharges in the premium
 * year's. `real`: MAGI, headroom and thresholds deflated by this year (the IRMAA chart's scale);
 * surcharges deflated by the premium year (the table's IRMAA column two rows down).
 */
export function irmaaHeadroomNote(rows: ProjectionRow[], i: number, opts?: { real?: boolean }): YearDecision | null {
  const row = rows[i];
  const surchargeMAGI = row.magi + row.exemptInterest;
  if (surchargeMAGI <= 0) return null;

  // The surcharge this MAGI will cause fires 2 years from now.
  const futureRow = rows[i + 2];
  const futureAge = futureRow?.ageA ?? (row.ageA + 2);
  if (futureAge < 65) return null;

  // The engine bills on the income year's filing status (filingStatusHistory[i-2]).
  const futureIF  = futureRow?.inflationFactor ?? row.inflationFactor;
  const tiers     = row.filingStatus === 'MFJ' ? IRMAA_TIERS_MFJ : IRMAA_TIERS_SINGLE;

  // Find which tier surchargeMAGI lands in (same scan as irmaaMonthlySurcharge).
  let tierIdx = tiers.length - 1;
  for (let t = 0; t < tiers.length; t++) {
    if (surchargeMAGI < tiers[t].magiTop * futureIF) { tierIdx = t; break; }
  }

  const real = opts?.real ?? false;
  const magiUSD = (n: number) => fmtUSD(real ? n / row.inflationFactor : n);
  const premiumUSD = (n: number) => fmtUSD(real ? n / futureIF : n);
  const surchargeOf = (t: number) => (tiers[t].partB + tiers[t].partD) * 12 * futureIF;
  const currentSurcharge = surchargeOf(tierIdx);
  // Index 0 is the no-surcharge band, so the index is the IRMAA tier number.
  const topTier = tiers.length - 1;

  // At top tier: warning, no headroom to report.
  if (tierIdx === topTier) {
    return {
      year: row.year, ageA: row.ageA, code: 'irmaa-tier',
      severity: 'warning', binding: false,
      text: `Age ${row.ageA} — income of ${magiUSD(surchargeMAGI)} (IRMAA MAGI) sets ` +
        `the maximum Medicare surcharge (IRMAA tier ${topTier} of ${topTier}) at age ${futureAge}: ${premiumUSD(currentSurcharge)}/person/year.`,
      amounts: { surchargeMAGI, annualSurcharge: currentSurcharge },
    };
  }

  const threshold = tiers[tierIdx].magiTop * futureIF;
  const headroom  = threshold - surchargeMAGI;

  // Suppress when no surcharge yet AND far below first tier (> 20% of threshold away).
  if (currentSurcharge === 0 && headroom > threshold * 0.20) return null;

  const nextSurcharge = surchargeOf(tierIdx + 1);
  const severity = headroom < threshold * 0.05 ? 'caution' : 'info';
  const tierDesc = currentSurcharge === 0
    ? `below the first IRMAA surcharge threshold`
    : `in IRMAA tier ${tierIdx} of ${topTier} (${premiumUSD(currentSurcharge)}/person/year)`;

  return {
    year: row.year, ageA: row.ageA, code: 'irmaa-tier',
    severity, binding: false,
    text: `Age ${row.ageA} — income of ${magiUSD(surchargeMAGI)} (IRMAA MAGI) is ${tierDesc} ` +
      `and ${magiUSD(headroom)} below the tier ${tierIdx + 1} threshold at age ${futureAge}; ` +
      `crossing it adds ${premiumUSD(nextSurcharge - currentSurcharge)}/person/year.`,
    amounts: { surchargeMAGI, headroom, threshold, annualSurcharge: currentSurcharge, nextAnnualSurcharge: nextSurcharge },
  };
}

/**
 * ACA cliff note: fires when the plan is modeling ACA and acaMagi is within 20% of the
 * 400% FPL cliff (or above it), where subsidies disappear entirely.
 */
export function acaCliffNote(row: ProjectionRow, householdSize: number, modelACA: boolean): YearDecision | null {
  if (!modelACA || row.acaPremium <= 0 || row.acaMagi <= 0) return null;

  const cliff   = federalPovertyLevel(householdSize) * 4 * row.inflationFactor;
  const headroom = cliff - row.acaMagi;

  if (headroom > 0 && headroom > cliff * 0.20) return null;

  const severity  = headroom <= 0 ? 'warning' : headroom < cliff * 0.05 ? 'caution' : 'info';
  const cliffDesc = headroom <= 0
    ? `has exceeded the 400% FPL threshold (${fmtUSD(cliff)})`
    : `is ${fmtUSD(headroom)} below the 400% FPL threshold (${fmtUSD(cliff)})`;

  return {
    year: row.year, ageA: row.ageA, code: 'aca-cliff',
    severity, binding: false,
    text: `Age ${row.ageA} — ACA MAGI of ${fmtUSD(row.acaMagi)} ${cliffDesc}. ` +
      `Exceeding this limit eliminates ACA premium subsidies entirely.`,
    amounts: { acaMagi: row.acaMagi, cliff, headroom },
  };
}
