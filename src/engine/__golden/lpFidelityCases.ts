/** LP fidelity cases for `zeroReturnSingle` (redesign P2.2): reference policies built without the
 *  optimizer, so the fidelity tests stay in the fast tier. The `+r` variants add returns,
 *  inflation, dividends, exempt yield, a 50% payout and a 60% basis, which exercise the gain
 *  fraction, basis and inflation-indexed brackets that the 0%-return fixture leaves at zero.
 *  Pin the date (snapshotUtil.pinDate): ages derive from the current year. */
import type { Plan } from '../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../blendPolicy';
import { zeroReturnSingle } from './zeroReturnSingle';
import {
  planA_simple, planB_largeTradSingle, planC_bracketFillConv, planD_singleFIRE, planE_allRothCouple,
  planF_allTradCouple, planG_californiaCouple, planH_survivorMidPlan, planI_multiStreamIncome,
  planJ_personBZeroBalance, planK_wideAgeGap, planL_survivorARMD, planM_survivorBRMD, planN_shortLivedA,
  planO_largePension, planP_tightPlan,
} from './plans';

const W = (fromAge: number, toAge: number, pctTaxable: number, pctTraditional: number, pctRoth: number, convAmt = 0): BlendWindow =>
  ({ fromAge, toAge, pctTaxable, pctTraditional, pctRoth, convAmt });

export const withReturns = (p: Plan): Plan => ({
  ...p,
  assumptions: {
    ...p.assumptions,
    taxableReturn: 0.05, tradReturn: 0.06, rothReturn: 0.065, inflation: 0.025,
    taxableDivYield: 0.02, taxableQualifiedPct: 0.8, taxableExemptYield: 0.005, taxableDistributePct: 0.5,
  },
  portfolio: { ...p.portfolio, personA: { ...p.portfolio.personA, taxableBasis: p.portfolio.personA.taxable * 0.6 } },
});

/** Reference policies by retirement age `a` (windows run to the plan's last age, 90). */
export const LP_REFERENCE_POLICIES: Record<string, (a: number) => BlendPolicy> = {
  crude: (a) => ({ windows: [W(a, 90, 0, 0.75, 0.25)] }),
  allPreTax: (a) => ({ windows: [W(a, 90, 0, 1, 0)] }),
  taxableFirstConv60k: (a) => ({ windows: [W(a, a + 2, 1, 0, 0, 60000), W(a + 3, 69, 0, 0.6, 0.4, 60000), W(70, 90, 0.2, 0.5, 0.3)] }),
  bigConv200k: (a) => ({ windows: [W(a, a + 6, 0.5, 0, 0.5, 200000), W(a + 7, 90, 0.3, 0.4, 0.3)] }),
  allRoth: (a) => ({ windows: [W(a, 90, 0, 0, 1)] }),
};

export function lpFidelityPlans(): Record<string, Plan> {
  return {
    'Z58': zeroReturnSingle(58),
    'Z65': zeroReturnSingle(65),
    'Z58+r': withReturns(zeroReturnSingle(58)),
    'Z65+r': withReturns(zeroReturnSingle(65)),
  };
}

const scaleSpend = (p: Plan, s: number): Plan => ({ ...p, expenseStreams: p.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * s })) });

/** Golden plans the M2 model takes (no HSA / TIPS / lump sum / charitable). L, M and P run out under
 *  every policy at planned spending (v1 too), so they also appear at 60% spending, as Max Spending sees them. */
export function lpGoldenPlans(): Record<string, Plan> {
  return {
    A: planA_simple(), B: planB_largeTradSingle(), C: planC_bracketFillConv(), D: planD_singleFIRE(),
    E: planE_allRothCouple(), F: planF_allTradCouple(), G: planG_californiaCouple(), H: planH_survivorMidPlan(),
    I: planI_multiStreamIncome(), J: planJ_personBZeroBalance(), K: planK_wideAgeGap(), L: planL_survivorARMD(),
    M: planM_survivorBRMD(), N: planN_shortLivedA(), O: planO_largePension(), P: planP_tightPlan(),
    'L×0.6': scaleSpend(planL_survivorARMD(), 0.6), 'M×0.6': scaleSpend(planM_survivorBRMD(), 0.6),
    'P×0.6': scaleSpend(planP_tightPlan(), 0.6),
  };
}

/** Two reference policies per golden plan, by Person A's retirement age. */
export const LP_GOLDEN_POLICIES: Record<string, (a: number) => BlendPolicy> = {
  crude: (a) => ({ windows: [W(a, 120, 0, 0.75, 0.25)] }),
  mixedConv40k: (a) => ({ windows: [W(a, a + 6, 0.5, 0.2, 0.3, 40000), W(a + 7, 120, 0.3, 0.5, 0.2)] }),
};
