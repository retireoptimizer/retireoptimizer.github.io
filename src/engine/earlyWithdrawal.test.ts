/** Pre-59½ rule (P7.0): the 10% penalty, the older-owner-first reroute and the Roth basis cap. */
import { afterAll, describe, expect, it } from 'vitest';
import type { Plan } from '../schemas/plan';
import { pinDate, unpinDate } from './__regression__/snapshotUtil';
import { handPlan, yearlyPolicy } from './__golden/lpFidelityCases';
import { assertProjectionInvariants } from './__invariants__/assertions';
import { drawsEarly, EARLY_WD_PENALTY_RATE, earlyLockAge, past59Half } from './earlyWithdrawal';
import { runProjection } from './projection';

pinDate();
afterAll(unpinDate);

const run = (plan: Plan, convs: number[], split: [number, number, number]) => {
  const proj = runProjection(plan, { policy: yearlyPolicy(plan.personA.retirementAge, convs, split) });
  assertProjectionInvariants(proj, plan);
  return proj;
};
const zeros = (n: number) => Array<number>(n).fill(0);

describe('past59Half', () => {
  it('unlocks at 60, or at 59 for a January–June birthday', () => {
    expect(past59Half('1970-06-30', 58)).toBe(false);
    expect(past59Half('1970-06-30', 59)).toBe(true);
    expect(past59Half('1970-07-01', 59)).toBe(false);
    expect(past59Half('1970-07-01', 60)).toBe(true);
  });
});

describe('pre-tax before 59½', () => {
  it('a single owner pays 10% on every pre-tax dollar until 59½, funded like a tax', () => {
    const plan = handPlan({ age: 55, years: 8, ss: 0, spend: 40_000, taxable: 0, roth: 0 }); // born March: unlocked at 59
    const proj = run(plan, zeros(8), [0, 1, 0]);
    for (const r of proj.rows) {
      expect(r.shortfall).toBe(0);
      if (r.ageA < 59) {
        expect(r.earlyWdPreTax).toBeCloseTo(r.wdTrd, 6);
        expect(r.earlyWdPenalty).toBeCloseTo(EARLY_WD_PENALTY_RATE * r.wdTrd, 6);
        expect(r.earlyWdRate).toBe(EARLY_WD_PENALTY_RATE);
      } else {
        expect(r.earlyWdPenalty).toBe(0);
      }
    }
    // The penalty is drawn on top of spending and tax.
    const r0 = proj.rows[0];
    expect(r0.wdTrd).toBeCloseTo(r0.netSpend + r0.fedTax + r0.stateTaxAmt + r0.earlyWdPenalty, 0);
  });

  it('a July birthday stays locked through the year it turns 59', () => {
    const p = handPlan({ age: 55, years: 6, ss: 0, spend: 40_000, taxable: 0, roth: 0 });
    const plan = { ...p, personA: { ...p.personA, dob: p.personA.dob.replace('-03-', '-07-') } };
    const at59 = run(plan, zeros(6), [0, 1, 0]).rows.find((r) => r.ageA === 59)!;
    expect(at59.earlyWdPenalty).toBeCloseTo(EARLY_WD_PENALTY_RATE * at59.wdTrd, 6);
  });

  const couple = (tradA: number, tradB: number): Plan => {
    const p = handPlan({ age: 60, years: 5, ss: 0, spend: 60_000, taxable: 0, roth: 0, couple: true });
    return {
      ...p,
      personB: { ...p.personB!, dob: '1969-08-01', retirementAge: 57 }, // 57 in 2026: locked through 59
      portfolio: { personA: { ...p.portfolio.personA, traditional: tradA }, personB: { ...p.portfolio.personB!, traditional: tradB } },
    };
  };

  it('with one spouse past 59½, pre-tax comes out of that spouse’s IRA first', () => {
    const proj = run(couple(800_000, 800_000), zeros(5), [0, 1, 0]);
    for (const r of proj.rows) {
      expect(r.wdTrd).toBeGreaterThan(0);
      expect(r.earlyWdPenalty).toBe(0);
    }
  });

  it('only the part the older spouse’s IRA cannot cover is penalized', () => {
    const proj = run(couple(30_000, 800_000), zeros(5), [0, 1, 0]);
    const r0 = proj.rows[0];
    expect(r0.earlyWdPreTax).toBeGreaterThan(0);
    expect(r0.earlyWdPreTax).toBeLessThan(r0.wdTrd - 25_000); // A's ~$31K (after growth) paid first
    expect(r0.earlyWdRate).toBe(EARLY_WD_PENALTY_RATE);
    const unlocked = proj.rows.find((r) => r.ageB !== undefined && r.ageB >= 60)!;
    expect(unlocked.earlyWdPenalty).toBe(0);
  });

  it('draws from an inherited IRA are exempt', () => {
    const p = handPlan({ age: 54, years: 5, ss: 0, spend: 40_000, taxable: 0, roth: 0, traditional: 100_000 });
    const plan: Plan = { ...p, lumpSumEvents: [{ id: 'inh', description: 'Inherited', whose: 'A', bucket: 'inheritedPreTaxIRA', age: 54, amount: 400_000 }] };
    const r = run(plan, zeros(5), [0, 1, 0]).rows.find((x) => x.ageA === 55)!;
    expect(r.inheritedTradFromWd).toBeGreaterThan(0);
    expect(r.earlyWdPreTax).toBeCloseTo(Math.max(0, r.wdTrd - r.inheritedTradFromWd), 0);
  });
});

