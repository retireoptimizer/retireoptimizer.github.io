import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import { optimizeStrategy, type OptimizeOptions, type OptimizeResult } from '../optimizer';

/** Engines the scorecard can score (redesign-plan §4.5). Every engine is called with the app's
 *  options (Nelder-Mead + thorough), the setting users get from runOptimizer.
 *
 *  `codeHash` makes a cached result reusable only while the engine is unchanged: for v1 it covers
 *  optimizer.ts plus the bit-exact projection snapshot (any projection change moves it). Engines
 *  without a codeHash are never cached. */
export interface ScorecardEngine {
  id: string;
  optimize: (plan: Plan, goal: UserGoal) => OptimizeResult;
  codeHash?: () => string;
}

export const APP_OPTIONS: OptimizeOptions = { useNelderMead: true, thorough: true };

const fileHash = (...files: string[]) => {
  const h = createHash('sha256');
  for (const f of files) h.update(readFileSync(f));
  return h.digest('hex').slice(0, 16);
};

export const ENGINES: Record<string, ScorecardEngine> = {
  v1: {
    id: 'v1',
    optimize: (plan, goal) => optimizeStrategy(structuredClone(plan), goal, { ...APP_OPTIONS }),
    codeHash: () => fileHash('src/engine/optimizer.ts', 'src/engine/__regression__/bitExact.snap.json'),
  },
};

export function engineById(id: string): ScorecardEngine {
  const e = ENGINES[id];
  if (!e) throw new Error(`unknown scorecard engine "${id}" (known: ${Object.keys(ENGINES).join(', ')})`);
  return e;
}
