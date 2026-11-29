import { describe, expect, it } from 'vitest';
import type { OptimizeResult } from './optimizer';
import type { ProjectionRow } from './projection';
import { compareSchedules, headline, headlineDelta } from './engineCompare';

const row = (year: number, p: Partial<ProjectionRow>): ProjectionRow => ({
  year, ageA: 59 + year, inflationFactor: 1, wdTrd: 0, wdRth: 0, wdTax: 0, rothConv: 0, marginalRate: 0.12, stateMarginalRate: 0.05, ...p,
}) as ProjectionRow;

const result = (r: Partial<OptimizeResult>, rows: ProjectionRow[] = []): OptimizeResult =>
  ({ metric: 1_000_000, projection: { rows }, ...r }) as OptimizeResult;

describe('headline', () => {
  it('per goal', () => {
    const r = result({ metric: 900_000, recommendedAnnualSpend: 80_000, solvedRetirementAge: 58 });
    expect(headline('max-end-balance', r)).toEqual({ value: 900_000, unit: 'usd', endBalance: 900_000 });
    expect(headline('max-sustainable-spending', r)).toEqual({ value: 80_000, unit: 'usd', endBalance: 900_000 });
    expect(headline('min-retirement-age', r)).toEqual({ value: 58, unit: 'age', endBalance: 900_000 });
  });
});

describe('headlineDelta', () => {
  it('Max End: v2 − v1, equal within $1', () => {
    expect(headlineDelta('max-end-balance', result({ metric: 100 }), result({ metric: 600 }))).toEqual({ value: 500, endBalance: 500, verdict: 'better' });
    expect(headlineDelta('max-end-balance', result({ metric: 600 }), result({ metric: 100 })).verdict).toBe('worse');
    expect(headlineDelta('max-end-balance', result({ metric: 100 }), result({ metric: 100.5 })).verdict).toBe('equal');
  });

  it('Max Spending: spend first, then end balance', () => {
    const d = headlineDelta('max-sustainable-spending',
      result({ recommendedAnnualSpend: 80_000, metric: 50_000 }), result({ recommendedAnnualSpend: 80_000, metric: 40_000 }));
    expect(d).toEqual({ value: 0, endBalance: -10_000, verdict: 'worse' });
  });

  it('Earliest Retire: earlier is better, whatever the end balance', () => {
    const d = headlineDelta('min-retirement-age',
      result({ solvedRetirementAge: 60, metric: 900_000 }), result({ solvedRetirementAge: 59, metric: 500_000 }));
    expect(d.value).toBe(-1);
    expect(d.verdict).toBe('better');
  });
});

describe('compareSchedules', () => {
  it('pairs years and converts to today\'s $', () => {
    const v1 = result({}, [row(1, { wdTrd: 20_000, inflationFactor: 1 }), row(2, { rothConv: 11_000, inflationFactor: 1.1 })]);
    const v2 = result({}, [row(1, { wdTax: 30_000 }), row(2, { wdRth: 22_000, inflationFactor: 1.1, marginalRate: 0.22 }), row(3, { wdTrd: 5_000 })]);
    const s = compareSchedules(v1, v2);
    expect(s.map((y) => y.year)).toEqual([1, 2, 3]);
    expect(s[0].v1?.pretax).toBe(20_000);
    expect(s[0].v2?.taxable).toBe(30_000);
    expect(s[1].v1?.conversion).toBeCloseTo(10_000, 6);
    expect(s[1].v2).toMatchObject({ fedMarginal: 0.22, stateMarginal: 0.05 });
    expect(s[1].v2?.roth).toBeCloseTo(20_000, 6);
    expect(s[2].v1).toBeUndefined();
  });
});
