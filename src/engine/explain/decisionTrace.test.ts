import { describe, it, expect } from 'vitest';
import { buildDecisionTrace, solvedOutcome } from './decisionTrace';
import { householdPlanThroughAgeA } from '../streamWindow';
import { planA_simple, planB_largeTradSingle } from '../__golden/plans';
import { runProjection } from '../projection';
import { y2026 } from '../law';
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
  // Stored as canonical 2026 tops: bracket IDs the projection resolves in the session's law (D4).
  const single = y2026.values.fedBracketsSingle!, mfj = y2026.values.fedBracketsMFJ!;
  it('single filer: the single 12% / 22% / 24% tops', () => {
    expect(ceilings(planB_largeTradSingle())).toEqual({
      'conv-ceil-12': single[1][0],
      'conv-ceil-22': single[2][0],
      'conv-ceil-24': single[3][0],
    });
  });

  it('couple: the MFJ tops', () => {
    expect(ceilings(planA_simple())).toEqual({
      'conv-ceil-12': mfj[1][0],
      'conv-ceil-22': mfj[2][0],
      'conv-ceil-24': mfj[3][0],
    });
  });
});

describe('depleting counterfactuals are ranked by depletion age, not delta', () => {
  // Spending far above what the plan supports: every row scores 0, so every delta is −chosenScore.
  const base = planA_simple();
  const plan: Plan = { ...base, expenseStreams: base.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * 3 })) };
  const trace = buildDecisionTrace(plan, heldResult(plan));
  const applicable = trace.counterfactuals.filter((c) => c.applicable);
  const depleting = applicable.filter((c) => c.ranOut);

  it('funded rows come first, then depleting rows latest-first', () => {
    expect(depleting.length).toBeGreaterThan(1);
    const firstDepleting = applicable.findIndex((c) => c.ranOut);
    expect(applicable.slice(firstDepleting).every((c) => c.ranOut)).toBe(true);
    const ages = depleting.map((c) => c.depletionAge ?? -Infinity);
    expect(ages).toEqual([...ages].sort((a, b) => b - a));
  });

  it('labels a depleting row with when it runs out and how early', () => {
    const cf = depleting[0];
    const early = householdPlanThroughAgeA(plan) - cf.depletionAge!;
    // Couple: a calendar year, since Person A's age can pass A's own plan-through age.
    const year = Number(plan.personA.dob.slice(0, 4)) + cf.depletionAge!;
    expect(plan.personB).toBeDefined();
    expect(cf.runsOut).toBe(`runs out in ${year} (${early} yr${early === 1 ? '' : 's'} early)`);
    const funded = applicable.find((c) => !c.ranOut);
    if (funded) expect(funded.runsOut).toBeUndefined();
  });
});

describe('solving goals name the solved answer', () => {
  const plan = planA_simple();
  const asGoal = (goal: OptimizeResult['goal']) => ({ ...heldResult(plan), goal }) as OptimizeResult;

  it('Earliest Retire: headline outcome and ledger context cite the retirement age', () => {
    const age = plan.personA.retirementAge;
    expect(solvedOutcome(plan, 'min-retirement-age')).toContain(`at ${age}`);
    expect(buildDecisionTrace(plan, asGoal('min-retirement-age')).context).toContain(`retiring at ${age}`);
  });

  it('Max Spending: cites the solved spend', () => {
    expect(buildDecisionTrace(plan, asGoal('max-sustainable-spending')).context).toMatch(/solved spending of \$[\d,]+\/yr/);
  });

  it('Max End: no outcome, no context', () => {
    expect(solvedOutcome(plan, 'max-end-balance')).toBeNull();
    expect(buildDecisionTrace(plan, heldResult(plan)).context).toBeNull();
  });
});
