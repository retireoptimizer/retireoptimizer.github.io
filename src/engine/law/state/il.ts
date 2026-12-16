import type { StateLawTable } from './types';

const IDOR_2025 = 'IDOR Informational Bulletin FY 2025-16 (TY2025 exemption $2,850); 35 ILCS 5/204(b)(7), (d-5)';
const IDOR_2026 = 'IDOR Informational Bulletin FY 2026-15 (TY2026 exemption $2,925); 35 ILCS 5/204(b)(7), (d-5)';
const RATE = '35 ILCS 5/201(b)(5.4): 4.95% for individuals';
const AGI_CAP = '35 ILCS 5/204(g): no exemption when AGI exceeds $250,000 ($500,000 joint return). Engine tests federal AGI (IL-1040 line 1; to verify against the form instructions)';
const OVER65 = '35 ILCS 5/204(d): additional $1,000 for a taxpayer or spouse 65 or older (not indexed)';

/** Illinois (D8). Basic exemption indexed by CPI-U, rounded down to $25, through TY2028 (§204(d-5));
 *  the TY2027 figure is due from IDOR in late December 2026 (R.5). Everything else is fixed by statute. */
export const IL_LAW: StateLawTable = {
  fieldClass: {
    rate: 'statutory',
    personalExemptionPerPerson: 'indexed',
    over65ExemptionPerPerson: 'statutory',
    retirementExemptionPerPerson: 'statutory',
    stdDeductionSingle: 'statutory',
    stdDeductionMFJ: 'statutory',
    exemptionAgiCapSingle: 'statutory',
    exemptionAgiCapMFJ: 'statutory',
    bracketsMFJ: 'statutory',
    bracketsSingle: 'statutory',
  },
  // §204(d-5): the indexed exemption is rounded down to the nearest multiple of $25.
  indexRound: { personalExemptionPerPerson: (x) => Math.floor(x / 25) * 25 },
  years: {
    2025: {
      values: {
        rate: 0.0495,
        personalExemptionPerPerson: 2850,
        over65ExemptionPerPerson: 1000,
        retirementExemptionPerPerson: 0,
        stdDeductionSingle: 0,
        stdDeductionMFJ: 0,
        exemptionAgiCapSingle: 250_000,
        exemptionAgiCapMFJ: 500_000,
        bracketsMFJ: null,
        bracketsSingle: null,
      },
      source: { rate: RATE, personalExemptionPerPerson: IDOR_2025, over65ExemptionPerPerson: OVER65,
        exemptionAgiCapSingle: AGI_CAP, exemptionAgiCapMFJ: AGI_CAP },
    },
    2026: {
      values: { personalExemptionPerPerson: 2925 },
      source: { personalExemptionPerPerson: IDOR_2026 },
    },
  },
};
