import type { Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import type { OptimizeResult } from '../optimizer';
import { optimizerInput } from '../strategy/optimizerInput';
import { solve, solveParallel, type ImproveRunner, type SolveOptions, type SolveResult } from '../optimizer2/core/solve';
import { loadHighs, setHighsLoader, type Highs } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import { maxSpend, maxSpendParallel, type MaxSpendResult, type ProbeSource } from '../optimizer2/goals/maxSpend';
import { resultFromPolicy } from './resultFromPolicy';

/** Scorecard adapter for v2 (P3.3): `core/solve` on `optimizerInput(plan)` for Max End,
 *  `goals/maxSpend` for Max Spending (P4.1); Earliest Retire until P4.2. No canonicalize yet
 *  (P4.3), so the shipped policy is the best candidate as found. HiGHS is loaded once per worker
 *  by `v2Setup`. */

/** Where the best candidate came from (`V2Info.source`): Max End, then Max Spending's probe sources. */
export const SOURCES = ['seed', 'improved-seed', 'lp', 'improved-lp'] as const;
export const SPEND_SOURCES: readonly ProbeSource[] = ['seed', 'lp', 'probe', 'final', 'guard', 'fallback'];

/** Max Spending: `source` indexes SPEND_SOURCES, `secImproveLp` is the engine bracket's seconds and
 *  `candidates` the number of engine probes. */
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
  if (goal !== 'max-end-balance' && goal !== 'max-sustainable-spending') throw new Error(`v2: ${goal} not implemented until Phase 4`);
  if (!highs) throw new Error('v2: call v2Setup() first');
  return { plan: optimizerInput(livePlan), highs };
}

export function v2Optimize(livePlan: Plan, goal: UserGoal, opts: Omit<SolveOptions, 'highs'> = {}): V2Result {
  const { plan, highs: h } = prepare(livePlan, goal);
  if (goal === 'max-sustainable-spending') return spendResult(goal, maxSpend(plan, { highs: h, solve: opts }));
  return toResult(plan, goal, solve(plan, { ...opts, highs: h }));
}

/** `v2Optimize` with the seed improves on a worker pool (`improvePool.ts`); same result. */
export async function v2OptimizeParallel(livePlan: Plan, goal: UserGoal, runner: ImproveRunner, opts: Omit<SolveOptions, 'highs'> = {}): Promise<V2Result> {
  const { plan, highs: h } = prepare(livePlan, goal);
  if (goal === 'max-sustainable-spending') return spendResult(goal, await maxSpendParallel(plan, runner, { highs: h, solve: opts }));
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

function spendResult(goal: UserGoal, m: MaxSpendResult): V2Result {
  const r = resultFromPolicy(m.evalPlan, m.windows, goal, { evaluations: m.evaluations, recommendedAnnualSpend: m.spend, solvedSpendingMultiplier: m.multiplier });
  return {
    ...r,
    headline: m.headline,
    headlineLabel: m.headlineLabel,
    legacyTargetTaxAdjReal: m.legacyTargetTaxAdjReal,
    achievedLegacyTaxAdjReal: m.achievedLegacyTaxAdjReal,
    v2: {
      source: SPEND_SOURCES.indexOf(m.source), lpRan: m.lp.ran ? 1 : 0, lpPasses: m.lp.passes ?? 0, lpBestPass: 0,
      secSeeds: m.seconds.seeds, secLp: m.seconds.lp, secImproveLp: m.seconds.bracket, candidates: m.probes.length,
    },
  };
}
