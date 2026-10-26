import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { REC_GOALS, USER_GOALS, type UserGoal } from '../recommender';
import type { OptimizeResult } from '../optimizer';

/** Package a hand-built per-year policy as an OptimizeResult scored on `evalPlan` (the plan with
 *  any solved spend / age already applied). For verifier tests and the Phase 1 crude engine. */
export function resultFromPolicy(
  evalPlan: Plan,
  windows: BlendWindow[],
  goal: UserGoal,
  extras: Pick<OptimizeResult, 'recommendedAnnualSpend' | 'solvedSpendingMultiplier' | 'solvedRetirementAge'> & { evaluations?: number } = {},
): OptimizeResult {
  const policy = { windows, source: 'optimizer' as const, goal };
  const projection = runProjection(evalPlan, { policy });
  const metric = REC_GOALS['max-end'].score(projection);
  return {
    policy,
    perYearPolicy: policy,
    metric,
    metricFormatted: REC_GOALS['max-end'].format(metric),
    ranOut: projection.ranOut,
    evaluations: extras.evaluations ?? 1,
    goal,
    goalLabel: USER_GOALS[goal].label,
    projection,
    recommendedAnnualSpend: extras.recommendedAnnualSpend,
    solvedSpendingMultiplier: extras.solvedSpendingMultiplier,
    solvedRetirementAge: extras.solvedRetirementAge,
    headline: '',
    headlineLabel: '',
  };
}
