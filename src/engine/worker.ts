/// <reference lib="webworker" />
import * as Comlink from 'comlink';
import type { Plan } from '../schemas/plan';
import { runMonteCarlo, runHistoricalSweep, type MonteCarloOptions, type MonteCarloResult, type HistoricalSweepResult } from './monteCarlo';
import { optimizeWith, optimizeWithParallel, prepareEngine, resolveEngine, type Engine, type EngineOptions, type EngineResult } from './optimizeEngine';
import { previewAllPresets, type PresetPreviewResult } from './presetPreview';
import type { UserGoal } from './recommender';
import type { OptimizeResult } from './optimizer';
import type { VerifyResult } from './__scorecard__/verifier/verify';
import { loadHighs, setHighsLoader, solveLp } from './optimizer2/propose/lp/solve';
import { browserHighsLoader } from './optimizer2/propose/lp/highsBrowser';
import { createBrowserPool, poolSize, type BrowserPool } from './optimizer2/pool/browserPool';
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
  /** v2 on the improve pool (P6.1a, internal). Absent = true; false runs v2 in process (same
   *  result; dev timing / equality checks). */
  pool?: boolean;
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
  /** Dev compare panel (P6.2): the scorecard's independent verifier (`verifyResult`, its defaults) on
   *  a result, against the plan it was optimized on. */
  verify(plan: Plan, result: OptimizeResult): Promise<VerifyResult>;
  /** Page base URL for worker-loaded assets (a blob-URL worker can't resolve relative URLs). */
  configureAssets(baseUrl: string): void;
  /** Diagnostic: load HiGHS and solve a 2-variable LP (max 3x + 2y → 11 at x = 3, y = 1). */
  lpSmoke(): Promise<{ status: string; objective: number | null; seconds: number }>;
}

let assetBase: string | null = null;
setHighsLoader(browserHighsLoader(highsGlueUrl, highsWasmUrl, () => assetBase ?? self.location.href));

/** The improve pool, created on the first v2 run and kept (`null`: none, run in process). */
let pool: BrowserPool | null | undefined;
function improvePool(): BrowserPool | null {
  if (pool === undefined) {
    try {
      pool = createBrowserPool(poolSize(self.navigator.hardwareConcurrency), assetBase ?? self.location.href);
    } catch (err) {
      console.warn('[engine] improve pool unavailable, v2 runs in process:', err);
      pool = null;
    }
  }
  return pool;
}

/** v2 on the pool when there is one; a pool failure falls back to in process for this and later
 *  runs (the result is the same either way). */
async function optimizeV2(plan: Plan, goal: UserGoal, opts: EngineOptions, usePool: boolean): Promise<EngineResult> {
  const p = usePool ? improvePool() : null;
  if (!p) return optimizeWith(plan, goal, opts);
  try {
    return await optimizeWithParallel(plan, goal, opts, p.runner);
  } catch (err) {
    console.error('[engine] improve pool failed, re-running in process:', err);
    p.dispose();
    pool = null;
    return optimizeWith(plan, goal, opts);
  }
}

const api: EngineWorkerAPI = {
  monteCarlo(plan, opts) {
    return runMonteCarlo(plan, opts);
  },
  historicalSweep(plan, opts) {
    return runHistoricalSweep(plan, opts);
  },
  async optimize(plan, goal, options, onProgress) {
    await prepareEngine(options ?? {});
    const opts: EngineOptions = {
      engine: options?.engine,
      useNelderMead: options?.useNelderMead,
      thorough: options?.thorough,
      mcAware: options?.mcAware,
      equityPct: options?.equityPct,
      mcPosture: options?.mcPosture,
      mcSeed: options?.mcSeed,
      onProgress: onProgress ? (frac, msg) => onProgress(frac, msg) : undefined,
    };
    return resolveEngine(opts) === 'v2' ? optimizeV2(plan, goal, opts, options?.pool !== false) : optimizeWith(plan, goal, opts);
  },
  previewPresets(plan) {
    return previewAllPresets(plan);
  },
  async verify(plan, result) {
    const { verifyResult } = await import('./__scorecard__/verifier/verify');
    return verifyResult(plan, result);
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
