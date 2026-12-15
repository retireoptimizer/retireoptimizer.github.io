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
import { stateLawFor } from './law/state';
import type { Brackets } from './law/types';

/** Rule flags and labels of a state. Dollar amounts and rates live in the law tables
 *  (`law/state/*`, 2027 law-year plan D8); `stateProfile` joins the two. */
export interface StateRules {
  code: string;
  name: string;
  retirementExempt: boolean;
  ssExempt: boolean;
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
    note: 'Flat 4.95% after $2,925/person + $1,000/person (65+) exemption (2026) · Retirement distributions and SS fully exempt · Capital gains taxed as ordinary income',
  },
  CA: {
    code: 'CA', name: 'California', retirementExempt: false, ssExempt: true,
    note: 'Progressive (avg ~8% at middle-high incomes, approximate) · SS exempt · Retirement distributions fully taxed',
  },
  NY: {
    code: 'NY', name: 'New York', retirementExempt: false, ssExempt: true,
    note: 'Progressive 4%–9.65% · SS exempt · $20K/person retirement exclusion · Std deduction $8K single / $16,050 MFJ (2025 law)',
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

function applyBrackets(taxable: number, brackets: Brackets, inflationFactor: number): number {
  let tax = 0;
  let prev = 0;
  for (const [top, rate] of brackets) {
    if (taxable <= prev) break;
    const cap = top === Infinity ? Infinity : top * inflationFactor;
    tax += Math.min(taxable - prev, cap - prev) * rate;
    prev = cap;
  }
  return tax;
}

/**
 * Compute state tax.
 * @param numPersons  1 = single/survivor, 2 = MFJ couple.
 * @param numOver65   Number of taxpayers aged 65+ (IL additional exemption).
 * @param inflationFactor  Cumulative inflation from plan start; scales all nominal thresholds.
 */
/** States that do not follow the federal HSA deduction (of the modeled ones, only California; New
 *  Jersey also taxes HSAs but is not modeled). Every other state starts from federal AGI. */
export const HSA_NONCONFORMING_STATES: ReadonlySet<string> = new Set(['CA']);

export function stateTax(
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
): number {
  const profile = stateProfile(state);
  if (!profile) return 0;

  const effectiveRate = state === 'CUSTOM' ? (customRate ?? 0) : profile.effectiveRate;
  if (!profile.brackets && effectiveRate === 0) return 0;

  const isMFJ = numPersons >= 2;
  const stateSS = profile.ssExempt ? 0 : ssIncome;

  // Per-person retirement exclusion (NY: $20K × numPersons before applying brackets).
  const retExclusion = profile.retirementExemptionPerPerson * numPersons * inflationFactor;
  const taxableRetirement = profile.retirementExempt
    ? 0
    : Math.max(0, retirementDistributions - retExclusion);

  const grossIncome = deduction > 0
    ? Math.max(0, nonExemptOrdinaryIncome + stateSS + taxableRetirement - deduction)
    : nonExemptOrdinaryIncome + stateSS + taxableRetirement;

  // Standard deduction (NY-style, filing-status based).
  const stdDed = (isMFJ ? profile.stdDeductionMFJ : profile.stdDeductionSingle) * inflationFactor;

  // Per-person exemption (IL-style).
  const personalExemption = (
    profile.personalExemptionPerPerson * numPersons +
    profile.over65ExemptionPerPerson * numOver65
  ) * inflationFactor;

  const taxable = Math.max(0, grossIncome - stdDed - personalExemption);
  if (taxable <= 0) return 0;

  const brackets = isMFJ ? profile.brackets : profile.bracketsSingle;
  if (brackets) {
    return applyBrackets(taxable, brackets, inflationFactor);
  }
  return taxable * effectiveRate;
}

export function listStates(): StateRules[] {
  const [none, ...rest] = [STATE_PROFILES.NONE, ...Object.values(STATE_PROFILES).filter((s) => s.code !== 'NONE').sort((a, b) => a.name.localeCompare(b.name))];
  return [none, ...rest];
}
