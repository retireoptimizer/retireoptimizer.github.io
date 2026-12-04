import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { runProjection } from '../../projection';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { planP_tightPlan } from '../../__golden/plans';
import { zeroReturnSingle } from '../../__golden/zeroReturnSingle';
import { fullScenarios } from '../scenarios';
import { resultFromPolicy } from '../resultFromPolicy';
import { verifyResult } from './verify';
import { auditPolicy } from './audit';
import type { ProjectionResult } from '../../projection';
import { drawsEarly } from '../../earlyWithdrawal';

const runProjectionOf = (plan: Plan, windows: BlendWindow[]) => runProjection(plan, { policy: { windows, source: 'optimizer' } });

/** Verifier checks (fast tier: projections only). Small budgets keep each case around a second. */

beforeAll(pinDate);
afterAll(unpinDate);

const SMALL = { perturbations: 2, auditBudget: 1500, perturbBudget: 600 };

const constant = (plan: Plan, w: Omit<BlendWindow, 'fromAge' | 'toAge'>, fromAge = plan.personA.retirementAge): BlendWindow[] => {
  const out: BlendWindow[] = [];
  for (let age = fromAge; age <= householdPlanThroughAgeA(plan); age++) out.push({ fromAge: age, toAge: age, ...w });
  return out;
};

const scenario = (id: string) => fullScenarios().find((s) => s.id === id)!.plan();
const fOwned = () => scenario('F-owned');

/** Rows the contract forbids (metrics.ts contractFailures): conversion + Roth draw in one year when
 *  the policy owns conversions; under the lock, a draw that pays the pre-59½ penalty (P7.0: the engine's
 *  per-person rows, so an inherited-IRA draw before 59 is allowed). */
const forbiddenRows = (p: ProjectionResult, lockAge = -Infinity) =>
  p.rows.filter((x) => (x.rothConv > 1 && x.wdRth > 1) || (lockAge > -Infinity && drawsEarly(x))).map((x) => x.ageA);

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

  it('audits windows before person A retires (a spouse already retired)', () => {
    const plan = scenario('K-owned');
    const retireA = plan.personA.retirementAge;
    const windows = [
      ...constant(plan, { pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 60000 }, retireA - 7).filter((w) => w.fromAge < retireA),
      ...constant(plan, { pctTaxable: 0.5, pctTraditional: 0.5, pctRoth: 0, convAmt: 0 }),
    ];
    const r = resultFromPolicy(plan, windows, 'max-end-balance');
    expect(r.projection.rows.filter((x) => x.ageA < retireA && x.rothConv > 1).length).toBeGreaterThan(0);
    const v = verifyResult(plan, r, { ...SMALL, perturbations: 0, boundary: false });
    expect(Math.abs(v.baseScore - r.metric)).toBeLessThan(1);
  });

  // From a clean taxable-first start the unpatched audit reached 3 round-trip years on Z65 and 2
  // pre-59 pre-tax rows on this single trad-heavy plan (P5.5).
  it.each([
    ['round-trip', 'Z65', -Infinity],
    ['pre-59 pre-tax draw', 'M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned', 59],
  ] as const)('never adopts a move the contract forbids: %s', (_kind, id, lockAge) => {
    const plan = scenario(id);
    const windows = constant(plan, { pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 0 });
    const opts = { lockPreTaxBeforeAge: lockAge, maxEvaluations: 2000, shiftDeltas: [20000, 5000, 1000, 500, 250] };
    expect(forbiddenRows(runProjectionOf(plan, windows), lockAge)).toEqual([]);
    const a = auditPolicy(plan, { windows, source: 'optimizer' }, opts);
    expect(a.moves.length).toBeGreaterThan(0);
    expect(forbiddenRows(a.projection, lockAge)).toEqual([]);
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
