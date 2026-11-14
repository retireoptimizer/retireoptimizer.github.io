/** LP fidelity cases for `zeroReturnSingle` (redesign P2.2): reference policies built without the
 *  optimizer, so the fidelity tests stay in the fast tier. The `+r` variants add returns,
 *  inflation, dividends, exempt yield, a 50% payout and a 60% basis, which exercise the gain
 *  fraction, basis and inflation-indexed brackets that the 0%-return fixture leaves at zero.
 *  Pin the date (snapshotUtil.pinDate): ages derive from the current year. */
import type { Plan } from '../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../blendPolicy';
import { zeroReturnSingle } from './zeroReturnSingle';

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
