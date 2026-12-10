import type { Insight, InsightContext } from '../index';
import { IRMAA_TIERS_MFJ, IRMAA_TIERS_SINGLE } from '../../taxConstants';
import { fmtUSD } from '../../../lib/format';

/** Reports the highest IRMAA tier the household's premiums reach during the projection and
 *  the first age they reach it. Uses the MAGI the engine billed on (irmaaMagi: 2-year lookback,
 *  incl. exempt interest) and that year's filing status. Only fires when premium impact ≥ $1K/yr. */
export function irmaaRule(ctx: InsightContext): Insight | null {
  const { proj } = ctx;

  let maxTier = 0;
  // Premium age and the age whose income set it, first time each tier is reached.
  const firstAtTier: Record<number, { age: number; incomeAge: number }> = {};

  proj.rows.forEach((r, k) => {
    if (r.irmaa <= 0) return;
    const src = proj.rows[k - 2] ?? r;  // engine: year i-2, or the current year for the first two
    const tiers = src.filingStatus === 'MFJ' ? IRMAA_TIERS_MFJ : IRMAA_TIERS_SINGLE;
    // Same scan as irmaaMonthlySurcharge; index 0 is the no-surcharge band, so index = tier number.
    let tier = tiers.length - 1;
    for (let i = 0; i < tiers.length; i++) {
      if (r.irmaaMagi < tiers[i].magiTop * r.inflationFactor) { tier = i; break; }
    }
    if (tier > 0 && firstAtTier[tier] === undefined) firstAtTier[tier] = { age: r.ageA, incomeAge: src.ageA };
    if (tier > maxTier) maxTier = tier;
  });

  if (maxTier === 0) return null;

  const first = firstAtTier[maxTier];
  const topTier = IRMAA_TIERS_MFJ.length - 1;

  const peakIRMAAReal = Math.max(0, ...proj.rows.map((r) => r.irmaa / r.inflationFactor));
  if (peakIRMAAReal < 1000) return null;

  return {
    id: 'irmaaCrossing',
    surfaces: ['dashboard', 'strategy', 'taxes'],
    severity: maxTier >= 3 ? 'warning' : 'caution',
    priority: 70,
    title: `Reaches IRMAA tier ${maxTier} of ${topTier} at age ${first.age}`,
    body: `Medicare premiums first reach tier ${maxTier} at age ${first.age}, set by income at age ${first.incomeAge} (2-year MAGI lookback). ` +
      `Peak Medicare surcharge is ${fmtUSD(peakIRMAAReal)} per year (today's $). Income before age 63 doesn't affect IRMAA, so earlier Roth conversions are surcharge-free.`,
    evidence: `${maxTier} of ${topTier} tiers reached.`,
  };
}
