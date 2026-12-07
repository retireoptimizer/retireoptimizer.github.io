import { describe, it, expect } from 'vitest';
import { planF_allTradCouple } from '../__golden/plans';
import { resultFromPolicy } from '../optimizer2/result';
import type { BlendWindow } from '../blendPolicy';
import { fromFlat, optimizerView, applyResult } from '../strategy/savedPlan';
import type { SavedPlan } from '../../schemas/savedPlan';
import { explainPolicy } from './optimizerRationale';
import { restoredOptimizeResult } from './restoredResult';

// A hand-built result stands in for an optimizer run (fast tier: no optimizeStrategy).
function optimized(): { saved: SavedPlan; session: ReturnType<typeof resultFromPolicy> } {
  const base = fromFlat(planF_allTradCouple(), false);
  const view = optimizerView(base);
  const from = view.personA.retirementAge;
  const windows: BlendWindow[] = [
    { fromAge: from, toAge: from + 9, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 60_000 },
    { fromAge: from + 10, toAge: view.personA.planThroughAge, pctTaxable: 0, pctTraditional: 1, pctRoth: 0 },
  ];
  const session = resultFromPolicy(view, windows, 'max-end-balance', { evaluations: 1234 });
  return { saved: applyResult(base, session), session };
}

describe('restoredOptimizeResult', () => {
  it('rebuilds the session result from the saved plan', () => {
    const { saved, session } = optimized();
    const restored = restoredOptimizeResult(saved)!;
    expect(restored).not.toBeNull();
    expect(restored.goal).toBe(session.goal);
    expect(restored.policy.windows).toEqual(saved.strategy.result!.policy.windows);
    expect(restored.evaluations).toBe(0);
    expect(restored.projection.endTotalReal).toBeCloseTo(session.projection.endTotalReal, 0);
    expect(restored.metric).toBeCloseTo(session.metric, 0);
  });

  it('explains the same policy the session result did', () => {
    const { saved, session } = optimized();
    const plan = optimizerView(saved);
    expect(explainPolicy(plan, restoredOptimizeResult(saved)!).headline).toBe(explainPolicy(plan, session).headline);
  });

  it('is null when nothing current is shown', () => {
    const { saved } = optimized();
    expect(restoredOptimizeResult(fromFlat(planF_allTradCouple(), false))).toBeNull();
    expect(restoredOptimizeResult({ ...saved, strategy: { ...saved.strategy, active: 'manual' } })).toBeNull();
    const stale = { ...saved, strategy: { ...saved.strategy, optimizer: { ...saved.strategy.optimizer, goal: 'max-sustainable-spending' as const } } };
    expect(restoredOptimizeResult(stale)).toBeNull();
  });
});
