import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { compact } from '../optimizer2/canonicalize';
import { householdPlanThroughAgeA } from '../planInputKey';
import type { SavedPlan } from '../../schemas/savedPlan';
import { enginePlan } from './savedPlan';

/** Seed a custom blend copied from an optimizer result with the conversions its mode made.
 *
 *  A mode-owned result (manual schedule, auto-window, bracket-fill) leaves `convAmt` blank: the mode
 *  sizes conversions, not the policy. A custom blend owns conversions and turns the mode off
 *  (`enginePlan`), so copying those windows as-is drops every conversion. Each blank window is split
 *  per year and takes that year's realized conversion in today's $ (`convAmt` is inflated by the
 *  row's factor, projection.ts), then merged back where neighbours agree. Windows that already
 *  carry `convAmt` are kept. Only retired years are covered: pre-retirement conversions are not
 *  read from a blend. */
export function seedBlendConversions(plan: Plan, windows: BlendWindow[]): BlendWindow[] {
  if (plan.conversion.mode === 'off' || windows.every((w) => w.convAmt != null)) return windows;
  const rows = new Map(runProjection(plan).rows.map((r) => [r.ageA, r]));
  const perYear = windows.flatMap((w) => {
    if (w.convAmt != null) return [w];
    return Array.from({ length: w.toAge - w.fromAge + 1 }, (_, k) => {
      const age = w.fromAge + k;
      const row = rows.get(age);
      const convAmt = row && row.rothConv > 0 ? Math.round(row.rothConv / row.inflationFactor) : 0;
      return { ...w, fromAge: age, toAge: age, convAmt };
    });
  });
  return compact(perYear);
}

/** The table the Custom Blend editor starts from: the saved custom blend, else the saved optimizer
 *  result's policy (read from the optimizer view: the editor lives on "Set it myself", whose own
 *  engine plan carries no optimizer policy), else one window from retirement to plan end. The last
 *  two are seeded with their plan's conversions (`seedBlendConversions`). */
export function startingBlend(saved: SavedPlan): BlendWindow[] {
  const custom = saved.strategy.manual.customWindows;
  if (custom) return custom;
  if (saved.strategy.result) {
    const opt = enginePlan({ ...saved, strategy: { ...saved.strategy, active: 'optimizer' } });
    if (opt.customPolicy) return seedBlendConversions(opt, opt.customPolicy.windows);
  }
  const plan = enginePlan(saved);
  return seedBlendConversions(plan, [{
    fromAge: plan.personA.retirementAge, toAge: householdPlanThroughAgeA(plan), pctTaxable: 1, pctTraditional: 0, pctRoth: 0,
  }]);
}
