import { afterAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../../schemas/plan';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { fullScenarios } from '../../__scorecard__/scenarios';
import { optimizerInput } from '../../strategy/optimizerInput';
import { runProjection } from '../../projection';
import { amortizationEstimate, baseAnnualSpend, falsiPoint, meetsSpendGoal, policyBoundary, PROXY_STREAM_ID, scaleExpenses, spendScale, spendTol } from './spend';
import { crudeReference } from '../propose/lp/passes';

/** Max Spending helpers (P4.1 step 2). v1 parity of the estimate is in `optimizer2.goals.test.ts` (opt). */

pinDate();
afterAll(unpinDate);

const plan = (id: string): Plan => optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());

describe('goals/spend', () => {
  it('scaling multiplies every year\'s spending by s', () => {
    const p = plan('D');
    const base = runProjection(p).rows;
    for (const s of [0.5, 1.37, 2]) {
      const rows = runProjection(scaleExpenses(p, s)).rows;
      expect(rows.length).toBe(base.length);
      rows.forEach((r, i) => expect(r.netSpend).toBeCloseTo(base[i].netSpend * s, 6));
    }
    expect(baseAnnualSpend(scaleExpenses(p, 1.37))).toBeCloseTo(baseAnnualSpend(p) * 1.37, 6);
  });

  it('scaleTo sets total annual spending in dollars, keeping stream proportions', () => {
    const p = plan('D');
    const { base, scaleTo } = spendScale(p);
    expect(base).toBe(baseAnnualSpend(p));
    const q = scaleTo(80_000);
    expect(baseAnnualSpend(q)).toBeCloseTo(80_000, 6);
    q.expenseStreams.forEach((e, i) => expect(e.annualAmount / 80_000).toBeCloseTo(p.expenseStreams[i].annualAmount / base, 12));
  });

  it('a zero-expense plan gets the $1/yr household proxy from retirement', () => {
    const p: Plan = { ...plan('D'), expenseStreams: [] };
    const { base, basePlan, scaleTo } = spendScale(p);
    expect(base).toBe(0);
    expect(basePlan.expenseStreams.map((e) => [e.id, e.annualAmount, e.startAge])).toEqual([[PROXY_STREAM_ID, 1, p.personA.retirementAge]]);
    const rows = runProjection(scaleTo(50_000)).rows;
    for (const r of rows) {
      if (r.ageA < p.personA.retirementAge) expect(r.netSpend).toBe(0);
      else expect(r.netSpend / r.inflationFactor).toBeCloseTo(50_000, 4);
    }
  });

  it('amortization estimate: positive, ignores customPolicy, lower with a legacy target', () => {
    const p = plan('D');
    const est = amortizationEstimate(p);
    expect(est).toBeGreaterThan(1000);
    const withPolicy: Plan = { ...p, customPolicy: { windows: [{ fromAge: 50, toAge: 120, pctTaxable: 0, pctTraditional: 0, pctRoth: 1, convAmt: 90_000 }], source: 'optimizer' } };
    expect(amortizationEstimate(withPolicy)).toBe(est);
    expect(amortizationEstimate(p, 200_000)).toBeLessThan(est);
    // D spends only from retirement, so the balances at retirement do not depend on the scale.
    expect(amortizationEstimate(scaleExpenses(p, 2))).toBe(est);
  });

  it('tolerance is v1\'s max($500, 0.25%)', () => {
    expect(spendTol(100_000)).toBe(500);
    expect(spendTol(400_000)).toBe(1000);
  });

  it('policyBoundary brackets one policy\'s boundary to one tolerance, from either side', () => {
    const p = plan('D');
    const { scaleTo } = spendScale(p);
    const w = crudeReference(p).windows;
    for (const from of [60_000, 150_000]) {
      const b = policyBoundary(scaleTo, w, 0, from);
      expect(b.lo && b.hi).toBeTruthy();
      expect(meetsSpendGoal(b.lo!.proj, 0)).toBe(true);
      expect(meetsSpendGoal(b.hi!.proj, 0)).toBe(false);
      expect(b.hi!.spend - b.lo!.spend).toBeLessThanOrEqual(spendTol(b.lo!.spend));
      expect(b.runs).toBeLessThanOrEqual(24);
    }
    // A legacy no level can meet: nothing found down to from/16.
    expect(policyBoundary(scaleTo, w, 1e9, 60_000).lo).toBeNull();
  });

  it('falsiPoint: secant inside the bracket, bisection at the edges or when stalled', () => {
    expect(falsiPoint(0, 1, 10, -1, [])).toBeCloseTo(5, 12);
    expect(falsiPoint(0, 3, 10, -1, [])).toBeCloseTo(7.5, 12);
    expect(falsiPoint(0, 1000, 10, -1, [])).toBe(5); // secant at 9.99: within 5% of hi
    expect(falsiPoint(0, 3, 10, -1, [12, 11])).toBe(5); // 10 > half of 12: stalled
  });
});

