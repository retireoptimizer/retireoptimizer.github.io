import type { StateLawTable } from './types';

/** California: an approximate average effective rate, not statute (full brackets are a later
 *  refinement). Retirement distributions taxed, SS exempt (rules in `STATE_PROFILES`). */
export const CA_LAW: StateLawTable = {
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
    2025: {
      values: {
        rate: 0.08,
        personalExemptionPerPerson: 0,
        over65ExemptionPerPerson: 0,
        retirementExemptionPerPerson: 0,
        stdDeductionSingle: 0,
        stdDeductionMFJ: 0,
        exemptionAgiCapSingle: Infinity,
        exemptionAgiCapMFJ: Infinity,
        bracketsMFJ: null,
        bracketsSingle: null,
      },
      source: { rate: 'Approximation: average effective rate at middle-high incomes (not a statutory rate)' },
    },
  },
};
