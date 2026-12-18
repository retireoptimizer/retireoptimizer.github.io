import { afterAll, describe, it, expect } from 'vitest';
import { acaNetPremium, federalPovertyLevel } from './aca';
import { pinDate, unpinDate } from './__regression__/snapshotUtil';

// Pinned to 2026: the figures below are 2026 law (2027 law-year plan; later years come from law/).
pinDate();
afterAll(unpinDate);

describe('federalPovertyLevel', () => {
  // 2026 coverage uses the 2025 HHS guidelines (26 CFR 1.36B-1(h)): $15,650 + $5,500 per person.
  it.each([[1, 15_650], [2, 21_150], [4, 32_150]])('household of %i → $%i', (n, fpl) => {
    expect(federalPovertyLevel(n)).toBe(fpl);
  });
});

describe('acaNetPremium 400% cliff', () => {
  const premium = 30_000;
  const at = (magi: number) => acaNetPremium({ magi, householdSize: 2, annualBenchmarkPremium: premium, inflationFactor: 1 });

  it('subsidized just under 400% FPL ($84,600 for two)', () => {
    expect(at(84_599)).toBeCloseTo(0.0996 * 84_599, 2);
  });

  it('full premium from 400% FPL up', () => {
    expect(at(84_600)).toBe(premium);
    expect(at(86_000)).toBe(premium); // under the 2026-guideline cliff ($86,560): still unsubsidized
  });
});
