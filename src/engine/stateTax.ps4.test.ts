import { afterEach, describe, expect, it } from 'vitest';
import { setAsOfYear } from './asOf';
import { stateTax } from './stateTax';
import { runProjection } from './projection';
import { extractConstants } from './optimizer2/propose/lp/constants';
import { planR_hsaEarlyRetiree } from './__golden/plans';

/** PS.4 (2027 law-year plan, D8): eligibility. NY's exclusion counts only persons 59½+; IL allows no
 *  exemption above the §204(g) AGI cap. Expected values by hand. */
afterEach(() => setAsOfYear(undefined));

describe('NY exclusion: persons 59½ or older only', () => {
  // MFJ, 2026 rates (§601(a)(1)(vii)), $0 other income, $60,000 retirement income.
  const ny = (n59: number | undefined) => stateTax('NY', 0, 60_000, 2, 1, 0, undefined, 0, 0, 2026, { numPast59Half: n59 });
  const brk = (taxable: number) =>
    Math.min(taxable, 17_150) * 0.039 + Math.max(0, Math.min(taxable, 23_600) - 17_150) * 0.044
    + Math.max(0, Math.min(taxable, 27_900) - 23_600) * 0.0515 + Math.max(0, taxable - 27_900) * 0.054;

  it('nobody 59½: no exclusion', () => {
    setAsOfYear(2026);
    expect(ny(0)).toBeCloseTo(brk(60_000 - 16_050), 6);
  });
  it('one of two: $20,000', () => {
    setAsOfYear(2026);
    expect(ny(1)).toBeCloseTo(brk(40_000 - 16_050), 6);
  });
  it('both, and the default (count omitted) = every person', () => {
    setAsOfYear(2026);
    expect(ny(2)).toBeCloseTo(brk(20_000 - 16_050), 6);
    expect(ny(undefined)).toBe(ny(2));
  });
});

describe('IL §204(g): no exemption above the AGI cap', () => {
  // 2 persons, both 65+: exemptions 2×2,925 + 2×1,000 = 7,850.
  const il = (agi: number | undefined, n = 2) =>
    stateTax('IL', 100_000, 0, n, 1, n, undefined, 0, 0, 2026, { federalAgi: agi });

  it('MFJ: at $500,000 the exemptions stand; one dollar over, none (65+ included)', () => {
    setAsOfYear(2026);
    expect(il(500_000)).toBeCloseTo((100_000 - 7_850) * 0.0495, 6);
    expect(il(500_001)).toBeCloseTo(100_000 * 0.0495, 6);
    expect(il(undefined)).toBe(il(500_000));
  });
  it('single: the cap is $250,000', () => {
    setAsOfYear(2026);
    expect(il(250_000, 1)).toBeCloseTo((100_000 - 3_925) * 0.0495, 6);
    expect(il(250_001, 1)).toBeCloseTo(100_000 * 0.0495, 6);
  });
  it('the cap is statutory: unscaled in a late row', () => {
    setAsOfYear(2026);
    const late = (agi: number) => stateTax('IL', 100_000, 0, 2, 2, 0, undefined, 0, 0, 2045, { federalAgi: agi });
    expect(late(500_001)).toBeCloseTo(100_000 * 0.0495, 6);
    expect(late(500_000)).toBeCloseTo((100_000 - 2 * 2_925 * 2) * 0.0495, 6);
  });
  it('NY has no cap', () => {
    setAsOfYear(2026);
    const a = stateTax('NY', 100_000, 0, 2, 1, 0, undefined, 0, 0, 2026, { federalAgi: 5_000_000 });
    expect(a).toBe(stateTax('NY', 100_000, 0, 2, 1, 0, undefined, 0, 0, 2026));
  });
});

describe('LP constants count persons 59½+ the way the projection does', () => {
  it('plan R (A born 1971-03, B 1973-03): 0 until A is 59 (2030), 1, then 2 from B at 59 (2032)', () => {
    setAsOfYear(2026);
    const plan = { ...planR_hsaEarlyRetiree(), state: 'NY' };
    const c = extractConstants(plan, runProjection(plan));
    const at = (y: number) => c.years.find((r) => r.calYear === y)!.n59h;
    expect([2026, 2029, 2030, 2031, 2032].map(at)).toEqual([0, 0, 1, 1, 2]);
  });
});
