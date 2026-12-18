import type { LawEntry } from './types';

/** 2026 federal values (Rev. Proc. 2025-32; OBBBA-permanent rate structure), moved verbatim from the
 *  former `taxConstants.ts`. The anchor of the engine regression net: goldens and bit-exact are pinned
 *  to 2026, so never delete or edit this entry (2027 law-year plan, D7). */
export const y2026: LawEntry = {
  values: {
    // Federal brackets — (upper bound, rate). Top bracket is open-ended.
    fedBracketsMFJ: [
      [24800,  0.10],
      [100800, 0.12],
      [211400, 0.22],
      [403550, 0.24],
      [512450, 0.32],
      [768700, 0.35],
      [Infinity, 0.37],
    ],
    // Single (surviving spouse after MFJ years)
    fedBracketsSingle: [
      [12400,  0.10],
      [50400,  0.12],
      [105700, 0.22],
      [201775, 0.24],
      [256225, 0.32],
      [640600, 0.35],
      [Infinity, 0.37],
    ],
    stdDeductionMFJ: 32200,
    stdDeductionSingle: 16100,
    seniorAddonMFJ: 1650, // per qualifying spouse 65+
    seniorAddonSingle: 2050,
    // LTCG / qualified-dividend rate brackets (taxable income = ordinary + LTCG stacked).
    ltcgBracketsMFJ: [
      [98900,   0.00],
      [613700,  0.15],
      [Infinity, 0.20],
    ],
    ltcgBracketsSingle: [
      [49450,   0.00],
      [545500,  0.15],
      [Infinity, 0.20],
    ],
    // IRA contribution limits (IRC §219(b)). Both the base limit and — since SECURE 2.0 §108 — the
    // age-50 catch-up are inflation-indexed, so the engine grows both by CPI. Used to cap spousal IRA
    // contributions (§219(c)) for a retired spouse whose partner still works.
    iraContribLimit: 7_500,
    iraCatchup: 1_100,
    /** QCD annual limit per IRA owner: $111,000 (2025: $108,000). IRC §408(d)(8)(A), indexed by SECURE
     *  2.0 §307, so the engine scales it by inflationFactor. Eligibility is age 70½ or older on the
     *  distribution date (§408(d)(8)(B)); the limit is per person, so a couple has two. The one-time
     *  split-interest-entity election also rose, $54,000 → $55,000 (§408(d)(8)(F)); not modeled. */
    qcdLimit: 111_000,
    /** HSA annual contribution limits: $4,400 self-only, $8,750 family. IRC §223(b)(2). Both are
     *  inflation-indexed (2025: $4,300 / $8,550). */
    hsaLimitSelf: 4_400,
    hsaLimitFamily: 8_750,
    // ACA Federal Poverty Level for 2026 coverage (48 contiguous states + DC). The premium tax credit
    // uses the guidelines in effect when open enrollment starts, i.e. the prior year's (26 CFR
    // 1.36B-1(h); healthcare.gov lists these for 2026 coverage): the 2025 HHS guidelines, not 2026's
    // $15,960 / $5,680.
    fplBase: 15650,     // 1-person household
    fplIncrement: 5500, // per additional person
    // ACA applicable percentage bands. Each entry: [fplLow, fplHigh, pctLow, pctHigh] — linearly
    // interpolated within each band. Above 400% FPL: ARP/IRA enhanced subsidies expired Dec 31 2025 —
    // cliff is restored, no APTC.
    acaPctBands: [
      [1.00, 1.33, 0.0210, 0.0210],
      [1.33, 1.50, 0.0314, 0.0419],
      [1.50, 2.00, 0.0419, 0.0660],
      [2.00, 2.50, 0.0660, 0.0844],
      [2.50, 3.00, 0.0844, 0.0996],
      [3.00, 4.00, 0.0996, 0.0996],
    ],
    // IRMAA MAGI thresholds → per-person monthly surcharges for Part B and Part D. Part B and Part D
    // use identical MAGI boundaries; surcharge dollar amounts are CMS-set annually. Thresholds are
    // inflation-indexed at usage time (first 4 tiers CPI-adjusted annually; top tier frozen until 2028
    // per SECURE 2.0, but we project it with CPI as a conservative approximation).
    irmaaTiersMFJ: [
      { magiTop: 218000, partB:   0.00, partD:  0.00 },
      { magiTop: 274000, partB:  81.20, partD: 14.50 },
      { magiTop: 342000, partB: 202.90, partD: 37.50 },
      { magiTop: 410000, partB: 324.60, partD: 60.40 },
      { magiTop: 750000, partB: 446.30, partD: 83.30 },
      { magiTop: Infinity, partB: 487.00, partD: 91.00 },
    ],
    irmaaTiersSingle: [
      { magiTop: 109000, partB:   0.00, partD:  0.00 },
      { magiTop: 137000, partB:  81.20, partD: 14.50 },
      { magiTop: 171000, partB: 202.90, partD: 37.50 },
      { magiTop: 205000, partB: 324.60, partD: 60.40 },
      { magiTop: 500000, partB: 446.30, partD: 83.30 },
      { magiTop: Infinity, partB: 487.00, partD: 91.00 },
    ],
  },
  source: {
    fedBracketsMFJ: 'Rev. Proc. 2025-32',
    fedBracketsSingle: 'Rev. Proc. 2025-32',
    stdDeductionMFJ: 'Rev. Proc. 2025-32',
    stdDeductionSingle: 'Rev. Proc. 2025-32',
    seniorAddonMFJ: 'Rev. Proc. 2025-32',
    seniorAddonSingle: 'Rev. Proc. 2025-32',
    ltcgBracketsMFJ: 'Rev. Proc. 2025-32',
    ltcgBracketsSingle: 'Rev. Proc. 2025-32',
    iraContribLimit: 'IRC §219(b), 2026 limit',
    iraCatchup: 'IRC §219(b), SECURE 2.0 §108, 2026 limit',
    qcdLimit: 'IRS Notice 2025-67 (IRB 2025-49), verified against the notice text',
    hsaLimitSelf: 'Rev. Proc. 2025-19 §2.01(1) (IRB 2025-18), verified against the text',
    hsaLimitFamily: 'Rev. Proc. 2025-19 §2.01(1) (IRB 2025-18), verified against the text',
    fplBase: '2025 HHS poverty guidelines (prior-year rule, 26 CFR 1.36B-1(h))',
    fplIncrement: '2025 HHS poverty guidelines (prior-year rule, 26 CFR 1.36B-1(h))',
    acaPctBands: 'IRS Rev. Proc. 2025-25',
    irmaaTiersMFJ: 'CMS/SSA POMS 2026',
    irmaaTiersSingle: 'CMS/SSA POMS 2026',
  },
};
