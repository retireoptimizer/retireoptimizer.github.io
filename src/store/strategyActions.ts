import * as Comlink from 'comlink';
import type { Plan, ConversionParams } from '../schemas/plan';
import type { SavedPlan, OptimizerStrategy, ConversionSettings } from '../schemas/savedPlan';
import type { OptimizeResult } from '../engine/optimizer';
import type { UserGoal } from '../engine/recommender';
import type { OptimizeWorkerOptions } from '../engine/worker';
import type { Engine, EngineResult } from '../engine/optimizeEngine';
import { optimizerView, applyResult } from '../engine/strategy/savedPlan';
import { getEngineWorker } from '../engine/workerClient';
import { engineOverride } from '../engine/engineOverride';
import { usePlanStore, type StrategySlot } from './usePlanStore';
import { useOptimizerStore } from './useOptimizerStore';
import { useWhatIfStore } from './useWhatIfStore';
import { useToastStore } from './useToastStore';
import { nothingToScale } from '../engine/fixedExpenses';

/** Monte Carlo robustness options. A run with these produces a preview, never a saved result. */
export type McRunOptions = Pick<OptimizeWorkerOptions, 'equityPct' | 'mcPosture' | 'mcSeed'>;

export interface RunOptimizerArgs {
  /** The saved plan, never a pending one, so results don't compound. Monte Carlo passes its
   *  simulated base (what-if applied) because its run is only a preview. */
  plan: SavedPlan;
  /** Defaults to the goal saved in the "Optimize for me" settings. */
  goal?: UserGoal;
  /** Optimizer settings to change for this run, e.g. from the rationale modal. Saved with the result. */
  patch?: Partial<OptimizerStrategy>;
  mc?: McRunOptions;
  onProgress?: (frac: number, message?: string) => void;
}

/** applied: saved to the plan. pending: waits for Apply / Discard. preview: Monte Carlo comparison. */
export type RunOutcome = { kind: 'applied' | 'pending' | 'preview'; goal: UserGoal; plan: SavedPlan; result: OptimizeResult };

export type OptimizeFn = (
  plan: Plan, goal: UserGoal, options: OptimizeWorkerOptions, onProgress?: (frac: number, message?: string) => void,
) => Promise<OptimizeResult>;

/** Goals that rewrite inputs (expenses, retirement age) wait for the user's Apply. */
export function applyRule(goal: UserGoal): 'applied' | 'pending' {
  return goal === 'max-sustainable-spending' || goal === 'min-retirement-age' ? 'pending' : 'applied';
}

/** The optimizer options of every app run (Monte Carlo runs add their own). */
const APP_RUN_OPTIONS: OptimizeWorkerOptions = { useNelderMead: true, thorough: true };

/** Pure core: runs the optimizer on the optimizer view and decides what the result is. No store access. */
export async function runOptimizerCore(optimize: OptimizeFn, args: RunOptimizerArgs): Promise<RunOutcome> {
  const goal = args.goal ?? args.plan.strategy.optimizer.goal;
  if (goal === 'max-sustainable-spending' && nothingToScale(args.plan.expenseStreams)) {
    throw new Error('Max Spending has nothing to adjust: every expense row is locked.');
  }
  const s = args.plan.strategy;
  const input: SavedPlan = { ...args.plan, strategy: { ...s, optimizer: { ...s.optimizer, ...args.patch, goal } } };
  const options: OptimizeWorkerOptions = args.mc
    ? { ...APP_RUN_OPTIONS, mcAware: true, ...args.mc }
    : { ...APP_RUN_OPTIONS };
  const result = await optimize(optimizerView(input), goal, options, args.onProgress);
  const plan = applyResult(input, result);
  return { kind: args.mc ? 'preview' : applyRule(goal), goal, plan, result };
}

/** Rationale-modal patches name flat plan fields; map them onto the optimizer settings. */
export function optimizerPatchFromFlat(patch: Partial<Plan>): Partial<OptimizerStrategy> {
  const out: Partial<OptimizerStrategy> = {};
  if (patch.conversion) {
    const { optimize, ...conversion } = patch.conversion;
    out.optimizerDecidesConversions = optimize ?? true;
    out.conversion = conversion;
  }
  if (patch.payTaxFromBrokerage !== undefined) out.payTaxFromBrokerage = patch.payTaxFromBrokerage;
  return out;
}

/** Saves an optimizer-produced plan and clears everything that described the old one. */
export function commitOptimizerPlan(plan: SavedPlan): void {
  usePlanStore.getState().applyOptimizerResult(plan);
  const opt = useOptimizerStore.getState();
  opt.setPendingPlan(null);
  opt.setPendingGoal(null);
  opt.setRobustnessPlan(null);
  opt.setRobustnessComparison(null);
  useWhatIfStore.getState().reset();
}

