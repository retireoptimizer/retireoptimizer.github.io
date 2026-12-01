import { describe, expect, it } from 'vitest';
import { samplePlan, type Plan } from '../schemas/plan';
import { expenseSplit, hasLockedExpense, lockedSpendHeadline, nothingToScale, scaleToTotal, unlockedFactor } from './fixedExpenses';
import { applyResultToPlan } from './applyOptimizerResult';
import { spendScale } from './optimizer2/goals/spend';
import type { OptimizeResult } from './optimizer';
import { applyWhatIf } from '../store/useWhatIfStore';
import { runOptimizerCore } from '../store/strategyActions';
import { sampleSaved } from './__testutil__/savedPlans';

/** Locked expense rows (P7.0a): one rule at every site that sets total spending. */

const gifts = { id: 'gifts', description: 'Gifts', whose: 'Household' as const, startAge: 59, end: { mode: 'age' as const, age: 98 },
  survivorPct: 1, annualAmount: 38_000, inflationPct: { mode: 'cpi' as const }, fixedAmount: true };
const locked = (): Plan => { const p = samplePlan(); return { ...p, expenseStreams: [...p.expenseStreams, gifts] }; };
const total = (p: Pick<Plan, 'expenseStreams'>) => p.expenseStreams.reduce((s, e) => s + e.annualAmount, 0);
const amount = (p: Pick<Plan, 'expenseStreams'>, id: string) => p.expenseStreams.find((e) => e.id === id)!.annualAmount;
const msResult = (rec: number) => ({ goal: 'max-sustainable-spending', recommendedAnnualSpend: rec, policy: { windows: [], source: 'optimizer', goal: 'max-sustainable-spending' } }) as unknown as OptimizeResult;
const whatIf = (spendingDollars: number) => ({ active: true, overrides: { spendingDollars } }) as Parameters<typeof applyWhatIf>[1];

describe('fixedExpenses rule', () => {
  const rows = [{ annualAmount: 100 }, { annualAmount: 40, fixedAmount: true }, { annualAmount: 60 }];

  it('splits, scales the unlocked rows only and keeps the total', () => {
    expect(expenseSplit(rows)).toEqual({ locked: 40, unlocked: 160 });
    expect(unlockedFactor(rows, 360)).toBe(2);
    expect(scaleToTotal(rows, 360).map((e) => e.annualAmount)).toEqual([200, 40, 120]);
  });

  it('clamps the unlocked rows at 0 below the locked total', () => {
    expect(scaleToTotal(rows, 10).map((e) => e.annualAmount)).toEqual([0, 40, 0]);
  });

  it('nothing to scale only when every row with spending is locked', () => {
    expect(nothingToScale(rows)).toBe(false);
    expect(nothingToScale([{ annualAmount: 40, fixedAmount: true }, { annualAmount: 0 }])).toBe(true);
    expect(nothingToScale([{ annualAmount: 0 }])).toBe(false);
    expect(hasLockedExpense([{ annualAmount: 1 }])).toBe(false);
  });
});

describe('locked rows at each scaling site', () => {
  it('v2 spendScale (v1 runs the same rule): the locked row keeps its amount', () => {
    const p = spendScale(locked()).scaleTo(250_000);
    expect(amount(p, 'gifts')).toBe(38_000);
    expect(total(p)).toBeCloseTo(250_000, 6);
  });

  it('unlocked plans keep the original arithmetic (bit-identical)', () => {
    const p = samplePlan();
    const base = total(p);
    expect(spendScale(p).scaleTo(123_456.789).expenseStreams.map((e) => e.annualAmount))
      .toEqual(p.expenseStreams.map((e) => e.annualAmount * (123_456.789 / base)));
    expect(applyResultToPlan(p, msResult(123_456.789)).expenseStreams.map((e) => e.annualAmount))
      .toEqual(p.expenseStreams.map((e) => e.annualAmount * 123_456.789 / base));
  });

  it('Max Spending apply: locked row held, total = recommended, multiplier = the unlocked factor', () => {
    const p = applyResultToPlan(locked(), msResult(200_000));
    expect(amount(p, 'gifts')).toBe(38_000);
    expect(total(p)).toBeCloseTo(200_000, 6);
    expect(p.solvedSpendingMultiplier).toBeCloseTo((200_000 - 38_000) / 150_000, 12);
  });

  it('What-If spending slider: locked row held, total = slider', () => {
    const p = applyWhatIf(locked(), whatIf(120_000));
    expect(amount(p, 'gifts')).toBe(38_000);
    expect(total(p)).toBeCloseTo(120_000, 6);
  });

  it('runOptimizer refuses Max Spending when every row is locked', async () => {
    const flat = samplePlan();
    const saved = sampleSaved({ ...flat, expenseStreams: flat.expenseStreams.map((e) => ({ ...e, fixedAmount: true })) });
    const optimize = () => { throw new Error('must not run'); };
    await expect(runOptimizerCore(optimize, { plan: saved, goal: 'max-sustainable-spending' })).rejects.toThrow(/every expense row is locked/);
  });
});

describe('lockedSpendHeadline', () => {
  const rows = [{ annualAmount: 100_000 }, { annualAmount: 38_000, fixedAmount: true }];
  it('splits the total; none without locked rows; says so below the locked total', () => {
    expect(lockedSpendHeadline(rows, 150_000)).toBe('$150K/yr total = $38K locked + $112K adjusted');
    expect(lockedSpendHeadline([{ annualAmount: 1 }], 150_000)).toBeNull();
    expect(lockedSpendHeadline(rows, 0)).toBe('$0/yr total, below the $38K locked (adjusted rows at $0)');
  });
});
