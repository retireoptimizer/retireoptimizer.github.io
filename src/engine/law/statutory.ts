// Fixed federal values: set by statute, not indexed each year (2027 law-year plan, D3), moved verbatim
// from the former taxConstants.ts. Calendar-gated items keep their first/last-year fields. The
// year-indexed values are per law year in y2026.ts / y2027.ts, read through law().

// Temporary senior bonus deduction (OBBBA, tax years 2025–2028). Thresholds are fixed by law.
export const SENIOR_BONUS_PER_PERSON = 6_000;
export const SENIOR_BONUS_FIRST_YEAR = 2025;
export const SENIOR_BONUS_LAST_YEAR = 2028;
export const SENIOR_BONUS_PHASEOUT_START_SINGLE = 75_000;
export const SENIOR_BONUS_PHASEOUT_START_MFJ = 150_000;
export const SENIOR_BONUS_PHASEOUT_RATE = 0.06;

// LTCG simplified — flat 15% (legacy; replaced by stacked brackets in yearFederalTax).
export const LTCG_RATE = 0.15;

// Taxable basis assumption for taxable-account withdrawals (50% basis / 50% gain).
// Retained for reference; no longer used in projection.ts (superseded by per-plan taxableBasis tracking).
export const TAXABLE_BASIS_PCT = 0.5;

// Age for the IRA catch-up (IRC §219(b)(5)(B)); the indexed limits are iraContribLimit / iraCatchup.
export const IRA_CATCHUP_AGE = 50;

// NIIT (IRC §1411) — 3.8% on lesser of NII or MAGI above threshold.
// Thresholds are NOT inflation-indexed (frozen since 2013, like SS provisional thresholds).
export const NIIT_RATE = 0.038;
export const NIIT_THRESHOLD_MFJ = 250_000;
export const NIIT_THRESHOLD_SINGLE = 200_000;

// SS taxability — 85% flat (legacy constant; used only for withdrawal-sizing in applyWithdrawalOrder).
// Actual taxable fraction is computed per-year via taxableSocialSecurity() in tax.ts.
export const SS_TAXABLE_PCT = 0.85;

// SS provisional income thresholds (IRC §86) — NOT inflation-indexed (frozen since 1983).
export const SS_PROVISIONAL_BASE_MFJ = 32000;
export const SS_PROVISIONAL_UPPER_MFJ = 44000;
export const SS_PROVISIONAL_BASE_SINGLE = 25000;
export const SS_PROVISIONAL_UPPER_SINGLE = 34000;

// IRS Uniform Lifetime Table (subset used by prototype).
export const RMD_DIVISORS: Readonly<Record<number, number>> = {
  73: 26.5, 74: 25.5,
  75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1,
  80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0,
  86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9,
  90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5,
  95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8,
  100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9,
  105: 4.6,
};

// Illinois flat income-tax rate (4.95%). Retirement income (401k/IRA/Roth/SS/pension) is exempt.
export const IL_TAX_RATE = 0.0495;

// SSA actuarial table — benefit as multiple of PIA at each claim age, for FRA = 67.
// For early claim: 5/9% per month for first 36 months early, 5/12% beyond.
// For delayed claim: 8% per year credit, prorated monthly.
// We supply integer-age factors used by the prototype.
export const SS_FACTORS_FRA67: Readonly<Record<number, number>> = {
  62: 0.70, 63: 0.75, 64: 0.80, 65: 0.866, 66: 0.933,
  67: 1.00, 68: 1.08, 69: 1.16, 70: 1.24,
};

/**
 * SECURE Act 10-year rule: an inherited IRA/Roth must be empty by Dec 31 of the 10th year after
 * the year of death. ev.age is the beneficiary's age in the year of death (year 0), so the open
 * window is years 0..10 (11 calendar years) and year 10 is the deadline year.
 */
export const INHERITED_DEADLINE_YEARS = 10;

/**
 * IRS Single Life Table (26 CFR 1.401(a)(9)-9(b), effective 2022). Index = age; last entry is 120+.
 * Used for annual RMDs from an inherited IRA when the original owner had reached their RMD start age.
 */
export const SINGLE_LIFE_TABLE: readonly number[] = [
  84.6, 83.7, 82.8, 81.8, 80.8, 79.8, 78.8, 77.9, 76.9, 75.9, // 0-9
  74.9, 73.9, 72.9, 71.9, 70.9, 69.9, 69.0, 68.0, 67.0, 66.0, // 10-19
  65.0, 64.1, 63.1, 62.1, 61.1, 60.2, 59.2, 58.2, 57.3, 56.3, // 20-29
  55.3, 54.4, 53.4, 52.5, 51.5, 50.5, 49.6, 48.6, 47.7, 46.7, // 30-39
  45.7, 44.8, 43.8, 42.9, 41.9, 41.0, 40.0, 39.0, 38.1, 37.1, // 40-49
  36.2, 35.3, 34.3, 33.4, 32.5, 31.6, 30.6, 29.8, 28.9, 28.0, // 50-59
  27.1, 26.2, 25.4, 24.5, 23.7, 22.9, 22.0, 21.2, 20.4, 19.6, // 60-69
  18.8, 18.0, 17.2, 16.4, 15.6, 14.8, 14.1, 13.3, 12.6, 11.9, // 70-79
  11.2, 10.5, 9.9, 9.3, 8.7, 8.1, 7.6, 7.1, 6.6, 6.1, // 80-89
  5.7, 5.3, 4.9, 4.6, 4.3, 4.0, 3.7, 3.4, 3.2, 3.0, // 90-99
  2.8, 2.6, 2.5, 2.3, 2.2, 2.1, 2.1, 2.1, 2.0, 2.0, // 100-109
  2.0, 2.0, 2.0, 1.9, 1.9, 1.8, 1.8, 1.6, 1.4, 1.1, // 110-119
  1.0, // 120-120
];

