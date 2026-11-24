import type { Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import type { OptimizeResult } from '../optimizer';
import { optimizerInput } from '../strategy/optimizerInput';
import type { ImproveRunner, SolveOptions } from '../optimizer2/core/solve';
import { loadHighs, setHighsLoader, type Highs } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import { maxSpend, maxSpendParallel, type MaxSpendResult, type ProbeSource } from '../optimizer2/goals/maxSpend';
import { earliestRetire, earliestRetireParallel, type EarliestRetireResult } from '../optimizer2/goals/earliestRetire';
import { maxEnd, maxEndParallel, type MaxEndResult } from '../optimizer2/goals/maxEnd';
import { compact } from '../optimizer2/canonicalize';
import type { Certificate } from '../optimizer2/certify';
import type { BlendWindow } from '../blendPolicy';
import { resultFromPolicy } from './resultFromPolicy';

/** Scorecard adapter for v2: `goals/maxEnd` on `optimizerInput(plan)` for Max End (P4.3),
 *  `goals/maxSpend` for Max Spending (P4.1), `goals/earliestRetire` for Earliest Retire (P4.2). Each
 *  goal ships its canonical policy (P4.3): `policy` compacted, `perYearPolicy` one window per year.
 *  HiGHS is loaded once per worker by `v2Setup`. */

/** Where the best candidate came from (`V2Info.source`): Max End, then Max Spending's probe sources. */
export const SOURCES = ['seed', 'improved-seed', 'lp', 'improved-lp'] as const;
export const SPEND_SOURCES: readonly ProbeSource[] = ['seed', 'lp', 'probe', 'final', 'guard', 'fallback'];
export const RETIRE_SOURCES: ReadonlyArray<EarliestRetireResult['source']> = ['walk', 'solve'];

/** Max Spending: `source` indexes SPEND_SOURCES, `secImproveLp` is the engine bracket's seconds and
 *  `candidates` the number of engine probes. Earliest Retire: `source` indexes RETIRE_SOURCES,
 *  `secSeeds` is the age walk's seconds, `secImproveLp` the final solve's and `candidates` the ages
 *  settled. */
export interface V2Info {
  source: number; lpRan: number; lpPasses: number; lpBestPass: number;
  secSeeds: number; secLp: number; secImproveLp: number; candidates: number;
}
/** `certificate` is §2's diagnostic field (P4.4), carried here until the engine switch (P4.5):
 *  `OptimizeResult` lives in the frozen optimizer.ts. */
export type V2Result = OptimizeResult & { v2: V2Info; certificate: Certificate };

/** The certificate as scorecard `info` numbers (`cert*`; `certLpBound` only when defined). */
export const certificateInfo = (c: Certificate): Record<string, number> => ({
  ...(c.lpBound != null ? { certLpBound: c.lpBound } : {}),
  certGap: c.gapBound, certInversions: c.inversions, certFloorMargin: c.floorMargin, certSeedSpread: c.seedSpread,
});

let highs: Highs | null = null;

export async function v2Setup(): Promise<void> {
  if (highs) return;
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
}

function prepare(livePlan: Plan): { plan: Plan; highs: Highs } {
  if (!highs) throw new Error('v2: call v2Setup() first');
  return { plan: optimizerInput(livePlan), highs };
}

export function v2Optimize(livePlan: Plan, goal: UserGoal, opts: Omit<SolveOptions, 'highs'> = {}): V2Result {
  const { plan, highs: h } = prepare(livePlan);
  if (goal === 'max-sustainable-spending') return spendResult(goal, maxSpend(plan, { highs: h, solve: opts }));
  if (goal === 'min-retirement-age') return retireResult(goal, earliestRetire(plan, { highs: h, solve: opts }));
  return toResult(goal, maxEnd(plan, { highs: h, solve: opts }));
}

/** `v2Optimize` with the seed improves on a worker pool (`improvePool.ts`); same result. */
export async function v2OptimizeParallel(livePlan: Plan, goal: UserGoal, runner: ImproveRunner, opts: Omit<SolveOptions, 'highs'> = {}): Promise<V2Result> {
  const { plan, highs: h } = prepare(livePlan);
  if (goal === 'max-sustainable-spending') return spendResult(goal, await maxSpendParallel(plan, runner, { highs: h, solve: opts }));
  if (goal === 'min-retirement-age') return retireResult(goal, await earliestRetireParallel(plan, runner, { highs: h, solve: opts }));
  return toResult(goal, await maxEndParallel(plan, runner, { highs: h, solve: opts }));
}

/** `resultFromPolicy` with the shipped policy compacted (v1's `packageResult`). */
function packaged(evalPlan: Plan, windows: BlendWindow[], goal: UserGoal, extras: Parameters<typeof resultFromPolicy>[3]): OptimizeResult {
  const r = resultFromPolicy(evalPlan, windows, goal, extras);
  return { ...r, policy: { ...r.policy, windows: compact(windows) } };
}

function toResult(goal: UserGoal, m: MaxEndResult): V2Result {
  const s = m.solve;
  const src = s.best.source;
  const source = src === 'improved:lp' ? 3 : src === 'lp' ? 2 : src.startsWith('improved:') ? 1 : 0;
  const r = packaged(m.evalPlan, m.windows, goal, { evaluations: m.evaluations });
  return {
    ...r,
    certificate: m.certificate,
    conversionsDisabled: m.conversionsDisabled,
    conversionBaselineMetric: m.conversionBaselineMetric,
    conversionBaselinePolicy: m.conversionBaselineWindows
      ? { windows: compact(m.conversionBaselineWindows), source: 'optimizer', goal: 'max-end-balance' }
      : undefined,
    v2: {
      source, lpRan: s.lp.ran ? 1 : 0, lpPasses: s.lp.passes ?? 0, lpBestPass: s.lp.bestPass ?? 0,
      secSeeds: s.seconds.seeds, secLp: s.seconds.lp, secImproveLp: s.seconds.improveLp, candidates: s.candidates.length,
    },
  };
}

function spendResult(goal: UserGoal, m: MaxSpendResult): V2Result {
  const r = packaged(m.evalPlan, m.windows, goal, { evaluations: m.evaluations, recommendedAnnualSpend: m.spend, solvedSpendingMultiplier: m.multiplier });
  return {
    ...r,
    headline: m.headline,
    headlineLabel: m.headlineLabel,
    certificate: m.certificate,
    legacyTargetTaxAdjReal: m.legacyTargetTaxAdjReal,
    achievedLegacyTaxAdjReal: m.achievedLegacyTaxAdjReal,
    v2: {
      source: SPEND_SOURCES.indexOf(m.source), lpRan: m.lp.ran ? 1 : 0, lpPasses: m.lp.passes ?? 0, lpBestPass: 0,
      secSeeds: m.seconds.seeds, secLp: m.seconds.lp, secImproveLp: m.seconds.bracket, candidates: m.probes.length,
    },
  };
}

function retireResult(goal: UserGoal, m: EarliestRetireResult): V2Result {
  const r = packaged(m.evalPlan, m.windows, goal, { evaluations: m.evaluations, solvedRetirementAge: m.age });
  return {
    ...r,
    headline: m.headline,
    headlineLabel: m.headlineLabel,
    certificate: m.certificate,
    v2: {
      source: RETIRE_SOURCES.indexOf(m.source), lpRan: m.lp.ran ? 1 : 0, lpPasses: m.lp.passes ?? 0, lpBestPass: m.lp.bestPass ?? 0,
      secSeeds: m.seconds.walk, secLp: m.lp.seconds, secImproveLp: m.seconds.solve, candidates: m.ages.length,
    },
  };
}
