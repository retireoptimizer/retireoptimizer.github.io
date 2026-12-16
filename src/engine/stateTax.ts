/**
 * State income tax module — v1 covers IL, CA, NY, TX, FL, WA.
 *
 * Each profile defines:
 *  - A flat-rate or progressive bracket table applied to state taxable income.
 *  - Whether retirement distributions (401(k)/IRA/Roth/pension) are exempt.
 *  - Whether Social Security is exempt.
 *  - A per-person exemption subtracted before applying the rate (IL: $2,925/person, 2026 base).
 *  - A per-person retirement income exclusion (NY: $20K/person before brackets apply).
 *  - A standard deduction split by filing status (NY: $8K single / $16,050 MFJ, 2025 law).
 *
 * The non-exempt vs exempt split is computed upstream in projection.ts: streams of type
 * Wages/Rental/Other contribute to non-exempt; SS / 401(k) WD / Pension / Roth do not.
 *
 * CA uses a simplified average effective rate (full brackets are a Phase 4 refinement).
 * NY uses actual progressive brackets with exact deductions.
 */

import { asOfYear } from './asOf';
import { stateLawFor, stateRowAmounts } from './law/state';
import type { StateField } from './law/state';
import type { Brackets } from './law/types';
import { fmtFull, fmtK, fmtPct } from '../lib/format';

/** Rule flags and labels of a state. Dollar amounts and rates live in the law tables
 *  (`law/state/*`, 2027 law-year plan D8); `stateProfile` joins the two. */
export interface StateRules {
  code: string;
  name: string;
  retirementExempt: boolean;
  ssExempt: boolean;
  /** Note for states without amounts. IL and NY notes are built from the law tables (`stateNote`). */
  note: string;
}

/** A state's rules with its amounts for one law year (the shape the engine read before D8). */
export interface StateTaxProfile extends StateRules {
  /** Effective flat tax rate on taxable income; ignored when brackets is non-null. */
  effectiveRate: number;
  /** Per-person exemption in today's dollars (IL-style; inflation-indexed). */
  personalExemptionPerPerson: number;
  /** Additional exemption per person aged 65+ (IL-specific). */
  over65ExemptionPerPerson: number;
  /** Per-person retirement income exclusion before tax (NY: $20K/person). */
  retirementExemptionPerPerson: number;
  stdDeductionSingle: number;
  stdDeductionMFJ: number;
  /** Progressive brackets for MFJ filers: [topOfBracket, marginalRate]; null = flat effectiveRate. */
  brackets: Brackets | null;
  /** The same for single filers. */
  bracketsSingle: Brackets | null;
}

export const STATE_PROFILES: Record<string, StateRules> = {
  NONE: {
    code: 'NONE', name: 'Exclude State Tax', retirementExempt: true, ssExempt: true,
    note: 'State income tax excluded from all calculations',
  },
  IL: {
    code: 'IL', name: 'Illinois', retirementExempt: true, ssExempt: true,
    note: 'Built from the law tables (stateNote)',
  },
  CA: {
    code: 'CA', name: 'California', retirementExempt: false, ssExempt: true,
    note: 'Progressive (avg ~8% at middle-high incomes, approximate) · SS exempt · Retirement distributions fully taxed',
  },
  NY: {
    code: 'NY', name: 'New York', retirementExempt: false, ssExempt: true,
    note: 'Built from the law tables (stateNote)',
  },
  TX: { code: 'TX', name: 'Texas', retirementExempt: true, ssExempt: true, note: 'No state income tax' },
  FL: { code: 'FL', name: 'Florida', retirementExempt: true, ssExempt: true, note: 'No state income tax' },
  WA: {
    code: 'WA', name: 'Washington', retirementExempt: true, ssExempt: true,
    note: 'No state income tax (excluding 7% capital-gains tax on gains above ~$262K)',
  },
  CUSTOM: {
    code: 'CUSTOM', name: 'Custom (Flat Rate)', retirementExempt: false, ssExempt: false,
    note: 'User-defined flat rate applied to all income including retirement distributions and SS',
  },
};

const profileMemo = new Map<string, StateTaxProfile>();

/** A state's rules joined with its law amounts for `year` (default: the session's law year).
 *  Undefined for an unknown code. Memoized per state and year. */
