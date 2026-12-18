import type { Insight, InsightContext } from '../index';
import { law } from '../../law';
import { SS_TAXABLE_PCT, SS_PROVISIONAL_BASE_MFJ, SS_PROVISIONAL_BASE_SINGLE, SS_PROVISIONAL_UPPER_MFJ, SS_PROVISIONAL_UPPER_SINGLE } from '../../law/statutory';
import type { ProjectionRow } from '../../projection';
import { fmtUSD } from '../../../lib/format';
import { rmdCashOf } from '../../qcd';
import { ageRuns } from '../../earlyWithdrawalWarnings';
import { acaYear, optimizerOwnsConversions } from '../acaContext';

/** True when a row's benefits are certainly taxed at the 85% cap, so one more dollar of income makes
 *  no more of them taxable (IRC §86; thresholds are not indexed). Provisional income is at least
 *  ordIncome − 0.85·SS + 0.5·SS, since ordIncome holds at most 85% of benefits. */
export function ssTaxCapped(r: Pick<ProjectionRow, 'ordIncome' | 'totalSS' | 'filingStatus'>): boolean {
  const ss = r.totalSS;
  if (ss <= 0) return true;
  const mfj = r.filingStatus === 'MFJ';
  const base = mfj ? SS_PROVISIONAL_BASE_MFJ : SS_PROVISIONAL_BASE_SINGLE;
  const upper = mfj ? SS_PROVISIONAL_UPPER_MFJ : SS_PROVISIONAL_UPPER_SINGLE;
  const tier1 = Math.min(0.5 * (upper - base), 0.5 * ss);
  return r.ordIncome - 0.35 * ss >= upper + (0.85 * ss - tier1) / 0.85;
}

/** Detects a year where the household crosses from one marginal bracket to a higher
 *  one — typically because RMDs and SS taxable portion stack on top of withdrawals.
 *  Reports the first crossing only (the most actionable). */
export function bracketCliffRule(ctx: InsightContext): Insight | null {
  const { plan, proj } = ctx;
  if (proj.rows.length < 2) return null;

  let prevBracket = -1;
  let firstCrossAge: number | null = null;
  let toRate = 0;
  let fromRate = 0;
  let driverRmd = 0;

  for (const r of proj.rows) {
    if (r.phase === 'Accum.') continue;
    // Survivor phase counts as retirement-side here (single-filer years).
    const brackets = r.filingStatus === 'MFJ' ? law().fedBracketsMFJ : law().fedBracketsSingle;
    const taxable = Math.max(0, r.ordIncome - r.stdDeduction);
    let bIdx = 0;
    for (let i = 0; i < brackets.length; i++) {
      const cap = brackets[i][0] === Infinity ? Infinity : brackets[i][0] * r.inflationFactor;
      if (taxable <= cap) { bIdx = i; break; }
    }
    if (prevBracket >= 0 && bIdx > prevBracket && firstCrossAge === null) {
      firstCrossAge = r.ageA;
      fromRate = brackets[prevBracket][1];
      toRate = brackets[bIdx][1];
      driverRmd = rmdCashOf(r) / r.inflationFactor; // only the RMD that counts as income
    }
    prevBracket = bIdx;
  }

  // FP epsilon: bracket rates like 0.24 - 0.22 = 0.0199999… so use a sub-2% floor
  // to ensure a true 2pp step (22→24 or 12→22) always fires.
  if (firstCrossAge === null || toRate - fromRate < 0.019) return null;

  const crossRow = proj.rows.find((r) => r.ageA === firstCrossAge);
  const conv = (crossRow?.rothConv ?? 0) > 0;
  const ss = (crossRow?.totalSS ?? 0) > 0;
  const ssPhaseIn = crossRow != null && ss && !ssTaxCapped(crossRow);
  const driverPhrase = driverRmd > 25_000
    ? `RMDs of ${fmtUSD(driverRmd)} (today's $)`
    : conv
      ? (ss ? 'Roth conversions stacking on Social Security' : 'Roth conversions')
      : ss ? 'Social Security becoming taxable' : 'higher income';
  // When the optimizer sized the conversions, "convert earlier" is advice it already weighed and
  // rejected; say so, and name the ACA years it kept clear when those explain the earlier gap.
  let advice = `Pre-${firstCrossAge} Roth conversions can spread this income into the lower bracket.`;
  if (optimizerOwnsConversions(plan)) {
    const acaPaused = proj.rows.filter((r) => r.ageA < firstCrossAge! && r.rothConv <= 1 && acaYear(plan, r) != null).map((r) => r.ageA);
    advice = conv
      ? `The optimizer placed these conversions here on purpose` +
        (acaPaused.length > 0 ? `: it converts nothing ${ageRuns(acaPaused)}, while extra income would raise ACA premiums.` : ' after weighing earlier years.')
      : `The optimizer already weighed converting earlier to soften this step.`;
  }

  return {
    id: 'bracketCliff',
    surfaces: ['dashboard', 'strategy', 'taxes'],
    severity: 'caution',
    priority: 80,
    title: `Tax bracket jumps at age ${firstCrossAge}`,
    // F10: these are bracket rates, not the cost of the next dollar. In Social Security years each
    // extra dollar can also make up to $0.85 of benefits taxable (and ACA / IRMAA can add more), so
    // the measured cost can sit well above the bracket (analysis F6: 12% + 5% bracket, 32–33% measured).
    body: `Your federal tax bracket steps from ${Math.round(fromRate * 100)}% to ${Math.round(toRate * 100)}% — driven by ${driverPhrase}. ` +
      (ssPhaseIn ? `The bracket understates what each extra dollar costs that year: it can also make up to 85¢ more of Social Security taxable. ` : '') +
      advice,
    ...(ss ? { evidence: `Taxable SS portion is ${Math.round(SS_TAXABLE_PCT * 100)}% of benefits.` } : {}),
  };
}
