import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import { optimizeStrategy, type OptimizeOptions, type OptimizeResult } from '../optimizer';
import { crudeOptimize, type CrudeResult } from './crude/crude';
import type { ScoreOptions } from './metrics';
import { certificateInfo, v2Optimize, v2Setup, type V2Result } from './v2';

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
  /** Engine-specific diagnostics copied into the record's `info` (absent for v1). */
  info?: (r: OptimizeResult) => Record<string, number>;
  /** Per-engine overrides of the set's score options (e.g. skip checks a phase doesn't use). */
  scoreOptions?: Partial<ScoreOptions>;
  /** Async preparation before the first run (e.g. loading HiGHS); `optimize` stays synchronous. */
  setup?: () => Promise<void>;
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
  // Phase 1 yardstick (redesign-plan §5): fixed seeds + the audit's moves, test-only.
  crude: {
    id: 'crude',
    optimize: (plan, goal) => crudeOptimize(structuredClone(plan), goal),
    codeHash: () => fileHash(
      'src/engine/__scorecard__/crude/crude.ts', 'src/engine/__scorecard__/crude/solve.ts',
      'src/engine/__scorecard__/resultFromPolicy.ts', 'src/engine/optimizer2/result.ts', 'src/engine/audit/optimalityAudit.ts',
      'src/engine/__regression__/bitExact.snap.json',
    ),
    info: (r) => ({ ...(r as CrudeResult).crude }),
    // Phase 1 decides on quality only: no stability re-runs and no verifier of crude's own result
    // (together ~85% of its scorecard cost).
    scoreOptions: { stability: false, verify: false },
  },
  // P1.3 (§0.7 2026-11-05): crude + v1's screens as seeds, 3× the audit budget. Run on Phase 1's
  // losing runs only (SCORECARD_ONLY).
  crudeplus: {
    id: 'crudeplus',
    optimize: (plan, goal) => crudeOptimize(structuredClone(plan), goal, { plus: true, auditBudget: 60_000 }),
    codeHash: () => fileHash(
      'src/engine/__scorecard__/crude/crude.ts', 'src/engine/__scorecard__/crude/solve.ts',
      'src/engine/__scorecard__/crude/plusSeeds.ts',
      'src/engine/__scorecard__/resultFromPolicy.ts', 'src/engine/optimizer2/result.ts', 'src/engine/audit/optimalityAudit.ts',
      'src/engine/__regression__/bitExact.snap.json',
    ),
    info: (r) => ({ ...(r as CrudeResult).crude }),
    scoreOptions: { stability: false, verify: false },
  },
  // P3.3: v2 = LP proposal + crude+ seeds → moves (core/solve.ts); goals/ for Max Spending and Earliest Retire (P4.1–P4.2). Not
  // cached: the solve spans optimizer2/ and the LP model, too many files to hash reliably.
  v2: {
    id: 'v2',
    optimize: (plan, goal) => v2Optimize(structuredClone(plan), goal),
    setup: v2Setup,
    info: (r) => ({ ...(r as V2Result).v2, ...certificateInfo((r as V2Result).certificate) }),
    // SCORECARD_V2_VERIFY=1 (P5.7): run the verifier at its default options for G4 / G5.
    scoreOptions: { stability: false, verify: process.env.SCORECARD_V2_VERIFY === '1' ? {} : false },
  },
};

export function engineById(id: string): ScorecardEngine {
  const e = ENGINES[id];
  if (!e) throw new Error(`unknown scorecard engine "${id}" (known: ${Object.keys(ENGINES).join(', ')})`);
  return e;
}
