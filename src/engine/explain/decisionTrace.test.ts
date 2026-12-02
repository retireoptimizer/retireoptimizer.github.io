import { describe, it, expect } from 'vitest';
import { buildDecisionTrace } from './decisionTrace';
import { planA_simple, planB_largeTradSingle } from '../__golden/plans';
import { runProjection } from '../projection';
import { FED_BRACKETS_MFJ, FED_BRACKETS_SINGLE } from '../taxConstants';
import type { OptimizeResult } from '../optimizer';
import type { BlendPolicy, Plan } from '../../schemas/plan';

/** A max-end result holding one even window: enough for the ledger, no optimizer run. */
function heldResult(plan: Plan): OptimizeResult {
  const policy: BlendPolicy = {
    windows: [{ startAge: plan.personA.retirementAge, endAge: 100, pctTaxable: 1 / 3, pctTraditional: 1 / 3, pctRoth: 1 / 3 }],
    source: 'optimizer',
  };
  return { goal: 'max-end-balance', policy, perYearPolicy: policy, projection: runProjection({ ...plan, customPolicy: policy }) } as unknown as OptimizeResult;
}

const ceilings = (plan: Plan) =>
  Object.fromEntries(buildDecisionTrace(plan, heldResult(plan)).counterfactuals
    .filter((c) => c.id.startsWith('conv-ceil-'))
    .map((c) => [c.id, c.planPatch?.conversion?.bracketCeiling]));

describe('bracket-ceiling counterfactuals use the filing status (F10)', () => {
  it('single filer: the single 12% / 22% / 24% tops', () => {
    expect(ceilings(planB_largeTradSingle())).toEqual({
      'conv-ceil-12': FED_BRACKETS_SINGLE[1][0],
      'conv-ceil-22': FED_BRACKETS_SINGLE[2][0],
      'conv-ceil-24': FED_BRACKETS_SINGLE[3][0],
    });
  });

  it('couple: the MFJ tops', () => {
    expect(ceilings(planA_simple())).toEqual({
      'conv-ceil-12': FED_BRACKETS_MFJ[1][0],
      'conv-ceil-22': FED_BRACKETS_MFJ[2][0],
      'conv-ceil-24': FED_BRACKETS_MFJ[3][0],
    });
  });
});
