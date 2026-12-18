import { afterEach, describe, expect, it } from 'vitest';
import { setAsOfYear } from './asOf';
import { stateTax } from './stateTax';
import { stateLawFor, stateRowAmounts } from './law/state';

/** PS.2 (2027 law-year plan, D8): indexed amounts follow the session's law year × inflationFactor;
 *  statutory amounts follow the row's calendar year and are never scaled. Expected values by hand. */
afterEach(() => setAsOfYear(undefined));

describe('IL: basic exemption indexed, $1,000 65+ exemption statutory', () => {
  it('2026 session, start row: 4.95% × (100,000 − 2×2,925 − 2×1,000)', () => {
    setAsOfYear(2026);
    expect(stateTax('IL', 100_000, 0, 2, 1, 2, undefined, 0, 0, 2026)).toBeCloseTo(92_150 * 0.0495, 6);
  });

  it('later row: the basic exemption scales with inflation, the $1,000 does not', () => {
    setAsOfYear(2026);
    // 2,925 × 2 × 1.5 = 8,775; 1,000 × 2 unscaled.
    expect(stateTax('IL', 100_000, 0, 2, 1.5, 2, undefined, 0, 0, 2040)).toBeCloseTo((100_000 - 8_775 - 2_000) * 0.0495, 6);
  });

  it('2027 session: the unpublished exemption is 2,925 × 1.025 rounded down to $25, marked estimated', () => {
    const l = stateLawFor('IL', 2027);
    expect(l.personalExemptionPerPerson).toBe(2_975);
    expect(l.estimated.has('personalExemptionPerPerson')).toBe(true);
    expect(l.source.personalExemptionPerPerson).toBeUndefined();
    expect(l.over65ExemptionPerPerson).toBe(1_000);
    expect(stateLawFor('IL', 2026).estimated.size).toBe(0);
    expect(stateLawFor('IL', 2030).personalExemptionPerPerson % 25).toBe(0);
  });

  it('retirement income stays exempt', () => {
    setAsOfYear(2026);
    expect(stateTax('IL', 0, 500_000, 2, 1, 2, undefined, 0, 0, 2026)).toBe(0);
  });
});

describe('NY: every amount statutory', () => {
  it('MFJ, high inflation factor: exclusion, std deduction and thresholds unscaled', () => {
    setAsOfYear(2026);
    // excl 2×20,000 → 10,000 taxable retirement; gross 110,000 − 16,050 = 93,950; 2040 = §601(a)(1)(ix).
    const want = 17_150 * 0.038 + 6_450 * 0.043 + 4_300 * 0.0505 + (93_950 - 27_900) * 0.053;
    expect(stateTax('NY', 100_000, 50_000, 2, 2, 0, undefined, 0, 0, 2040)).toBeCloseTo(want, 6);
  });

  it('the inflation factor does not change NY tax for a given calendar year', () => {
    setAsOfYear(2026);
    const at = (IF: number) => stateTax('NY', 80_000, 60_000, 1, IF, 1, undefined, 0, 0, 2035);
    expect(at(1)).toBe(at(1.7));
    expect(at(1)).toBe(at(3));
  });

  it('stateRowAmounts gives the LP the same unscaled amounts', () => {
    setAsOfYear(2026);
    const a = stateRowAmounts('NY', 2040, 2.5);
    expect(a.stdDeductionMFJ).toBe(16_050);
    expect(a.retirementExemptionPerPerson).toBe(20_000);
    expect(a.bracketsMFJ![0][0]).toBe(17_150);
  });
});

describe('no amounts', () => {
  it('TX/FL/WA/NONE are zero; CUSTOM applies its rate to everything', () => {
    for (const s of ['TX', 'FL', 'WA', 'NONE']) expect(stateTax(s, 100_000, 50_000, 2, 1.3, 2, undefined, 20_000, 0, 2030)).toBe(0);
    expect(stateTax('CUSTOM', 100_000, 50_000, 2, 1.3, 2, 0.05, 20_000, 0, 2030)).toBeCloseTo(170_000 * 0.05, 6);
  });
});
