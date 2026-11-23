/** Max Spending helpers (redesign §7.3, P4.1): spending scale and the amortization estimate.
 *
 *  `scaleExpenses` and the zero-expense proxy stream are v1's exactly (optimizer.ts `scaleExpenses`,
 *  `__amort_proxy__`), so the app's apply step reproduces the plan v2 scored. `amortizationEstimate`
 *  is v1's `amortizationSeed` formula; the one difference is that its projection never reads the
 *  plan's `customPolicy` (principle 7: output = f(plan, goal, options)), which only matters for a
 *  plan carrying a previous optimizer result. */
import type { Plan } from '../../../schemas/plan';
import { runProjection } from '../../projection';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { taxAdjustedRates, taxAdjustedValue } from '../../taxAdjusted';
import { resolveTipsLadder } from '../../tipsLadder';
import { ladderInBalances } from '../../tipsValidation';

/** optimizer.ts SWL_TOL_ABS / SWL_TOL_REL (copied: not exported). */
export const SPEND_TOL_ABS = 500;
export const SPEND_TOL_REL = 0.0025;
export const spendTol = (spend: number): number => Math.max(SPEND_TOL_ABS, spend * SPEND_TOL_REL);

export const PROXY_STREAM_ID = '__amort_proxy__';

/** Scale every expense stream's annualAmount by `s` (v1's `scaleExpenses`). */
export function scaleExpenses(plan: Plan, s: number): Plan {
  return { ...plan, expenseStreams: plan.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * s })) };
}

export const baseAnnualSpend = (plan: Plan): number => plan.expenseStreams.reduce((s, e) => s + e.annualAmount, 0);

/** The plan Max Spending scales: the plan itself, or for a zero-expense plan v1's $1/yr household
 *  proxy stream from Person A's retirement (not persisted: the app skips scaling when the base is 0
 *  and shows `recommendedAnnualSpend`). `scaleTo(d)` sets total annual spending to `d` dollars. */
export interface SpendScale {
  base: number;
  basePlan: Plan;
  scaleTo: (dollars: number) => Plan;
}

export function spendScale(plan: Plan): SpendScale {
  const base = baseAnnualSpend(plan);
  const basePlan: Plan = base > 0 ? plan : {
    ...plan,
    expenseStreams: [{
      id: PROXY_STREAM_ID,
      description: 'Spending',
      whose: 'Household',
      startAge: plan.personA.retirementAge,
      end: { mode: 'lastSurvivor' },
      survivorPct: 1,
      annualAmount: 1,
      inflationPct: { mode: 'cpi' },
    }],
  };
  const scaleBase = base > 0 ? base : 1;
  return { base, basePlan, scaleTo: (dollars) => scaleExpenses(basePlan, dollars / scaleBase) };
}

/** Amortization-based sustainable spending, today's $ (v1's `amortizationSeed`): the portfolio at
 *  Person A's retirement less the grossed-up legacy reserve, annuitized at the blended real return
 *  over the horizon, plus average outside income. */
export function amortizationEstimate(plan: Plan, legacyTaxAdjReal = 0): number {
  const retireAge = plan.personA.retirementAge;
  const n = Math.max(1, householdPlanThroughAgeA(plan) - retireAge + 1);
  const inf = plan.assumptions.inflation;
  const p = plan.portfolio;
  const a = plan.assumptions;

  const totA = p.personA.taxable + p.personA.traditional + p.personA.roth;
  const totB = p.personB ? p.personB.taxable + p.personB.traditional + p.personB.roth : 0;
  const tot = totA + totB || 1;
  const blendA = totA > 0
    ? (p.personA.taxable * a.taxableReturn + p.personA.traditional * a.tradReturn + p.personA.roth * a.rothReturn) / totA
    : a.tradReturn;
  const blendB = totB > 0 && p.personB
    ? (p.personB.taxable * a.taxableReturn + p.personB.traditional * a.tradReturn + p.personB.roth * a.rothReturn) / totB
    : a.tradReturn;
  // TIPS rungs on top of the entered balances earn CPI; rungs inside them are already counted.
  const ladder = resolveTipsLadder(p, new Date().getFullYear());
  let ladderOnTop = 0, ladderPreTax = 0, ladderClean = 0;
  if (ladder && !ladderInBalances(p)) {
    for (const r of ladder.rungs) {
      ladderOnTop += r.adjustedPrincipal;
      if (r.account === 'traditional') ladderPreTax += r.adjustedPrincipal; else ladderClean += r.adjustedPrincipal;
    }
  }
  const blendNominal = ladderOnTop > 0
    ? (totA * blendA + totB * blendB + ladderOnTop * inf) / (tot + ladderOnTop)
    : (totA * blendA + totB * blendB) / tot;
  const realR = Math.max(0.001, (1 + blendNominal) / (1 + inf) - 1);

  const proj = runProjection({ ...plan, customPolicy: undefined });
  const retireRow = proj.rows.find((r) => r.ageA === retireAge);
  const inflF = retireRow ? retireRow.inflationFactor : 1;
  const portfolioRealAtRetire = retireRow
    ? (retireRow.begTaxable + retireRow.begTraditional + retireRow.begRoth + (ladder ? retireRow.begTips : 0)) / inflF
    : tot + ladderOnTop;
  const retRows = proj.rows.filter((r) => r.ageA >= retireAge);
  const avgExternalReal = retRows.length > 0
    ? retRows.reduce((s, r) => s + (r.totalSS + r.otherIncome) / r.inflationFactor, 0) / retRows.length
    : 0;

  const annuityFactor = (1 - Math.pow(1 + realR, -n)) / realR;
  const { ordRate, ltcgRate } = taxAdjustedRates(a);
  const hsaNow = (p.personA.hsa ?? 0) + (p.personB?.hsa ?? 0);
  const hsaExtras = hsaNow > 0
    ? { hsa: hsaNow, hsaReceipts: (p.personA.hsaReceipts ?? 0) + (p.personB?.hsaReceipts ?? 0) }
    : undefined;
  const tipsExtras = ladderOnTop > 0 ? { preTax: ladderPreTax, clean: ladderClean } : undefined;
  const taxAdjTotal = taxAdjustedValue(
    p.personA.taxable + (p.personB?.taxable ?? 0),
    p.personA.taxableBasis + (p.personB?.taxableBasis ?? 0),
    p.personA.traditional + (p.personB?.traditional ?? 0),
    p.personA.roth + (p.personB?.roth ?? 0),
    ordRate, ltcgRate,
    tipsExtras ? { ...hsaExtras, ...tipsExtras } : hsaExtras);
  const grossUp = (totA + totB + hsaNow + ladderOnTop) / Math.max(1, taxAdjTotal);
  const reserveGrossToday = legacyTaxAdjReal * grossUp / Math.pow(1 + realR, n);
  const spendable = Math.max(0, portfolioRealAtRetire - reserveGrossToday);
  return Math.max(1, spendable / annuityFactor + avgExternalReal);
}
