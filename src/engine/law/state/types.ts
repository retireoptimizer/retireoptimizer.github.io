/** State law tables (2027 law-year plan, D8). One table per state with dollar amounts; the rule flags
 *  (retirement/SS exempt) and labels stay in `stateTax.ts` `STATE_PROFILES`.
 *
 *  Every amount carries a field class:
 *  - indexed: indexed by statute (IL basic exemption). Anchored at the session's `asOfYear()` and scaled
 *    by the plan's `inflationFactor` for later rows, like the federal fields in `law/index.ts`. A year
 *    past the last published one is estimated: the last value × (1 + FALLBACK_CPI)^years, with the
 *    field's statutory rounding (`indexRound`).
 *  - statutory: a fixed nominal amount or an enacted calendar schedule (NY brackets, std deduction,
 *    exclusion; IL $1,000 extra exemption). Looked up by the row's calendar year and never scaled; a
 *    year past the last entry carries the last value flat (real bracket creep, as the statutes do). */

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
  /** Federal AGI above which no exemption may be claimed (IL §204(g)); Infinity = no cap. */
  exemptionAgiCapSingle: number;
  exemptionAgiCapMFJ: number;
  /** Progressive brackets (upper bound, rate); null = flat `rate`. */
  bracketsMFJ: Brackets | null;
  bracketsSingle: Brackets | null;
}

export type StateField = keyof StateAmounts;
export type StateFieldClass = 'indexed' | 'statutory';
/** Dollar fields that can be indexed (a number). */
export type StateAmountField = Exclude<StateField, 'bracketsMFJ' | 'bracketsSingle'>;

/** A tax year's amounts. Missing fields inherit from the latest earlier entry. */
export interface StateLawEntry {
  values: Partial<StateAmounts>;
  /** Citation per field given. */
  source: Partial<Record<StateField, string>>;
}

export interface StateLawTable {
  /** Class of every field. */
  fieldClass: Record<StateField, StateFieldClass>;
  /** Statutory rounding of each indexed field, used only for estimated years. */
  indexRound?: Partial<Record<StateAmountField, (x: number) => number>>;
  /** By tax year. The first entry must give every field. */
  years: Readonly<Record<number, StateLawEntry>>;
}

/** Resolved amounts for one state and tax year. */
export interface StateLawYear extends StateAmounts {
  state: string;
  year: number;
  source: Partial<Record<StateField, string>>;
  /** Fields not taken from a published source for this year (indexed fields past the last entry). */
  estimated: ReadonlySet<StateField>;
}

/** What `stateTax()` and the LP state block apply in one projection row: indexed amounts from the
 *  session's law year × the row's inflation factor, statutory amounts from the row's calendar year,
 *  unscaled. Bracket tops are final dollars. */
export interface StateRowAmounts {
  rate: number;
  personalExemptionPerPerson: number;
  over65ExemptionPerPerson: number;
  retirementExemptionPerPerson: number;
  stdDeductionSingle: number;
  stdDeductionMFJ: number;
  exemptionAgiCapSingle: number;
  exemptionAgiCapMFJ: number;
  bracketsMFJ: Brackets | null;
  bracketsSingle: Brackets | null;
}
