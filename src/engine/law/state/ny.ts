import type { Brackets } from '../types';
import type { StateLawTable } from './types';

/** New York (2027 law-year plan, D8). Every amount is statutory: the §601-a cost-of-living adjustment
 *  ended after TY2017, so thresholds, the standard deduction and the exclusion are fixed dollars, and
 *  the rates follow the schedule enacted in Tax Law §601 by taxable year. Statutory fields are looked
 *  up by the projection row's calendar year (PS.2): a plan starting in 2026 gets the 2027 cut in 2027,
 *  and the 2033 schedule from 2033 on.
 *
 *  Source: https://www.nysenate.gov/legislation/laws/TAX/601 (revision 2025-07-11), read 2026-12-15.
 *  Transcription checked against the statute's printed "$X plus" amounts (each within $1.05, the
 *  statute's whole-dollar rounding): ny.test.ts. */

const INF = Infinity;
const MFJ_TOPS = [17_150, 23_600, 27_900, 161_550, 323_200, 2_155_350, 5_000_000, 25_000_000, INF] as const;
const SINGLE_TOPS = [8_500, 11_700, 13_900, 80_650, 215_400, 1_077_550, 5_000_000, 25_000_000, INF] as const;
const zip = (tops: readonly number[], rates: readonly number[]): Brackets => tops.map((t, i) => [t, rates[i]] as const);

/** Rates of the 9-bracket tables (before 2033): the lowest five fall by year, the top four do not. */
const RATES_2025 = [0.04, 0.045, 0.0525, 0.055, 0.06, 0.0685, 0.0965, 0.103, 0.109];
const RATES_2026 = [0.039, 0.044, 0.0515, 0.054, 0.059, 0.0685, 0.0965, 0.103, 0.109];
const RATES_2027 = [0.038, 0.043, 0.0505, 0.053, 0.058, 0.0685, 0.0965, 0.103, 0.109];
/** From 2033 the brackets above $5M / $25M end; everything over the sixth top is taxed at 8.82%. */
const RATES_2033 = [0.038, 0.043, 0.0505, 0.053, 0.058, 0.0685, 0.0882];

const STD = 'NY Tax Law §614(a)/(f): $8,000 single / $16,050 MFJ, frozen at the TY2017 amounts';
const EXCL = 'NY Tax Law §612(c)(3-a): $20,000 pension and annuity exclusion for a person 59½ or older (not indexed)';
const sec = (mfj: string, single: string) => ({ bracketsMFJ: `NY Tax Law ${mfj}`, bracketsSingle: `NY Tax Law ${single}` });

export const NY_LAW: StateLawTable = {
  fieldClass: {
    rate: 'statutory',
    personalExemptionPerPerson: 'statutory',
    over65ExemptionPerPerson: 'statutory',
    retirementExemptionPerPerson: 'statutory',
    stdDeductionSingle: 'statutory',
    stdDeductionMFJ: 'statutory',
    exemptionAgiCapSingle: 'statutory',
    exemptionAgiCapMFJ: 'statutory',
    bracketsMFJ: 'statutory',
    bracketsSingle: 'statutory',
  },
  years: {
    // Taxable years 2023–2025.
    2025: {
      values: {
        rate: 0,
        personalExemptionPerPerson: 0,
        over65ExemptionPerPerson: 0,
        retirementExemptionPerPerson: 20_000,
        stdDeductionSingle: 8_000,
        stdDeductionMFJ: 16_050,
        exemptionAgiCapSingle: INF,
        exemptionAgiCapMFJ: INF,
        bracketsMFJ: zip(MFJ_TOPS, RATES_2025),
        bracketsSingle: zip(SINGLE_TOPS, RATES_2025),
      },
      source: {
        retirementExemptionPerPerson: EXCL, stdDeductionSingle: STD, stdDeductionMFJ: STD,
        ...sec('§601(a)(1)(vi)', '§601(c)(1)(vi)'),
      },
    },
    2026: {
      values: { bracketsMFJ: zip(MFJ_TOPS, RATES_2026), bracketsSingle: zip(SINGLE_TOPS, RATES_2026) },
      source: sec('§601(a)(1)(vii)', '§601(c)(1)(vii)'),
    },
    // Taxable years 2027–2032 (one table; 2028–2032 inherit it).
    2027: {
      values: { bracketsMFJ: zip(MFJ_TOPS, RATES_2027), bracketsSingle: zip(SINGLE_TOPS, RATES_2027) },
      source: sec('§601(a)(1)(viii)', '§601(c)(1)(viii)'),
    },
    // Taxable years after 2032.
    2033: {
      values: {
        bracketsMFJ: zip([...MFJ_TOPS.slice(0, 6), INF], RATES_2033),
        bracketsSingle: zip([...SINGLE_TOPS.slice(0, 6), INF], RATES_2033),
      },
      source: sec('§601(a)(1)(ix)', '§601(c)(1)(ix)'),
    },
  },
};
