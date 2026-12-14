/** Year-indexed federal law values (2027 law-year plan, D3). One `LawYear` per tax year; the engine
 *  reads the session's through `law()` and applies it at the plan's start year (year 0), indexing
 *  later years with the plan's own inflation, exactly as it did with the 2026 constants.
 *  Fixed (non-indexed) statutory values are in `statutory.ts`. */

/** (upper bound, rate) pairs; the last bound is Infinity. */
export type Brackets = ReadonlyArray<readonly [number, number]>;
/** [fplLow, fplHigh, pctLow, pctHigh], linearly interpolated within the band. */
export type AcaBand = readonly [number, number, number, number];
/** MAGI upper bound → per-person monthly Part B / Part D surcharges. */
export interface IrmaaTier { magiTop: number; partB: number; partD: number }

export interface LawValues {
  fedBracketsMFJ: Brackets;
  fedBracketsSingle: Brackets;
  stdDeductionMFJ: number;
  stdDeductionSingle: number;
  /** Additional standard deduction per qualifying spouse 65+ (MFJ) / for a single filer 65+. */
  seniorAddonMFJ: number;
  seniorAddonSingle: number;
  ltcgBracketsMFJ: Brackets;
  ltcgBracketsSingle: Brackets;
  iraContribLimit: number;
  iraCatchup: number;
  /** QCD annual limit per IRA owner. */
  qcdLimit: number;
  hsaLimitSelf: number;
  hsaLimitFamily: number;
  /** Federal poverty guideline used for this year's ACA coverage (the prior year's HHS figures). */
  fplBase: number;
  fplIncrement: number;
  acaPctBands: ReadonlyArray<AcaBand>;
  irmaaTiersMFJ: ReadonlyArray<IrmaaTier>;
  irmaaTiersSingle: ReadonlyArray<IrmaaTier>;
}

export type LawField = keyof LawValues;

/** A published year: any subset of the fields, each with its citation. Missing fields are filled
 *  by the fallback (`index.ts`) and marked estimated. */
export interface LawEntry {
  values: Partial<LawValues>;
  source: Partial<Record<LawField, string>>;
}

export interface LawYear extends LawValues {
  year: number;
  /** Citation per published field. */
  source: Partial<Record<LawField, string>>;
  /** Fields not taken from a published source for this year (indexed by FALLBACK_CPI). */
  estimated: ReadonlySet<LawField>;
}