// ---------------------------------------------------------------------------------------------
// HSA / OBBBA / TIPS statutory notes (verified 2026-10-17; see hsa-tips-qcd-plan.md P0-2).
// The indexed QCD and HSA limits are in y2026.ts.
// ---------------------------------------------------------------------------------------------

/**
 * HSA catch-up for an eligible individual age 55+ by year end: $1,000. IRC §223(b)(3).
 * Set by statute, NOT indexed, and not listed in Rev. Proc. 2025-19 (which lists only the two
 * indexed limits, `hsaLimitSelf` / `hsaLimitFamily`). Unlike the IRA catch-up, it must not be scaled by inflation.
 */
export const HSA_CATCHUP = 1_000;
export const HSA_CATCHUP_AGE = 55;

/**
 * Additional tax on HSA distributions not used for qualified medical expenses: 20%. IRC §223(f)(4)(A).
 * The penalty doesn't apply once the owner is 65+, disabled or deceased (§223(f)(4)); the amount is then
 * ordinary income only. (Statutory rate; not re-fetched from IRS text in P0-2.)
 */
export const HSA_NONQUAL_PENALTY = 0.20;

/**
 * OBBBA charitable deduction for non-itemizers: IRC §170(p), added by Pub. L. 119-21 (OBBBA §70424, section number from a secondary source).
 * $1,000 single / $2,000 joint, taxable years beginning after Dec 31, 2025. Cash gifts to public
 * charities only (no donor-advised funds or supporting organizations); not subject to the 0.5%-of-AGI
 * floor; permanent. NOT indexed: the amounts are fixed in the statute and §170(p) does not appear in
 * the 2026 adjustment list in Rev. Proc. 2025-32. The engine must not scale them by inflationFactor.
 * Verification: dollar amounts, start year and no-indexing rest on secondary summaries plus the
 * absence of §170(p) from Rev. Proc. 2025-32 (checked against its text); the §170(p) statute text
 * itself could not be retrieved in P0-2.
 */
export const OBBBA_NONITEMIZER_CHARITY = { single: 1_000, mfj: 2_000 } as const;
export const OBBBA_NONITEMIZER_CHARITY_FIRST_YEAR = 2026;

/**
 * Bronze and catastrophic Exchange plans count as HDHPs for HSA eligibility for months beginning
 * after Dec 31, 2025 (OBBBA §71307, IRC §223(c)(2)(H)). IRS Notice 2026-5 (Dec 9, 2025) Q&A-4:
 * the plan must be available as individual coverage through an Exchange (off-Exchange purchase of
 * the same plan also qualifies; SHOP plans do not). Verified against the notice text. Eligibility
 * is a user-declared plan fact in the engine, so this is documentation only, with no numeric constant.
 * The 2026 HDHP definition otherwise stays at $1,700 / $3,400 minimum deductible and
 * $8,500 / $17,000 out-of-pocket maximum (Rev. Proc. 2025-19 §2.01(2)).
 */

/**
 * TIPS tax treatment (for T-2 / T-3, `tipsLadder.ts`). Treas. Reg. §1.1275-7 (inflation-indexed debt
 * instruments, coupon bond method) and IRS Pub. 550:
 *  - Coupons are taxed as interest when paid, on indexed (adjusted) principal.
 *  - The annual increase in adjusted principal is original issue discount (Form 1099-OID), taxed
 *    federally each year with no cash received until maturity ("phantom income").
 *  - A negative adjustment (deflation) first offsets that year's stated interest; any excess is an
 *    ordinary loss limited to prior-year inflation income on the same bond (secondary-source
 *    wording; confirm against §1.1275-7 before relying on the cap). Plan decision D12 only lets
 *    negative accrual offset that year's coupons.
 *  - At maturity the holder receives the greater of adjusted principal or original par (TreasuryDirect).
 *  - Interest and OID are exempt from state and local income tax (31 U.S.C. §3124; statutory, not re-fetched in P0-2).
 *  - Bond premium: IRS Notice 2011-21 (premium offsets stated interest first). Not modeled.
 * Not verified in P0-2 against primary text: Reg. §1.1275-7 and Notice 2011-21 (confirmed through
 * Treasury and Journal of Accountancy summaries and the IRS notice snippet only).
 */
