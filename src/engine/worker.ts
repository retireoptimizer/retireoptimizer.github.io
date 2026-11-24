/// <reference lib="webworker" />
import * as Comlink from 'comlink';
import type { Plan } from '../schemas/plan';
import { runMonteCarlo, runHistoricalSweep, type MonteCarloOptions, type MonteCarloResult, type HistoricalSweepResult } from './monteCarlo';
import { optimizeWith, prepareEngine, type Engine, type EngineResult } from './optimizeEngine';
import { previewAllPresets, type PresetPreviewResult } from './presetPreview';
import type { UserGoal } from './recommender';
import { loadHighs, setHighsLoader, solveLp } from './optimizer2/propose/lp/solve';
import { browserHighsLoader } from './optimizer2/propose/lp/highsBrowser';
// Asset URLs only: the HiGHS glue and wasm are fetched on the first LP solve, never bundled here.
import highsGlueUrl from 'highs?url';
import highsWasmUrl from 'highs/runtime?url';

export interface OptimizeWorkerOptions {
  useNelderMead?: boolean;
  thorough?: boolean;
  mcAware?: boolean;
  equityPct?: number;
  mcPosture?: 'floor' | 'balanced' | 'growth';
  /** Fixed seed for the optimizer's bootstrap paths. Pass the same value across posture runs so
   *  all three are searched against identical market histories. */
  mcSeed?: number;
  /** Optimizer engine (P4.5, internal). Absent = `DEFAULT_ENGINE`. */
  engine?: Engine;
}

export interface EngineWorkerAPI {
  monteCarlo(plan: Plan, opts?: MonteCarloOptions): MonteCarloResult;
  historicalSweep(plan: Plan, opts?: { equityPct?: number }): HistoricalSweepResult;
  optimize(
    plan: Plan,
    goal: UserGoal,
    options?: OptimizeWorkerOptions,
    onProgress?: (frac: number, message?: string) => void,
  ): Promise<EngineResult>;
  previewPresets(plan: Plan): PresetPreviewResult;
  /** Page base URL for worker-loaded assets (a blob-URL worker can't resolve relative URLs). */
  configureAssets(baseUrl: string): void;
  /** Diagnostic: load HiGHS and solve a 2-variable LP (max 3x + 2y → 11 at x = 3, y = 1). */
  lpSmoke(): Promise<{ status: string; objective: number | null; seconds: number }>;
}

let assetBase: string | null = null;
setHighsLoader(browserHighsLoader(highsGlueUrl, highsWasmUrl, () => assetBase ?? self.location.href));

const api: EngineWorkerAPI = {
  monteCarlo(plan, opts) {
    return runMonteCarlo(plan, opts);
  },
  historicalSweep(plan, opts) {
    return runHistoricalSweep(plan, opts);
  },
  async optimize(plan, goal, options, onProgress) {
    await prepareEngine(options ?? {});
    return optimizeWith(plan, goal, {
      engine: options?.engine,
      useNelderMead: options?.useNelderMead,
      thorough: options?.thorough,
      mcAware: options?.mcAware,
      equityPct: options?.equityPct,
      mcPosture: options?.mcPosture,
      mcSeed: options?.mcSeed,
      onProgress: onProgress ? (frac, msg) => onProgress(frac, msg) : undefined,
    });
  },
  previewPresets(plan) {
    return previewAllPresets(plan);
  },
  configureAssets(baseUrl) {
    assetBase = baseUrl;
  },
  async lpSmoke() {
    const highs = await loadHighs();
    const r = solveLp(highs, 'Maximize\n obj: 3 x + 2 y\nSubject To\n c1: x + y <= 4\n c2: x + 3 y <= 6\nBounds\n x <= 3\nEnd\n');
    return { status: r.status, objective: r.objective, seconds: r.seconds };
  },
};

Comlink.expose(api);