describe('Roth before 59½', () => {
  const rothPlan = (rothBasis?: number): Plan => {
    const p = handPlan({ age: 55, years: 5, ss: 0, spend: 40_000, taxable: 0, traditional: 0, roth: 500_000 });
    return { ...p, portfolio: { ...p.portfolio, personA: { ...p.portfolio.personA, ...(rothBasis != null ? { rothBasis } : {}) } } };
  };

  it('no basis entered: no cap, no penalty (the pre-v39 behavior)', () => {
    for (const r of run(rothPlan(), zeros(5), [0, 0, 1]).rows) expect(r.earlyWdPenalty).toBe(0);
  });

  it('with a basis, draws beyond it are penalized until 59½', () => {
    const rows = run(rothPlan(100_000), zeros(5), [0, 0, 1]).rows;
    // Contributions come out first: $100K covers ages 55–56, part of 57; 58 is all earnings.
    let basis = 100_000;
    for (const r of rows.slice(0, 4)) {
      expect(r.earlyWdRoth).toBeCloseTo(Math.max(0, r.wdRth - basis), 6);
      basis = Math.max(0, basis - r.wdRth);
    }
    expect(rows[1].earlyWdRoth).toBe(0);
    expect(rows[2].earlyWdRoth).toBeGreaterThan(0);
    expect(rows[3].earlyWdRoth).toBeCloseTo(rows[3].wdRth, 6);
    expect(rows[4].ageA).toBe(59);
    expect(rows[4].earlyWdPenalty).toBe(0); // born March
  });

  it('a conversion becomes basis five years after it was made', () => {
    const p = handPlan({ age: 50, years: 7, ss: 0, spend: 30_000, taxable: 400_000, traditional: 100_000, roth: 0 });
    const plan: Plan = { ...p, portfolio: { ...p.portfolio, personA: { ...p.portfolio.personA, rothBasis: 0 } } };
    const policy = { windows: [
      { fromAge: 50, toAge: 50, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 40_000 },
      { fromAge: 51, toAge: 54, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 0 },
      { fromAge: 55, toAge: 120, pctTaxable: 0, pctTraditional: 0, pctRoth: 1, convAmt: 0 },
    ] };
    const proj = runProjection(plan, { policy });
    assertProjectionInvariants(proj, plan);
    const conv = proj.rows[0].rothConv, at55 = proj.rows.find((r) => r.ageA === 55)!;
    expect(conv).toBeGreaterThan(0);
    expect(at55.earlyWdRoth).toBeCloseTo(Math.max(0, at55.wdRth - conv), 6);
  });
});

it('a plan where everyone is past 59½ never reaches the new step', () => {
  const plan = handPlan({ age: 62, years: 5, ss: 0, spend: 40_000 });
  for (const r of run(plan, zeros(5), [0, 1, 0]).rows) {
    expect(r.earlyWdPenalty).toBe(0);
    expect(r.earlyWdRate).toBe(0);
  }
});

describe('earlyLockAge (the optimizer\'s fully locked years)', () => {
  const single = (dobMonth = '03') => {
    const p = handPlan({ age: 55, years: 10, ss: 0, spend: 40_000 });
    return { ...p, personA: { ...p.personA, dob: p.personA.dob.replace('-03-', `-${dobMonth}-`) } };
  };
  /** A 60 (past 59½), B 57 born August (locked through 59, so until A is 63). */
  const couple = (tradA: number, tradB: number): Plan => {
    const p = handPlan({ age: 60, years: 10, ss: 0, spend: 60_000, couple: true });
    return {
      ...p,
      personB: { ...p.personB!, dob: '1969-08-01' },
      portfolio: { personA: { ...p.portfolio.personA, traditional: tradA }, personB: { ...p.portfolio.personB!, traditional: tradB } },
    };
  };

  it('a single owner: locked until 59½ by birth month; none when the plan allows early withdrawals', () => {
    expect(earlyLockAge(single('03'))).toBe(59);
    expect(earlyLockAge(single('07'))).toBe(60);
    expect(earlyLockAge({ ...single(), allowEarlyWithdrawals: true })).toBeUndefined();
    expect(earlyLockAge({ ...single(), allowEarlyWithdrawals: false })).toBe(59);
  });

  it('a spouse past 59½ who owns pre-tax unlocks every year (the reroute is left to the projection)', () => {
    expect(earlyLockAge(couple(400_000, 400_000))).toBe(60);
  });

  it('a spouse past 59½ with no pre-tax money does not: locked until the owner is 59½', () => {
    expect(earlyLockAge(couple(0, 400_000))).toBe(63);
    // Contributions to pre-tax make an owner too.
    const p = couple(0, 400_000);
    const contributes: Plan = { ...p, portfolio: { ...p.portfolio, personA: { ...p.portfolio.personA, annualContribution: 10_000 } } };
    expect(earlyLockAge(contributes)).toBe(60);
  });

  it('drawsEarly reads the engine rows: an inherited-IRA draw before 59 is not early', () => {
    const p = handPlan({ age: 54, years: 5, ss: 0, spend: 40_000, taxable: 0, roth: 0, traditional: 100_000 });
    const plan: Plan = { ...p, lumpSumEvents: [{ id: 'inh', description: 'Inherited', whose: 'A', bucket: 'inheritedPreTaxIRA', age: 54, amount: 400_000 }] };
    const rows = run(plan, zeros(5), [0, 1, 0]).rows;
    const inheritedOnly = rows.find((r) => r.wdTrd > 1 && r.earlyWdPreTax <= 1);
    expect(inheritedOnly).toBeDefined();
    expect(drawsEarly(inheritedOnly!)).toBe(false);
    const own = run(single(), zeros(10), [0, 1, 0]).rows[0];
    expect(drawsEarly(own)).toBe(true);
  });
});
