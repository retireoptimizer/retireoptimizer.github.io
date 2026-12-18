import type { LawEntry } from './types';

/** 2027 federal values. Only values verified against primary text go here, each with its citation
 *  (research track R, filled in P5.1 of the 2027 law-year plan; checked 2026-12-15 from the IRS/CMS/
 *  HHS documents themselves). Never invent a value: a field left out is filled by the fallback (2026
 *  indexed by FALLBACK_CPI with its statutory rounding) and marked estimated. */
export const y2027: LawEntry = {
  values: {
    // Rev. Proc. 2026-35 §3.01 Tables 1 and 3. Bracket count and rates unchanged from 2026.
    fedBracketsMFJ: [
      [25600,  0.10],
      [104050, 0.12],
      [218250, 0.22],
      [416650, 0.24],
      [529100, 0.32],
      [793650, 0.35],
      [Infinity, 0.37],
    ],
    fedBracketsSingle: [
      [12800,  0.10],
      [52025,  0.12],
      [109125, 0.22],
      [208325, 0.24],
      [264550, 0.32],
      [661375, 0.35],
      [Infinity, 0.37],
    ],
    stdDeductionMFJ: 33200,
    stdDeductionSingle: 16600,
    seniorAddonMFJ: 1700, // per qualifying spouse 65+
    seniorAddonSingle: 2100,
    // Rev. Proc. 2026-35 §3.03 (single = "All Other Individuals").
    ltcgBracketsMFJ: [
      [102100,  0.00],
      [633600,  0.15],
      [Infinity, 0.20],
    ],
    ltcgBracketsSingle: [
      [51050,   0.00],
      [563200,  0.15],
      [Infinity, 0.20],
    ],
    // Notice 2026-66: IRA limits unchanged; QCD $114,000 (split-interest election $57,000, not modeled).
    iraContribLimit: 7_500,
    iraCatchup: 1_100,
    qcdLimit: 114_000,
    hsaLimitSelf: 4_500,
    hsaLimitFamily: 9_000,
    // FPL for 2027 coverage = the 2026 HHS guidelines (prior-year rule).
    fplBase: 15960,
    fplIncrement: 5680,
    acaPctBands: [
      [1.00, 1.33, 0.0215, 0.0215],
      [1.33, 1.50, 0.0323, 0.0430],
      [1.50, 2.00, 0.0430, 0.0678],
      [2.00, 2.50, 0.0678, 0.0866],
      [2.50, 3.00, 0.0866, 0.1022],
      [3.00, 4.00, 0.1022, 0.1022],
    ],
    // CMS 2027 Part B/D IRMAA adjustments (per person per month), not total premiums.
    irmaaTiersMFJ: [
      { magiTop: 224000, partB:   0.00, partD:  0.00 },
      { magiTop: 282000, partB:  83.70, partD: 15.40 },
      { magiTop: 354000, partB: 209.40, partD: 39.70 },
      { magiTop: 424000, partB: 335.00, partD: 64.00 },
      { magiTop: 750000, partB: 460.60, partD: 88.30 },
      { magiTop: Infinity, partB: 502.40, partD: 96.40 },
    ],
    irmaaTiersSingle: [
      { magiTop: 112000, partB:   0.00, partD:  0.00 },
      { magiTop: 141000, partB:  83.70, partD: 15.40 },
      { magiTop: 177000, partB: 209.40, partD: 39.70 },
      { magiTop: 212000, partB: 335.00, partD: 64.00 },
      { magiTop: 500000, partB: 460.60, partD: 88.30 },
      { magiTop: Infinity, partB: 502.40, partD: 96.40 },
    ],
  },
  source: {
    fedBracketsMFJ: 'Rev. Proc. 2026-35 §3.01 Table 1',
    fedBracketsSingle: 'Rev. Proc. 2026-35 §3.01 Table 3',
    stdDeductionMFJ: 'Rev. Proc. 2026-35 §3.15(1)',
    stdDeductionSingle: 'Rev. Proc. 2026-35 §3.15(1)',
    seniorAddonMFJ: 'Rev. Proc. 2026-35 §3.15(3)',
    seniorAddonSingle: 'Rev. Proc. 2026-35 §3.15(3)',
    ltcgBracketsMFJ: 'Rev. Proc. 2026-35 §3.03',
    ltcgBracketsSingle: 'Rev. Proc. 2026-35 §3.03',
    iraContribLimit: 'IRS Notice 2026-66 (IR-2026-136), §219(b)(5)(A)',
    iraCatchup: 'IRS Notice 2026-66 (IR-2026-136), §219(b)(5)(B)(ii)',
    qcdLimit: 'IRS Notice 2026-66 (IR-2026-136), §408(d)(8)(A)',
    hsaLimitSelf: 'Rev. Proc. 2026-24 §3.01(1)',
    hsaLimitFamily: 'Rev. Proc. 2026-24 §3.01(1)',
    fplBase: '2026 HHS poverty guidelines, 91 FR (FR Doc 2026-00755) (prior-year rule, 26 CFR 1.36B-1(h))',
    fplIncrement: '2026 HHS poverty guidelines, 91 FR (FR Doc 2026-00755) (prior-year rule, 26 CFR 1.36B-1(h))',
    acaPctBands: 'Rev. Proc. 2026-26 §3.01',
    irmaaTiersMFJ: 'CMS fact sheet, 2027 Medicare Parts A & B Premiums and Deductibles (2026-11-17)',
    irmaaTiersSingle: 'CMS fact sheet, 2027 Medicare Parts A & B Premiums and Deductibles (2026-11-17)',
  },
};
