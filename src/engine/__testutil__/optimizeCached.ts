import type { OptimizeOptions, OptimizeResult } from '../optimizer';
import { optimizeWith, prepareEngine, type Engine } from '../optimizeEngine';
import { setHighsLoader } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import type { Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import { TEST_ENGINE } from './testEngine';

/** Memoized optimizer for tests, on `TEST_ENGINE` (`OPTIMIZER_ENGINE`, default v2) through the
 *  engine switch. v1 there is `optimizeStrategy` unchanged.
 *
 *  The optimizer is deterministic for a given (plan, goal, options) and costs seconds per call,
 *  while many tests assert different properties of the same result. The cache key is the full
 *  plan JSON, so a test that changes any field gets its own run. Every call returns a deep copy,
 *  so one test can't mutate another's result. The cache is module-level, so with Vitest's
 *  per-file isolation it is shared within a test file only.
 *
 *  Use `optimizeFresh` when the test itself is about determinism (two calls compared). */
const cache = new Map<string, OptimizeResult>();

if (TEST_ENGINE === 'v2') {
  setHighsLoader(nodeHighsLoader);
  await prepareEngine({ engine: 'v2' });
}

/** Options that default to off: `{ thorough: false }`, `{ useNelderMead: false }` and `{}` are the same call. */
const DEFAULT_OFF = ['useNelderMead', 'thorough', 'mcAware'] as const;

/** `engine` pins one engine for a test that is about that engine (e.g. `fidelity.v1`); default `TEST_ENGINE`. */
type TestOptions = Omit<OptimizeOptions, 'onProgress'> & { engine?: Engine };

/** One uncached run on `opts.engine ?? TEST_ENGINE` (an `mcAware` run falls back to v1, as in the app). */
export function optimizeFresh(plan: Plan, goal: UserGoal, opts: TestOptions = {}): OptimizeResult {
  const { engine: _ran, ...result } = optimizeWith(structuredClone(plan), goal, { ...opts, engine: opts.engine ?? TEST_ENGINE });
  void _ran;
  return result;
}

export function optimizeCached(plan: Plan, goal: UserGoal, opts: TestOptions = {}): OptimizeResult {
  if (opts.mcAware && opts.mcSeed === undefined) {
    throw new Error('optimizeCached: mcAware runs draw a random seed unless mcSeed is set');
  }
  const { engine = TEST_ENGINE, ...norm } = opts;
  for (const k of DEFAULT_OFF) if (!norm[k]) delete norm[k];
  const key = JSON.stringify([engine, goal, norm, plan]);
  let hit = cache.get(key);
  if (!hit) {
    hit = optimizeFresh(plan, goal, opts);
    cache.set(key, hit);
  }
  return structuredClone(hit);
}
