/** Pre-59½ warnings (P7.0 step 4). */
import { afterAll, describe, expect, it } from 'vitest';
import type { Plan } from '../schemas/plan';
import { pinDate, unpinDate } from './__regression__/snapshotUtil';
import { handPlan, yearlyPolicy } from './__golden/lpFidelityCases';
import { ageRuns, computeEarlyWithdrawalWarnings, earlyDrawWarning, earlyRuleApplies, rothBasisNote } from './earlyWithdrawalWarnings';
import { runProjection } from './projection';
import { explainPolicy } from './explain/optimizerRationale';
import { resultFromPolicy } from './__scorecard__/resultFromPolicy';

pinDate();
afterAll(unpinDate);

const zeros = (n: number) => Array<number>(n).fill(0);
const rowsOf = (plan: Plan, split: [number, number, number], years: number) =>
  runProjection(plan, { policy: yearlyPolicy(plan.personA.retirementAge, zeros(years), split) }).rows;
/** Single, 55, born March: locked through 58. */
const preTaxOnly = () => handPlan({ age: 55, years: 8, ss: 0, spend: 40_000, taxable: 0, roth: 0 });
const rothOnly = (rothBasis?: number): Plan => {
  const p = handPlan({ age: 55, years: 5, ss: 0, spend: 40_000, taxable: 0, traditional: 0, roth: 500_000 });
  return { ...p, portfolio: { ...p.portfolio, personA: { ...p.portfolio.personA, ...(rothBasis != null ? { rothBasis } : {}) } } };
};

describe('ageRuns', () => {
  it('names each run of consecutive years', () => {
    expect(ageRuns([59])).toBe('at 59');
    expect(ageRuns([55, 56, 57])).toBe('from 55 to 57');
    expect(ageRuns([59, 65])).toBe('at 59 and at 65');
    expect(ageRuns([55, 56, 58, 60, 61])).toBe('from 55 to 56, at 58 and from 60 to 61');
  });
});

describe('earlyDrawWarning', () => {
  it('none without a penalty', () => {
    const plan = handPlan({ age: 62, years: 5, ss: 0, spend: 40_000 });
    expect(earlyRuleApplies(plan)).toBe(false);
    expect(earlyDrawWarning(plan, rowsOf(plan, [0, 1, 0], 5))).toBeNull();
  });

  it('wording follows who chose the early draws', () => {
    const plan = preTaxOnly();
    expect(earlyRuleApplies(plan)).toBe(true);
    const rows = rowsOf(plan, [0, 1, 0], 8);
    const manual = earlyDrawWarning(plan, rows)!;
    expect(manual.severity).toBe('warn');
    expect(manual.message).toContain('Your strategy withdraws');
    expect(manual.message).toContain('from 55 to 58');
    const optimized: Plan = { ...plan, customPolicy: { windows: [], source: 'optimizer' } };
    const avoid = earlyDrawWarning(optimized, rows)!;
    expect(avoid.severity).toBe('warn');
    expect(avoid.message).toContain('No strategy pays for your spending from 55 to 58');
    const allow = earlyDrawWarning({ ...optimized, allowEarlyWithdrawals: true }, rows)!;
    expect(allow.severity).toBe('info');
    expect(allow.message).toContain('Uncheck');
    expect(earlyDrawWarning(optimized, rows, { staleResult: true })).toBeNull();
    expect(earlyDrawWarning(plan, rows, { staleResult: true })).not.toBeNull(); // the user's own strategy
  });
});

describe('rothBasisNote', () => {
  it('Roth drawn before 59½ with no basis entered: a note', () => {
    const plan = rothOnly();
    const note = rothBasisNote(plan, rowsOf(plan, [0, 0, 1], 5))!;
    expect(note.severity).toBe('info');
    expect(note.message).toContain('from 55 to 58');
  });

  it('none once a basis is entered (the penalty, if any, is then modeled)', () => {
    const plan = rothOnly(100_000);
    const rows = rowsOf(plan, [0, 0, 1], 5);
    expect(rothBasisNote(plan, rows)).toBeNull();
    expect(computeEarlyWithdrawalWarnings(plan, rows).map((w) => w.id)).toEqual(['early-withdrawal']);
  });
});

describe('optimizer rationale (F10)', () => {
  const windows = (plan: Plan, split: [number, number, number]) =>
    yearlyPolicy(plan.personA.retirementAge, zeros(8), split).windows;
  const timing = (plan: Plan, split: [number, number, number]) =>
    explainPolicy(plan, resultFromPolicy(plan, windows(plan, split), 'max-end-balance')).sections.find((s) => s.kind === 'timing')?.items ?? [];

  it('avoid: names the years kept free of pre-tax draws', () => {
    const plan = handPlan({ age: 55, years: 8, ss: 0, spend: 40_000, taxable: 600_000, roth: 0 });
    expect(timing(plan, [1, 0, 0]).some((t) => t.startsWith('No pre-tax withdrawals before 59½ from 55 to 58'))).toBe(true);
  });

  it('allow: names the penalty the optimizer chose to pay', () => {
    const plan: Plan = { ...preTaxOnly(), allowEarlyWithdrawals: true };
    expect(timing(plan, [0, 1, 0]).some((t) => t.startsWith('Early withdrawals from 55 to 58: the optimizer pays about'))).toBe(true);
  });
});
