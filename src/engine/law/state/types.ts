/** State law tables (2027 law-year plan, D8). One table per state with dollar amounts; the rule flags
 *  (retirement/SS exempt) and labels stay in `stateTax.ts` `STATE_PROFILES`.
 *
 *  Every amount carries a field class:
 *  - indexed: indexed by statute (IL basic exemption). Anchored at the session's `asOfYear()` and scaled
 *    by the plan's `inflationFactor` for later rows, like the federal fields in `law/index.ts`.
 *  - statutory: a fixed nominal amount or an enacted calendar schedule (NY brackets, std deduction,
 *    exclusion; IL $1,000 extra exemption). Looked up by the row's calendar year and never scaled (PS.2).
 *  PS.1 only routes the engine through these tables; it still scales every amount, as before. */

import type { Brackets } from '../types';

export interface StateAmounts {
  /** Flat rate on taxable income; 0 when the state is bracketed or has no tax. */
  rate: number;
  /** Per-person exemption (IL §204(b)). */
  personalExemptionPerPerson: number;
  /** Additional exemption per person 65+ (IL §204(d)). */
  over65ExemptionPerPerson: number;
  /** Per-person pension/annuity exclusion before tax (NY §612(c)(3-a)). */
  retirementExemptionPerPerson: number;
  stdDeductionSingle: number;
  stdDeductionMFJ: number;
  /** Progressive brackets (upper bound, rate); null = flat `rate`. */
  bracketsMFJ: Brackets | null;
  bracketsSingle: Brackets | null;
}

export type StateField = keyof StateAmounts;
export type StateFieldClass = 'indexed' | 'statutory';

/** A tax year's amounts. Missing fields inherit from the latest earlier entry. */
export interface StateLawEntry {
  values: Partial<StateAmounts>;
  /** Citation per field given. */
  source: Partial<Record<StateField, string>>;
}

export interface StateLawTable {
  /** Class of every field. */
  fieldClass: Record<StateField, StateFieldClass>;
  /** By tax year. The first entry must give every field. */
  years: Readonly<Record<number, StateLawEntry>>;
}

/** Resolved amounts for one state and tax year. */
export interface StateLawYear extends StateAmounts {
  state: string;
  year: number;
  source: Partial<Record<StateField, string>>;
}
