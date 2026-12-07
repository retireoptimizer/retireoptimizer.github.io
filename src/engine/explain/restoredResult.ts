import type { SavedPlan } from '../../schemas/savedPlan';
import type { OptimizeResult } from '../optimizer';
import { resultFromPolicy } from '../optimizer2/result';
import { enginePlan, resultStatus } from '../strategy/savedPlan';

/** The stored optimizer result rebuilt as an OptimizeResult, so the rationale modal works after a
 *  reload (the in-memory result is gone then). Null unless the charts show a current result.
 *  Run-only facts are not stored: `evaluations` is 0 and `perYearPolicy` is the compacted policy. */
export function restoredOptimizeResult(saved: SavedPlan): OptimizeResult | null {
  const r = saved.strategy.result;
  if (!r || saved.strategy.active !== 'optimizer' || resultStatus(saved) !== 'fresh') return null;
  const plan = enginePlan(saved);
  const base = resultFromPolicy(plan, r.policy.windows, r.goal, {
    evaluations: 0,
    solvedSpendingMultiplier: r.solvedSpendingMultiplier,
  });
  const legacy = r.goal === 'max-sustainable-spending' ? saved.strategy.optimizer.legacyTargetTaxAdjReal : 0;
  return {
    ...base,
    conversionBaselinePolicy: plan.conversionBaselinePolicy,
    legacyTargetTaxAdjReal: legacy > 0 ? legacy : undefined,
  };
}
