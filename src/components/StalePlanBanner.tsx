import { useState } from 'react';
import { usePlanStore } from '../store/usePlanStore';
import { useOptimizerStore } from '../store/useOptimizerStore';
import { runOptimizer, applyRule } from '../store/strategyActions';
import { planStatus, resultYear, staleReason } from '../engine/strategy/savedPlan';
import { asOfYear } from '../engine/asOf';
import { GOAL_LABELS } from '../engine/goalLabels';
import OptimizingLabel from './OptimizingLabel';

/**
 * Non-blocking notice for result pages when the plan's facts, "Optimize for me" settings, or
 * selected goal changed after the optimizer ran, or the result was made under an earlier tax year
 * (2027 law-year plan, D5). The page keeps rendering the current facts under the earlier strategy.
 */
export default function StalePlanBanner() {
  const plan = usePlanStore((s) => s.plan);
  const pendingPlan = useOptimizerStore((s) => s.pendingPlan);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (pendingPlan !== null || planStatus(plan) !== 'stale') return null;
  const result = plan.strategy.result!;
  // Re-optimize runs the selected goal, like StrategyChooser; the old result's goal is only for the copy.
  const goal = plan.strategy.optimizer.goal;
  const reason = staleReason(plan);
  const oldLabel = GOAL_LABELS[result.goal] ?? result.goal;
  const newLabel = GOAL_LABELS[goal] ?? goal;

  const reoptimize = async () => {
    setProgress(0);
    setError(null);
    try {
      await runOptimizer({ plan, onProgress: (frac) => setProgress(frac) });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setProgress(null);
    }
  };

  const running = progress !== null;
  return (
    <div style={{
      background: '#fff8e1', border: '1px solid #f59e0b', borderRadius: 8,
      padding: '10px 14px', margin: '12px 24px 0', color: '#78350f',
      display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
    }}>
      <span style={{ fontSize: 16 }}>⚠</span>
      <div style={{ flex: 1, minWidth: 240, fontSize: 13, lineHeight: 1.5 }}>
        {reason === 'year' ? (
          <>
            <strong>Optimized for {resultYear(result)}.</strong>{' '}
            The results below still use the strategy picked under {resultYear(result)} tax law and ages.
            Re-optimize for {asOfYear()} tax law and ages.
          </>
        ) : reason === 'inputs-goal' ? (
          <>
            <strong>Your plan and goal changed after the optimizer ran.</strong>{' '}
            The results below still use the strategy picked earlier for {oldLabel}.
            Re-optimize to pick one for {newLabel} and your plan as it is now.
          </>
        ) : reason === 'goal' ? (
          <>
            <strong>Your goal changed after the optimizer ran.</strong>{' '}
            The results below still use the strategy picked for {oldLabel}.
            Re-optimize to pick one for {newLabel}.
          </>
        ) : (
          <>
            <strong>Your plan changed after the optimizer ran.</strong>{' '}
            The results below still use the strategy the optimizer picked earlier.
            Re-optimize to pick a strategy for your plan as it is now.
          </>
        )}
        {applyRule(goal) === 'pending' && (
          <> {newLabel} changes your inputs, so its result waits for you to apply it on the Dashboard.</>
        )}
        {error && <div style={{ color: '#c0392b', marginTop: 4 }}>Re-optimize failed: {error}</div>}
      </div>
      <button className="btn btn-gold" onClick={reoptimize} disabled={running}>
        {running ? <OptimizingLabel progress={progress} /> : 'Re-optimize'}
      </button>
    </div>
  );
}