export function stateProfile(code: string, year: number = asOfYear()): StateTaxProfile | undefined {
  const rules = STATE_PROFILES[code];
  if (!rules) return undefined;
  const k = `${code}:${year}`;
  let p = profileMemo.get(k);
  if (!p) {
    const l = stateLawFor(code, year);
    p = {
      ...rules,
      note: stateNote(code, year),
      effectiveRate: l.rate,
      personalExemptionPerPerson: l.personalExemptionPerPerson,
      over65ExemptionPerPerson: l.over65ExemptionPerPerson,
      retirementExemptionPerPerson: l.retirementExemptionPerPerson,
      stdDeductionSingle: l.stdDeductionSingle,
      stdDeductionMFJ: l.stdDeductionMFJ,
      brackets: l.bracketsMFJ,
      bracketsSingle: l.bracketsSingle,
    };
    profileMemo.set(k, p);
  }
  return p;
}

/** A rate without trailing zeros: 4.95%, 3.9%, 8%. */
const pctTrim = (r: number) => fmtPct(r, 2).replace(/\.?0+%$/, '%');

/** Lowest and highest bracket rates, e.g. "3.9%–10.9%"; null for a flat-rate state. */
export function stateRateRange(brackets: Brackets | null): string | null {
  if (!brackets?.length) return null;
  const rates = brackets.map(([, r]) => r);
  return `${pctTrim(Math.min(...rates))}–${pctTrim(Math.max(...rates))}`;
}

/** UI note of a state for law year `year` (PS.6), built from the law tables so it cannot drift from
 *  what the engine applies. Names the law year; an amount not yet published (estimated from CPI)
 *  carries "est.". States without amounts return their fixed note. */
export function stateNote(code: string, year: number = asOfYear()): string {
  const rules = STATE_PROFILES[code];
  if (!rules) return '';
  const l = stateLawFor(code, year);
  const est = (f: StateField, text: string) => (l.estimated.has(f) ? `${text} est.` : text);
  if (code === 'IL') {
    return [
      `Flat ${pctTrim(l.rate)} after ${est('personalExemptionPerPerson', fmtFull(l.personalExemptionPerPerson))}/person`
        + ` + ${fmtFull(l.over65ExemptionPerPerson)}/person (65+) exemption (${year} law)`,
      `No exemption above ${fmtK(l.exemptionAgiCapSingle)} AGI (${fmtK(l.exemptionAgiCapMFJ)} joint)`,
      'Retirement distributions and SS fully exempt',
      'Capital gains taxed as ordinary income',
    ].join(' · ');
  }
  if (code === 'NY') {
    return [
      `Progressive ${stateRateRange(l.bracketsMFJ)} (${year} law; later years follow the enacted rate schedule)`,
      'SS exempt',
      `${fmtK(l.retirementExemptionPerPerson)}/person retirement exclusion from age 59½`,
      `Std deduction ${fmtFull(l.stdDeductionSingle)} single / ${fmtFull(l.stdDeductionMFJ)} MFJ`,
    ].join(' · ');
  }
  return rules.note;
}

/** True when the state taxes income at all: a flat rate, brackets, or a custom rate above 0. */
export function hasStateIncomeTax(code: string, customRate?: number, year: number = asOfYear()): boolean {
  if (code === 'CUSTOM') return (customRate ?? 0) > 0;
  const l = stateLawFor(code, year);
  return l.rate > 0 || l.bracketsMFJ !== null;
}

/** Rate of the bracket that holds the last dollar of `taxable`. */
function bracketRateAt(taxable: number, brackets: Brackets): number {
  for (const [cap, rate] of brackets) if (taxable <= cap) return rate;
  return brackets[brackets.length - 1][1];
}

/** Tax over progressive brackets whose tops are already final dollars for the row. */
function applyBrackets(taxable: number, brackets: Brackets): number {
  let tax = 0;
  let prev = 0;
  for (const [cap, rate] of brackets) {
    if (taxable <= prev) break;
    tax += Math.min(taxable - prev, cap - prev) * rate;
    prev = cap;
  }
  return tax;
}

