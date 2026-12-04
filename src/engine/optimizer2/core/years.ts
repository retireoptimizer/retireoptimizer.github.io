/** Decision years of a v2 policy: one window per Person A age from the first year either person is
 *  retired through the household's last plan year. Seeds, moves, rates and realize all use this
 *  range. The audit (`expandPerYear` there) starts at Person A's retirement age instead, which
 *  silently drops the years where only Person B is retired. */
import type { Plan } from '../../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../../blendPolicy';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { optimizerOwnsConversions } from '../../strategy/optimizerInput';

export interface DecisionYears {
  /** Person A's age in the first year either person is retired. */
  from: number;
  /** Person A's age in the household's last plan year. */
  to: number;
}

export function decisionYears(plan: Plan): DecisionYears {
  const a = plan.personA, b = plan.personB;
  const yA = Number(a.dob.slice(0, 4));
  const bRetireInA = b ? b.retirementAge + Number(b.dob.slice(0, 4)) - yA : Infinity;
  return { from: Math.min(a.retirementAge, bRetireInA), to: householdPlanThroughAgeA(plan) };
}

/** The window for a year no policy window covers: what the engine does there anyway (spill
 *  taxable → pre-tax → Roth, withdrawal.ts:104) and no conversion when the optimizer owns them
 *  (its input mode is 'off'); mode-owned conversions stay with the plan's mode. */
export const fillWindow = (age: number, owns: boolean): BlendWindow =>
  ({ fromAge: age, toAge: age, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: owns ? 0 : undefined });

/** One window per decision year. */
export function expandPerYear(plan: Plan, policy: BlendPolicy): BlendWindow[] {
  const { from, to } = decisionYears(plan);
  const owns = optimizerOwnsConversions(plan.conversion);
  const out: BlendWindow[] = [];
  for (let age = from; age <= to; age++) {
    const w = policy.windows.find((x) => age >= x.fromAge && age <= x.toAge);
    out.push(w ? { ...w, fromAge: age, toAge: age } : fillWindow(age, owns));
  }
  return out;
}
