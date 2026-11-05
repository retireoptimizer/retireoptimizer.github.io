import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { FED_BRACKETS_MFJ } from '../../taxConstants';

/**
 * P1.3 crude+ extra seeds (redesign-plan §0.7, 2026-11-05): the starting points v1 screens as
 * competitors, materialized into per-year windows so the audit can refine them.
 *
 *  - The 5 withdrawal-ordering presets, bracketfill at both v1 ceilings (12% and 22% tops), with
 *    no conversions when the optimizer owns them (else the plan's conversion mode).
 *  - Owned conversions only: taxable-first with bracket-fill conversions to the 12%, 22% and 24%
 *    tops, frozen into per-year convAmt (v1 competitors 9–11).
 *
 * Seeds come from the plan alone (never customPolicy or a previous result): output = f(plan, goal).
 */

const TOP = (i: number) => FED_BRACKETS_MFJ[i][0];
/** optimizer.ts BF_WITHDRAWAL_CEILINGS (copied: not exported). */
const WD_CEILINGS = [TOP(1), TOP(2)];
const CONV_CEILINGS = [TOP(1), TOP(2), TOP(3)];
const PRESETS = ['taxfirst', 'rothfirst', 'tradfirst', 'proportional'] as const;

/** Per-year windows reproducing a projection's withdrawal mix (and, when owned, its conversions). */
function materialize(plan: Plan, proj: ProjectionResult, owns: boolean): BlendWindow[] {
  const out: BlendWindow[] = [];
  for (let age = plan.personA.retirementAge; age <= householdPlanThroughAgeA(plan); age++) {
    const r = proj.rows.find((x) => x.ageA === age);
    const total = r ? r.wdTax + r.wdTrd + r.wdRth : 0;
    const split = total > 0
      ? { pctTaxable: r!.wdTax / total, pctTraditional: r!.wdTrd / total, pctRoth: r!.wdRth / total }
      : { pctTaxable: 1, pctTraditional: 0, pctRoth: 0 };
    out.push({ fromAge: age, toAge: age, ...split, convAmt: owns ? (r ? Math.round(r.rothConv / r.inflationFactor) : 0) : undefined });
  }
  return out;
}

export function plusSeeds(plan: Plan): BlendWindow[][] {
  const owns = plan.conversion.optimize ?? true;
  const base: Plan = {
    ...plan,
    customPolicy: undefined,
    conversion: owns ? { ...plan.conversion, mode: 'off', optimize: false } : plan.conversion,
  };
  const screens: Plan[] = [
    ...PRESETS.map((withdrawalStrategy) => ({ ...base, withdrawalStrategy })),
    ...WD_CEILINGS.map((withdrawalBracketCeiling) => ({ ...base, withdrawalStrategy: 'bracketfill' as const, withdrawalBracketCeiling })),
    ...(owns ? CONV_CEILINGS.map((bracketCeiling): Plan => ({
      ...base, withdrawalStrategy: 'taxfirst',
      conversion: { ...plan.conversion, mode: 'bracket-fill', optimize: false, bracketCeiling },
    })) : []),
  ];
  return screens.map((p) => materialize(plan, runProjection(p), owns));
}
