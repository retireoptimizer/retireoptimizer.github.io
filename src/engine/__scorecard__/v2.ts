import type { Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import type { OptimizeResult } from '../optimizer';
import { optimizerInput } from '../strategy/optimizerInput';
import { solve, solveParallel, type ImproveRunner, type SolveOptions, type SolveResult } from '../optimizer2/core/solve';
import { loadHighs, setHighsLoader, type Highs } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import { resultFromPolicy } from './resultFromPolicy';

/** Scorecard adapter for v2 (P3.3): `core/solve` on `optimizerInput(plan)`, Max End only until
 *  Phase 4 adds the outer goals. No canonicalize yet (P4.3), so the shipped policy is the solve's
 *  best candidate as found. HiGHS is loaded once per worker by `v2Setup`. */

/** Where the best candidate came from (`V2Info.source`). */
export const SOURCES = ['seed', 'improved-seed', 'lp', 'improved-lp'] as const;

export interface V2Info {
  source: number; lpRan: number; lpPasses: number; lpBestPass: number;
  secSeeds: number; secLp: number; secImproveLp: number; candidates: number;
}
export type V2Result = OptimizeResult & { v2: V2Info };

let highs: Highs | null = null;

export async function v2Setup(): Promise<void> {
  if (highs) return;
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
}

function prepare(livePlan: Plan, goal: UserGoal): { plan: Plan; highs: Highs } {
  if (goal !== 'max-end-balance') throw new Error(`v2: ${goal} not implemented until Phase 4`);
  if (!highs) throw new Error('v2: call v2Setup() first');
  return { plan: optimizerInput(livePlan), highs };
}

export function v2Optimize(livePlan: Plan, goal: UserGoal, opts: Omit<SolveOptions, 'highs'> = {}): V2Result {
  const { plan, highs: h } = prepare(livePlan, goal);
  return toResult(plan, goal, solve(plan, { ...opts, highs: h }));
}

/** `v2Optimize` with the seed improves on a worker pool (`improvePool.ts`); same result. */
export async function v2OptimizeParallel(livePlan: Plan, goal: UserGoal, runner: ImproveRunner, opts: Omit<SolveOptions, 'highs'> = {}): Promise<V2Result> {
  const { plan, highs: h } = prepare(livePlan, goal);
  return toResult(plan, goal, await solveParallel(plan, runner, { ...opts, highs: h }));
}

function toResult(plan: Plan, goal: UserGoal, s: SolveResult): V2Result {
  const src = s.best.source;
  const source = src === 'improved:lp' ? 3 : src === 'lp' ? 2 : src.startsWith('improved:') ? 1 : 0;
  const r = resultFromPolicy(plan, s.best.windows, goal, { evaluations: s.evaluations });
  return {
    ...r,
    v2: {
      source, lpRan: s.lp.ran ? 1 : 0, lpPasses: s.lp.passes ?? 0, lpBestPass: s.lp.bestPass ?? 0,
      secSeeds: s.seconds.seeds, secLp: s.seconds.lp, secImproveLp: s.seconds.improveLp, candidates: s.candidates.length,
    },
  };
}
