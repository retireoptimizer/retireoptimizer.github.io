import type { Plan } from '../schemas/plan';
import type { OptimizeResult } from './optimizer';
import { shiftRetirementAge } from './retirementAgeShift';
import { optimizerKey } from './strategy/optimizerInput';
import { optimizerSettings } from './strategy/resultSettings';
import { hasLockedExpense, scaleToTotal, unlockedFactor } from './fixedExpenses';

/** Pure function that returns the plan as it would be after the optimizer runs.
 *  The caller is responsible for deciding whether to commit this to the plan store
 *  (via "Apply to Plan") or keep it ephemeral in useOptimizerStore.pendingPlan.
 *
 *  Contract: `runProjection(applyResultToPlan(plan, result))` must match
 *  `result.projection` to the dollar. The test in
 *  [src/engine/__tests__/optimizerApplyRoundtrip.test.ts] enforces this. */
export function applyResultToPlan(plan: Plan, result: OptimizeResult): Plan {
  const roundedPolicy = {
    ...result.policy,
    windows: result.policy.windows.map((w) => ({
      ...w,
      convAmt: w.convAmt != null ? Math.round(w.convAmt) : undefined,
    })),
  };
  let next: Plan = {
    ...plan,
    customPolicy: roundedPolicy,
    // Kept in lock-step with customPolicy: undefined for non-max-end goals or zero-conversion
    // results, which also clears any stale baseline from a prior run.
    conversionBaselinePolicy: result.conversionBaselinePolicy,
    optimizedForGoal: result.goal,
    // Provenance. Callers that run the optimizer from the Monte Carlo page overwrite these two
    // fields afterwards, so a plain optimizer run always resets them to their 'optimizer' state.
    optimizedBy: 'optimizer' as const,
    mcTuning: undefined,
    solvedSpendingMultiplier: result.goal !== 'max-sustainable-spending' ? undefined : plan.solvedSpendingMultiplier,
    // When the optimizer adopted the no-conversion baseline, mirror the baseline plan exactly:
    // the adopted policy windows carry convAmt:undefined, so projection would fall back to
    // plan.conversion mode (e.g. bracket-fill) and resurrect the conversions. Setting mode:'off'
    // closes that path at the source without requiring a store migration (mode:'off' is already
    // in the enum; version stays at 28).
    conversion: result.conversionsDisabled
      ? { ...plan.conversion, mode: 'off' as const, optimize: false }
      : plan.conversion,
  };

  // max-sustainable-spending: scale the expense streams proportionally to the optimizer's
  // recommended annual spend (locked rows excepted). The caller always passes the clean plan store plan (never a
  // previously-scaled pending plan), so plan.expenseStreams is always the user's original values.
  const rec = result.recommendedAnnualSpend;
  if (result.goal === 'max-sustainable-spending' && typeof rec === 'number' && rec > 0) {
    const baseSum = plan.expenseStreams.reduce((s, e) => s + e.annualAmount, 0);
    // Locked rows (P7.0a) keep their amount; the multiplier is then the unlocked rows' factor.
    const locked = hasLockedExpense(plan.expenseStreams);
    next = {
      ...next,
      solvedSpendingMultiplier: baseSum > 0 ? (locked ? unlockedFactor(plan.expenseStreams, rec) : rec / baseSum) : undefined,
      expenseStreams: baseSum > 0
        ? locked
          ? scaleToTotal(plan.expenseStreams, rec)
          : plan.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * rec / baseSum }))
        : [{
            id: '__spending__',
            description: 'Living expenses',
            whose: 'Household' as const,
            startAge: plan.personA.retirementAge,
            end: { mode: 'lastSurvivor' as const },
            survivorPct: 1,
            annualAmount: rec,
            inflationPct: { mode: 'cpi' as const },
          }],
    };
  }

  // min-retirement-age: shift retirement ages and expense startAges tied to the old retire age.
  if (
    result.goal === 'min-retirement-age' &&
    typeof result.solvedRetirementAge === 'number' &&
    result.solvedRetirementAge !== plan.personA.retirementAge
  ) {
    next = shiftRetirementAge(next, result.solvedRetirementAge);
  }

  // Stamp the fingerprint from the fully-mutated plan so the key stays valid even when
  // max-sustainable-spending or min-retirement-age rewrites fields that are inside optimizerKey.
  // The settings snapshot is what the optimizer ran with, so projection reproduces its result.
  next = {
    ...next,
    customPolicy: next.customPolicy
      ? { ...next.customPolicy, inputKey: optimizerKey(next), settings: optimizerSettings(next) }
      : next.customPolicy,
  };

  return next;
}
