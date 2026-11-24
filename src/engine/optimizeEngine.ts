import type { Plan } from '../schemas/plan';
import type { UserGoal } from './recommender';
import { optimizeStrategy, type OptimizeOptions, type OptimizeResult } from './optimizer';
import { optimizerInput } from './strategy/optimizerInput';
import { loadHighs, type Highs } from './optimizer2/propose/lp/solve';
import { maxEnd } from './optimizer2/goals/maxEnd';
import { maxSpend } from './optimizer2/goals/maxSpend';
import { earliestRetire } from './optimizer2/goals/earliestRetire';
import { earliestRetireResult, maxEndResult, maxSpendResult } from './optimizer2/result';
import type { Certificate } from './optimizer2/certify';

/** The optimizer engine switch (redesign-plan §2, P4.5). v1 is `optimizeStrategy` in the frozen
 *  optimizer.ts, called unchanged; v2 is `optimizer2/`. `engine` is an internal option: never
 *  persisted, never in the plan or `optimizerKey`.
 *
 *  Loading and solving are split: `prepareEngine` loads HiGHS (async, lazy, D7) and `optimizeWith`
 *  is synchronous. v2 runs in process (seed improves on the calling thread); the browser improve
 *  pool is P6. v2 has no Monte Carlo refine yet, so an `mcAware` call runs on v1 and reports it. */

export type Engine = 'v1' | 'v2';

/** Rollback = set this back to 'v1' (§10). */
export const DEFAULT_ENGINE: Engine = 'v1';

export interface EngineOptions extends OptimizeOptions {
  engine?: Engine;
}

/** `engine` is the engine that produced the result (v1 when an `mcAware` v2 call fell back). */
export type EngineResult = OptimizeResult & { engine: Engine; certificate?: Certificate };

let highs: Highs | null = null;

/** The engine that runs for these options. */
export function resolveEngine(opts: Pick<EngineOptions, 'engine' | 'mcAware'> = {}): Engine {
  const engine = opts.engine ?? DEFAULT_ENGINE;
  return engine === 'v2' && opts.mcAware ? 'v1' : engine;
}

/** Load what `optimizeWith` needs for these options: HiGHS for v2 (once per runtime, through the
 *  registered loader), nothing for v1. */
export async function prepareEngine(opts: Pick<EngineOptions, 'engine' | 'mcAware'> = {}): Promise<void> {
  if (resolveEngine(opts) === 'v2' && !highs) highs = await loadHighs();
}

export function optimizeWith(livePlan: Plan, goal: UserGoal, opts: EngineOptions = {}): EngineResult {
  const { engine: _requested, ...v1Opts } = opts;
  void _requested;
  if (resolveEngine(opts) === 'v1') return { ...optimizeStrategy(livePlan, goal, v1Opts), engine: 'v1' };
  if (!highs) throw new Error('optimizeWith: v2 needs prepareEngine() first');
  const plan = optimizerInput(livePlan);
  const o = { highs, onProgress: opts.onProgress };
  const r = goal === 'max-sustainable-spending' ? maxSpendResult(goal, maxSpend(plan, o))
    : goal === 'min-retirement-age' ? earliestRetireResult(goal, earliestRetire(plan, o))
    : maxEndResult(goal, maxEnd(plan, o));
  return { ...r, engine: 'v2' };
}