/** Declines a pending result. The goal pill goes back to the saved result's goal, so the pill
 *  and the charts agree again. With no saved result the pill keeps the user's pick. */
export function discardPending(): void {
  const opt = useOptimizerStore.getState();
  opt.setPendingPlan(null);
  opt.setPendingGoal(null);
  opt.setResult(null);
  const plan = usePlanStore.getState().plan;
  const savedGoal = plan.strategy.result?.goal;
  if (savedGoal && savedGoal !== plan.strategy.optimizer.goal) usePlanStore.getState().editOptimizer({ goal: savedGoal });
}

/** The worker call. `?optimizer=v1|v2` (dev / RC builds, `engineOverride`) picks the engine of a
 *  run that names none; those runs log the engine and wall time. */
const workerOptimize: OptimizeFn = async (plan, goal, options, onProgress) => {
  const engine = options.engine ?? engineOverride();
  if (!engine) return getEngineWorker().optimize(plan, goal, options, onProgress ? Comlink.proxy(onProgress) : undefined);
  const t0 = performance.now();
  const result = await getEngineWorker().optimize(plan, goal, { ...options, engine }, onProgress ? Comlink.proxy(onProgress) : undefined);
  console.info(`[optimizer] engine ${result.engine} · ${goal} · ${Math.round((performance.now() - t0) / 100) / 10} s`);
  return result;
};

/** The one way to run the optimizer. Every caller gets the same apply rule (see applyRule).
 *  A Monte Carlo run returns a preview and leaves the plan and pending result alone. */
export async function runOptimizer(args: RunOptimizerArgs, optimize: OptimizeFn = workerOptimize): Promise<RunOutcome> {
  const opt = useOptimizerStore.getState();
  opt.setRobustnessPlan(null);
  opt.setRobustnessComparison(null);
  const outcome = await runOptimizerCore(optimize, args);
  if (outcome.kind === 'preview') return outcome;
  if (outcome.result.conversionsDisabled) {
    useToastStore.getState().show('info', 'Conversions turned off. The optimizer found a higher balance without Roth conversions. Re-run any time to check again.');
  }
  opt.setResult(outcome.result);
  if (outcome.kind === 'applied') {
    commitOptimizerPlan(outcome.plan);
  } else {
    opt.setPendingPlan(outcome.plan);
    opt.setPendingGoal(outcome.goal);
    useWhatIfStore.getState().reset();
  }
  return outcome;
}

/** "Optimizer decides", or a conversion mode the user picks. */
export type ConversionChoice = 'optimizer' | ConversionParams['mode'];

/** The one write for a conversion choice, on every page. In "Optimize for me", picking a mode turns
 *  the optimizer's own search off; "Optimizer decides" turns it back on and leaves the remembered
 *  mode inert (the optimizer never reads it). "Set it myself" has no optimizer choice. */
export function chooseConversion(slot: StrategySlot, choice: ConversionChoice, extra?: Partial<ConversionSettings>): void {
  const store = usePlanStore.getState();
  if (slot === 'optimizer') {
    if (choice === 'optimizer') {
      store.editOptimizer({ optimizerDecidesConversions: true });
    } else {
      store.editOptimizer({ optimizerDecidesConversions: false });
      store.setConversion('optimizer', { ...extra, mode: choice });
    }
  } else if (choice !== 'optimizer') {
    store.setConversion('manual', { ...extra, mode: choice });
  }
}

/** Dev compare panel (§9.1, P6.2): the run `runOptimizer({ plan })` would make (saved goal, same
 *  input and options) on one engine; nothing is applied. */
export async function compareRun(
  plan: SavedPlan, engine: Engine, onProgress?: (frac: number, message?: string) => void,
): Promise<{ input: Plan; result: EngineResult; seconds: number }> {
  const input = optimizerView(plan);
  const t0 = performance.now();
  const result = await getEngineWorker().optimize(input, plan.strategy.optimizer.goal, { ...APP_RUN_OPTIONS, engine }, onProgress ? Comlink.proxy(onProgress) : undefined);
  return { input, result, seconds: (performance.now() - t0) / 1000 };
}

/** "Apply v2": a `compareRun` result through the normal `runOptimizer` path (same plan and goal, so
 *  the stored result stands in for the run). */
export const applyCompared = (plan: SavedPlan, result: OptimizeResult): Promise<RunOutcome> =>
  runOptimizer({ plan }, async () => result);
