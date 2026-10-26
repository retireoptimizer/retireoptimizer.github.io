import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { planP_tightPlan } from '../../__golden/plans';
import { zeroReturnSingle } from '../../__golden/zeroReturnSingle';
import { fullScenarios } from '../scenarios';
import { resultFromPolicy } from '../resultFromPolicy';
import { verifyResult } from './verify';

/** Verifier checks (fast tier: projections only). Small budgets keep each case around a second. */

beforeAll(pinDate);
afterAll(unpinDate);

const SMALL = { perturbations: 2, auditBudget: 1500, perturbBudget: 600 };

const constant = (plan: Plan, w: Omit<BlendWindow, 'fromAge' | 'toAge'>, fromAge = plan.personA.retirementAge): BlendWindow[] => {
  const out: BlendWindow[] = [];
  for (let age = fromAge; age <= householdPlanThroughAgeA(plan); age++) out.push({ fromAge: age, toAge: age, ...w });
  return out;
};

const fOwned = () => fullScenarios().find((s) => s.id === 'F-owned')!.plan();

describe('verifyResult', () => {
  it('finds a planted gap in a crude policy', () => {
    const plan = fOwned();
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 0 }), 'max-end-balance');
    const v = verifyResult(plan, r, SMALL);
    expect(Math.abs(v.baseScore - r.metric)).toBeLessThan(1);
    expect(v.gap).toBeGreaterThan(1000);
  });

  it('reports a positive floor margin when a constant split beats the result', () => {
    const plan = fOwned();
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 250000 }), 'max-end-balance');
    const v = verifyResult(plan, r, { ...SMALL, perturbations: 0, boundary: false });
    expect(v.floorMargin).toBeGreaterThan(0);
  });

  it('is deterministic for a seed', () => {
    const plan = fOwned();
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 20000 }), 'max-end-balance');
    expect(verifyResult(plan, r, SMALL)).toEqual(verifyResult(plan, r, SMALL));
  });

  it('Max Spending boundary: spending well below sustainable is flagged as stopping short', () => {
    const plan = planP_tightPlan();
    const base = plan.expenseStreams.reduce((s, e) => s + e.annualAmount, 0);
    const half = base * 0.5;
    const evalPlan: Plan = { ...plan, expenseStreams: plan.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * 0.5 })) };
    const r = resultFromPolicy(evalPlan, constant(plan, { pctTaxable: 1, pctTraditional: 0, pctRoth: 0 }), 'max-sustainable-spending', { recommendedAnnualSpend: half, solvedSpendingMultiplier: 0.5 });
    const v = verifyResult(plan, r, { ...SMALL, perturbations: 0 });
    expect(v.boundary?.probe).toBeGreaterThan(half);
    expect(v.boundary?.feasible).toBe(true);
  });

  it('Earliest Retire boundary: a late solved age is flagged; the lock holds', () => {
    const plan = zeroReturnSingle(65);
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0.5, pctTraditional: 0.5, pctRoth: 0, convAmt: 0 }), 'min-retirement-age', { solvedRetirementAge: 65 });
    const v = verifyResult(plan, r, { ...SMALL, perturbations: 0 });
    expect(v.boundary?.probe).toBe(64);
    expect(v.boundary?.feasible).toBe(true);
  });
});
