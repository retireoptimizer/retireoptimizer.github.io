import { describe, expect, it } from 'vitest';
import { stateLawFor } from './index';
import type { Brackets } from '../types';

/** PS.3: the NY table against Tax Law §601 as printed (nysenate.gov, revision 2025-07-11). Each statute
 *  line reads "$X plus r% of excess over $T": the cumulative tax at every bracket top must match the
 *  printed X within the statute's whole-dollar rounding. */
const PRINTED: Record<string, Record<number, number[]>> = {
  bracketsMFJ: {
    2025: [686, 976, 1202, 8553, 18252, 143754, 418263, 2478263],
    2026: [669, 953, 1174, 8391, 17928, 143430, 417939, 2477939],
    2027: [652, 929, 1146, 8229, 17605, 143107, 417616, 2477616],
    2033: [652, 929, 1146, 8229, 17605, 143107],
  },
  bracketsSingle: {
    2025: [340, 484, 600, 4271, 12356, 71413, 449929, 2509929],
    2026: [332, 473, 586, 4191, 12141, 71198, 449714, 2509714],
    2027: [323, 461, 572, 4110, 11926, 70983, 449499, 2509499],
    2033: [323, 461, 572, 4110, 11926, 70983],
  },
};

const cumulative = (b: Brackets) => {
  let cum = 0, prev = 0;
  return b.slice(0, -1).map(([top, rate]) => { cum += (top - prev) * rate; prev = top; return cum; });
};

describe('NY §601 schedule (PS.3)', () => {
  for (const field of ['bracketsMFJ', 'bracketsSingle'] as const) {
    for (const [year, printed] of Object.entries(PRINTED[field])) {
      it(`${field} ${year}: cumulative tax matches the statute's printed amounts`, () => {
        const got = cumulative(stateLawFor('NY', Number(year))[field]!);
        expect(got).toHaveLength(printed.length);
        got.forEach((c, i) => expect(Math.abs(c - printed[i]), `bracket ${i + 1}`).toBeLessThan(1.5));
      });
    }
  }

  it('2028–2032 use the 2027 table; 2033 and later the 7-bracket table with 8.82% on top', () => {
    for (let y = 2028; y <= 2032; y++) expect(stateLawFor('NY', y).bracketsMFJ).toEqual(stateLawFor('NY', 2027).bracketsMFJ);
    for (const y of [2033, 2050, 2100]) {
      const b = stateLawFor('NY', y).bracketsMFJ!;
      expect(b).toHaveLength(7);
      expect(b[6]).toEqual([Infinity, 0.0882]);
    }
  });

  it('single and MFJ thresholds differ; the std deduction and exclusion never change', () => {
    expect(stateLawFor('NY', 2026).bracketsSingle![0][0]).toBe(8_500);
    expect(stateLawFor('NY', 2026).bracketsMFJ![0][0]).toBe(17_150);
    for (const y of [2026, 2027, 2033, 2100]) {
      expect(stateLawFor('NY', y)).toMatchObject({ stdDeductionSingle: 8_000, stdDeductionMFJ: 16_050, retirementExemptionPerPerson: 20_000 });
    }
  });
});
