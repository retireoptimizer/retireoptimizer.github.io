import { useMemo } from 'react';
import type { EndRule, IncomeStream, ExpenseStream, LumpSumEvent, Plan } from '../schemas/plan';
import type { SavedPlan } from '../schemas/savedPlan';
import { calendarYearAge } from '../lib/ageUtils';
import { computePlanWarnings, type PlanWarning } from '../engine/planWarnings';
import { computeHsaProjectionWarnings } from '../engine/hsaWarnings';
import { computeTipsProjectionWarnings } from '../engine/tipsWarnings';
import { computeEarlyWithdrawalWarnings, earlyRuleApplies } from '../engine/earlyWithdrawalWarnings';
import { runProjection } from '../engine/projection';
import { resultStatus } from '../engine/strategy/savedPlan';

export type Who = 'A' | 'B';
export type AccountKind = 'taxable' | 'traditional' | 'roth' | 'hsa' | 'saving';
export type Selection =
  | { kind: 'income'; id: string }
  | { kind: 'expense'; id: string }
  | { kind: 'event'; id: string }
  | { kind: 'account'; who: Who; account: AccountKind }
  | { kind: 'tips' }
  | { kind: 'aca' }
  | { kind: 'assumptions' }
  | { kind: 'coverage' }
  | null;

export const sameSel = (a: Selection, b: Selection): boolean => JSON.stringify(a) === JSON.stringify(b);

export const INCOME_TYPE_LABEL: Record<IncomeStream['type'], string> = {
  SS: 'Social Security', Pension: 'Pension', Annuity: 'Annuity', MuniBond: 'Tax-exempt income', VA: 'VA / disability', Other: 'Other',
};
export const INCOME_TYPE_COLOR: Record<IncomeStream['type'], string> = {
  SS: 'var(--c-ss)', Pension: 'var(--c-pension)', Annuity: 'var(--c-annuity)', MuniBond: 'var(--c-muni)', VA: 'var(--c-va)', Other: 'var(--c-other)',
};
export const CATEGORY_COLOR: Record<NonNullable<ExpenseStream['category']> | 'general', string> = {
  general: 'var(--c-general)', medical: 'var(--c-medical)', charitable: 'var(--c-charitable)',
};
export const BUCKET_LABEL: Record<LumpSumEvent['bucket'], string> = {
  taxable: 'Cash to brokerage', inheritedPreTaxIRA: 'Inherited pre-tax IRA', inheritedRoth: 'Inherited Roth IRA', inheritedHSA: 'Inherited HSA',
};

/** Ages on the timeline are Person A's calendar-year ages (the engine's frame); B rows shift by the age gap. */
export interface Frame {
  ageA0: number;
  /** A's age minus B's age (0 without B). */
  gap: number;
  end: number;
  toA: (whose: 'A' | 'B' | 'Household', age: number) => number;
}

export function frameFor(plan: SavedPlan): Frame {
  const A = plan.personA, B = plan.personB;
  const ageA0 = calendarYearAge(A.dob);
  const gap = B ? ageA0 - calendarYearAge(B.dob) : 0;
  const end = Math.max(A.planThroughAge, B ? B.planThroughAge + gap : 0);
  return { ageA0, gap, end, toA: (whose, age) => (whose === 'B' ? age + gap : age) };
}

/** Last age (owner's frame) the stream pays, resolved for drawing. */
export function endAge(end: EndRule, start: number, whose: 'A' | 'B' | 'Household', plan: SavedPlan, f: Frame): number {
  if (end.mode === 'age') return end.age;
  if (end.mode === 'years') return start + end.n - 1;
  const owner = whose === 'B' ? plan.personB : plan.personA;
  if (end.mode === 'life') return owner?.planThroughAge ?? plan.personA.planThroughAge;
  return whose === 'B' ? f.end - f.gap : f.end;
}

export interface PlanChecks { warnings: PlanWarning[]; stale: boolean }

/** The same warning set /inputs shows, computed once per plan. */
export function usePlanChecks(plan: SavedPlan, flat: Plan): PlanChecks {
  return useMemo(() => {
    const pf = flat.portfolio;
    const hasHsa = [pf.personA, pf.personB].some((p) => (p?.hsa ?? 0) > 0 || (p?.hsaContribution ?? 0) > 0);
    const hasTips = (pf.tipsLadder?.rungs.length ?? 0) > 0;
    const early = earlyRuleApplies(flat);
    const stale = resultStatus(plan) === 'stale';
    const rows = hasHsa || hasTips || early ? runProjection(flat).rows : [];
    const names = { a: plan.personA.name || 'Person A', b: plan.personB ? plan.personB.name || 'Person B' : undefined };
    return {
      stale,
      warnings: [
        ...computePlanWarnings(flat),
        ...(hasHsa ? computeHsaProjectionWarnings(flat, rows) : []),
        ...(hasTips ? computeTipsProjectionWarnings(rows, names) : []),
        ...(early ? computeEarlyWithdrawalWarnings(flat, rows, { staleResult: stale }) : []),
      ],
    };
  }, [plan, flat]);
}
