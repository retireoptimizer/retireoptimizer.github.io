import type { Brackets } from '../types';
import type { StateLawTable } from './types';

/** NY brackets as the engine has modeled them since v1: one threshold list for every filing status,
 *  with pre-2023 rates (5.85%, 6.25%) and 9.65% above $2,155,350. Known wrong (research §2); kept
 *  verbatim so PS.1 changes no result. PS.3 replaces this with the Tax Law §601(a)/(c) schedules. */
const NY_BRACKETS_V1: Brackets = [
  [17_150, 0.04],
  [23_600, 0.045],
  [27_900, 0.0525],
  [161_550, 0.0585],
  [323_200, 0.0625],
  [2_155_350, 0.0685],
  [Infinity, 0.0965],
];

const STD = 'NY Tax Law §614(a)/(f): $8,000 single / $16,050 MFJ, frozen at the TY2017 amounts';
const EXCL = 'NY Tax Law §612(c)(3-a): $20,000 pension and annuity exclusion (not indexed)';

/** New York (D8). Every amount is statutory: the §601-a COLA ended after TY2017; rates follow the
 *  §601 schedule by tax year (PS.3). */
export const NY_LAW: StateLawTable = {
  fieldClass: {
    rate: 'statutory',
    personalExemptionPerPerson: 'statutory',
    over65ExemptionPerPerson: 'statutory',
    retirementExemptionPerPerson: 'statutory',
    stdDeductionSingle: 'statutory',
    stdDeductionMFJ: 'statutory',
    bracketsMFJ: 'statutory',
    bracketsSingle: 'statutory',
  },
  years: {
    2025: {
      values: {
        rate: 0,
        personalExemptionPerPerson: 0,
        over65ExemptionPerPerson: 0,
        retirementExemptionPerPerson: 20_000,
        stdDeductionSingle: 8_000,
        stdDeductionMFJ: 16_050,
        bracketsMFJ: NY_BRACKETS_V1,
        bracketsSingle: NY_BRACKETS_V1,
      },
      source: {
        retirementExemptionPerPerson: EXCL, stdDeductionSingle: STD, stdDeductionMFJ: STD,
        bracketsMFJ: 'Engine v1 table (PS.3 corrects to §601(a))', bracketsSingle: 'Engine v1 table (PS.3 corrects to §601(c))',
      },
    },
  },
};
