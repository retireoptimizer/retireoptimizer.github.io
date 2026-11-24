import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { REC_GOALS, USER_GOALS, type UserGoal } from '../recommender';
import type { OptimizeResult } from '../optimizer';
import { compact } from './canonicalize';
import type { Certificate } from './certify';
import type { MaxEndResult } from './goals/maxEnd';
import type { MaxSpendResult } from './goals/maxSpend';
import type { EarliestRetireResult } from './goals/earliestRetire';

/** v2 goal results as v1's `OptimizeResult` contract (P4.5), plus §2's `certificate`. Each goal
 *  ships its canonical policy (P4.3): `policy` compacted, `perYearPolicy` one window per year. */
export type V2OptimizeResult = OptimizeResult & { certificate: Certificate };

/** Package a hand-built per-year policy as an OptimizeResult scored on `evalPlan` (the plan with
 *  any solved spend / age already applied). Also used by the verifier tests and the Phase 1 crude engine. */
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

/** `resultFromPolicy` with the shipped policy compacted (v1's `packageResult`). */
function packaged(evalPlan: Plan, windows: BlendWindow[], goal: UserGoal, extras: Parameters<typeof resultFromPolicy>[3]): OptimizeResult {
  const r = resultFromPolicy(evalPlan, windows, goal, extras);
  return { ...r, policy: { ...r.policy, windows: compact(windows) } };
}

export function maxEndResult(goal: UserGoal, m: MaxEndResult): V2OptimizeResult {
  return {
    ...packaged(m.evalPlan, m.windows, goal, { evaluations: m.evaluations }),
    certificate: m.certificate,
    conversionsDisabled: m.conversionsDisabled,
    conversionBaselineMetric: m.conversionBaselineMetric,
    conversionBaselinePolicy: m.conversionBaselineWindows
      ? { windows: compact(m.conversionBaselineWindows), source: 'optimizer', goal: 'max-end-balance' }
      : undefined,
  };
}

export function maxSpendResult(goal: UserGoal, m: MaxSpendResult): V2OptimizeResult {
  return {
    ...packaged(m.evalPlan, m.windows, goal, { evaluations: m.evaluations, recommendedAnnualSpend: m.spend, solvedSpendingMultiplier: m.multiplier }),
    headline: m.headline,
    headlineLabel: m.headlineLabel,
    certificate: m.certificate,
    legacyTargetTaxAdjReal: m.legacyTargetTaxAdjReal,
    achievedLegacyTaxAdjReal: m.achievedLegacyTaxAdjReal,
  };
}

export function earliestRetireResult(goal: UserGoal, m: EarliestRetireResult): V2OptimizeResult {
  return {
    ...packaged(m.evalPlan, m.windows, goal, { evaluations: m.evaluations, solvedRetirementAge: m.age }),
    headline: m.headline,
    headlineLabel: m.headlineLabel,
    certificate: m.certificate,
  };
}