/**
 * Compute state tax for one projection row.
 * @param numPersons  1 = single/survivor, 2 = MFJ couple.
 * @param numOver65   Number of taxpayers aged 65+ (IL additional exemption).
 * @param inflationFactor  Cumulative inflation from plan start; scales the indexed amounts only (D8).
 * @param calYear  The row's calendar year; statutory amounts are looked up by it, unscaled (D8).
 * @param elig  Who qualifies for the exclusion and whether AGI is over the exemption cap (PS.4).
 */
/** States that do not follow the federal HSA deduction (of the modeled ones, only California; New
 *  Jersey also taxes HSAs but is not modeled). Every other state starts from federal AGI. */
export const HSA_NONCONFORMING_STATES: ReadonlySet<string> = new Set(['CA']);

/** Eligibility inputs of one row (PS.4). */
export interface StateEligibility {
  /** Persons aged 59½ or older this year: only they get the retirement exclusion (NY §612(c)(3-a)).
   *  Default: `numPersons`. */
  numPast59Half?: number;
  /** Federal AGI: above the state's cap no exemption is allowed (IL §204(g)). Omitted: cap not tested. */
  federalAgi?: number;
}

export function stateTax(...args: Parameters<typeof stateTaxDetail>): number {
  return stateTaxDetail(...args).tax;
}

/** A row's state tax and its marginal rate: the flat rate (or custom rate), or for a bracketed state
 *  the rate of the bracket holding the last taxable dollar (PS.6 → PS.7). 0 when nothing is taxable. */
export interface StateTaxDetail { tax: number; marginalRate: number }

const NO_STATE_TAX: StateTaxDetail = { tax: 0, marginalRate: 0 };

/** `stateTax` with its marginal rate. Same arguments. */
export function stateTaxDetail(
  state: string,
  nonExemptOrdinaryIncome: number,
  retirementDistributions = 0,
  numPersons = 1,
  inflationFactor = 1,
  numOver65 = 0,
  customRate?: number,
  ssIncome = 0,
  /** Above-the-line deduction the state follows (e.g. a retiree's HSA contribution). Default 0. */
  deduction = 0,
  calYear: number = asOfYear(),
  elig: StateEligibility = {},
): StateTaxDetail {
  const rules = STATE_PROFILES[state];
  if (!rules) return NO_STATE_TAX;
  const a = stateRowAmounts(state, calYear, inflationFactor);

  const isMFJ = numPersons >= 2;
  const brackets = isMFJ ? a.bracketsMFJ : a.bracketsSingle;
  const effectiveRate = state === 'CUSTOM' ? (customRate ?? 0) : a.rate;
  if (!brackets && effectiveRate === 0) return NO_STATE_TAX;

  const stateSS = rules.ssExempt ? 0 : ssIncome;

  // Per-person retirement exclusion (NY: $20K × persons 59½+ before applying brackets).
  const retExclusion = a.retirementExemptionPerPerson * (elig.numPast59Half ?? numPersons);
  const taxableRetirement = rules.retirementExempt
    ? 0
    : Math.max(0, retirementDistributions - retExclusion);

  const grossIncome = deduction > 0
    ? Math.max(0, nonExemptOrdinaryIncome + stateSS + taxableRetirement - deduction)
    : nonExemptOrdinaryIncome + stateSS + taxableRetirement;

  // Standard deduction (NY-style, filing-status based).
  const stdDed = isMFJ ? a.stdDeductionMFJ : a.stdDeductionSingle;

  // Per-person exemption (IL-style); none at all above the AGI cap (IL §204(g): every §204 exemption).
  const agiCap = isMFJ ? a.exemptionAgiCapMFJ : a.exemptionAgiCapSingle;
  const personalExemption = elig.federalAgi !== undefined && elig.federalAgi > agiCap ? 0
    : a.personalExemptionPerPerson * numPersons + a.over65ExemptionPerPerson * numOver65;

  const taxable = Math.max(0, grossIncome - stdDed - personalExemption);
  if (taxable <= 0) return NO_STATE_TAX;

  return brackets
    ? { tax: applyBrackets(taxable, brackets), marginalRate: bracketRateAt(taxable, brackets) }
    : { tax: taxable * effectiveRate, marginalRate: effectiveRate };
}

export function listStates(): StateRules[] {
  const [none, ...rest] = [STATE_PROFILES.NONE, ...Object.values(STATE_PROFILES).filter((s) => s.code !== 'NONE').sort((a, b) => a.name.localeCompare(b.name))];
  return [none, ...rest];
}
