import { afterAll, beforeAll, describe, it, expect } from 'vitest';
import { stateTax } from './stateTax';
import { setAsOfYear } from './asOf';

// Hand-computed with the 2026 IL exemption ($2,925): a 2026 session, whatever the clock (D8).
beforeAll(() => setAsOfYear(2026));
afterAll(() => setAsOfYear(undefined));

describe('stateTax (IL)', () => {
  it('IL single filer, $50k wages: applies $2,925 personal exemption', () => {
    // (50000 - 2925) * 0.0495 = 47075 * 0.0495 ≈ $2,330
    expect(stateTax('IL', 50000, 0, 1, 1, 0)).toBeCloseTo(2330, 0);
  });
  it('IL couple both 65+, $50k wages: $2,925×2 + $1,000×2 exemption', () => {
    // (50000 - 5850 - 2000) * 0.0495 = 42150 * 0.0495 ≈ $2,086
    expect(stateTax('IL', 50000, 0, 2, 1, 2)).toBeCloseTo(2086, 0);
  });
  it('IL: income below exemption → $0', () => {
    expect(stateTax('IL', 2000, 0, 1, 1, 0)).toBe(0);
  });
  it('IL: $0 taxable income → $0', () => {
    expect(stateTax('IL', 0)).toBe(0);
  });
  it('IL: retirement distributions are exempt — only non-exempt income taxed after exemption', () => {
    // $50k wages, $100k retirement WD: WD ignored for IL; (50000 - 2925) * 0.0495
    expect(stateTax('IL', 50000, 100000, 1, 1, 0)).toBeCloseTo(2330, 0);
  });
  it('TX/FL/WA — no state income tax', () => {
    expect(stateTax('TX', 100000)).toBe(0);
    expect(stateTax('FL', 100000)).toBe(0);
    expect(stateTax('WA', 100000)).toBe(0);
  });
  it('CA: taxes wages AND retirement distributions, no personal exemption (~8% effective)', () => {
    // $50K wages + $50K retirement WD → 8% of $100K = $8,000
    expect(stateTax('CA', 50000, 50000)).toBeCloseTo(8000, 0);
  });
});

describe('stateTax (NY)', () => {
  // Tax Law §601, 2026 tables (a)(1)(vii) MFJ / (c)(1)(vii) single unless a calendar year is given.
  it('NY single, $62K wages only: std ded $8K, taxable $54K, single brackets', () => {
    // 8500×3.9% + 3200×4.4% + 2200×5.15% + 40100×5.4% = 331.5 + 140.8 + 113.3 + 2165.4 = 2751.0
    expect(stateTax('NY', 62000, 0, 1, 1, 0)).toBeCloseTo(2751.0, 6);
  });

  it('NY MFJ, $80K IRA WD only: $40K exclusion leaves $40K, std ded $16,050 → $23,950 taxable', () => {
    // 17150×3.9% + 6450×4.4% + 350×5.15% = 668.85 + 283.8 + 18.025 = 970.675
    expect(stateTax('NY', 0, 80000, 2, 1, 0)).toBeCloseTo(970.675, 6);
  });

  it('NY single, $50K wages + $40K IRA: ret exclusion $20K, gross $70K, std ded $8K → $62K taxable', () => {
    // 331.5 + 140.8 + 113.3 + 48100×5.4% (2597.4) = 3183.0
    expect(stateTax('NY', 50000, 40000, 1, 1, 0)).toBeCloseTo(3183.0, 6);
  });

  it('NY MFJ in 2027 (§601(a)(1)(viii)): $200K taxable', () => {
    // 17150×3.8% + 6450×4.3% + 4300×5.05% + 133650×5.3% + 38450×5.8%
    // = 651.7 + 277.35 + 217.15 + 7083.45 + 2230.1 = 10459.75 (statute: $8,229 + 2,230.10)
    expect(stateTax('NY', 216050, 0, 2, 1, 0, undefined, 0, 0, 2027)).toBeCloseTo(10459.75, 6);
  });

  it('NY single in 2033 (§601(c)(1)(ix)): $2M taxable, 8.82% above $1,077,550', () => {
    // 323 + 137.6 + 111.1 + 3537.75 + 7815.5 + 862150×6.85% (59057.275) + 922450×8.82% (81360.09)
    // = 152342.315 (statute: $70,983 + 81,360.09)
    expect(stateTax('NY', 2008000, 0, 1, 1, 0, undefined, 0, 0, 2033)).toBeCloseTo(152342.315, 6);
  });

  it('NY MFJ before 2033: 10.3% from $5M to $25M; gone from 2033', () => {
    const at = (y: number) => stateTax('NY', 6016050, 0, 2, 1, 0, undefined, 0, 0, y);
    // 2027: 417,616.35 (exact cumulative at $5M) + 1,000,000×10.3% = 520,616.35
    // 2033: 143,107.625 (exact at $2,155,350) + 3,844,650×8.82% (339,098.13) = 482,205.755
    expect(at(2027)).toBeCloseTo(520616.35, 6);
    expect(at(2033)).toBeCloseTo(482205.755, 6);
  });

  it('NY MFJ: IRA WD below $40K exclusion → $0 retirement tax; below std ded → $0 total', () => {
    // $15K IRA: exclusion covers all → $0 retirement taxable; no wages → $0
    expect(stateTax('NY', 0, 15000, 2, 1, 0)).toBe(0);
  });

  it('NY: SS is exempt regardless of numPersons', () => {
    // SS income should not be added to state taxable for NY
    expect(stateTax('NY', 0, 0, 1, 1, 0, undefined, 50000)).toBe(0);
  });

  it('NY MFJ vs single: same wages but MFJ gets larger std ded → less tax', () => {
    const single = stateTax('NY', 80000, 0, 1, 1, 0);
    const mfj = stateTax('NY', 80000, 0, 2, 1, 0);
    // MFJ std ded $16,050 vs single $8,000 → MFJ taxable $63,950 vs single $72,000
    expect(mfj).toBeLessThan(single);
  });

  it('NY: inflationFactor scales nothing (thresholds and deductions are statutory, D8)', () => {
    expect(stateTax('NY', 50000, 0, 1, 2, 0, undefined, 0, 0, 2040)).toBe(stateTax('NY', 50000, 0, 1, 1, 0, undefined, 0, 0, 2040));
  });
});
