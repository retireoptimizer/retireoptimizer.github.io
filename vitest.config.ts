import { defineConfig, configDefaults } from 'vitest/config';

/** Test tiers (see CLAUDE.md "Testing workflow"):
 *   - `fast` — everything that doesn't run the optimizer. Seconds. Run after every change.
 *   - `opt`  — files that call `optimizeStrategy`. Minutes. Run when optimizer-area code changes.
 *  `pnpm test` runs both; `pnpm test:fast` / `pnpm test:opt` run one.
 *
 *  Heavy suites are opt-in via `pnpm test:heavy`:
 *   - `__study__/` — the conversion-algorithm comparison study. Research output
 *     (console tables, no assertions), not a regression check.
 *   - `__benchmarks__/` — optimality-gap benchmark, run on demand.
 *  Both run multi-minute optimizer sweeps. */
const HEAVY = process.env.HEAVY === '1';

const OPT_FILES = [
  'src/engine/optimizer.test.ts',
  'src/engine/optimizer.conversionGate.test.ts',
  'src/engine/optimizer.isolation.test.ts',
  'src/engine/optimizer.smoke.test.ts',
  'src/engine/optimizer.swl.test.ts',
  'src/engine/applyOptimizerResult.test.ts',
  'src/engine/conversionBenefit.test.ts',
  'src/engine/strategy/frozenSettings.test.ts',
  'src/engine/strategy/savedRoundTrip.test.ts',
  'src/engine/__regression__/optimizerSnapshot.test.ts',
  'src/engine/qcd.optimizer.test.ts',
  'src/engine/hsa.optimizer.test.ts',
  'src/engine/tips.optimizer.test.ts',
  'src/engine/audit/optimizerAudit.test.ts',
  'src/engine/optimizer2/propose/lp/fidelity.v1.test.ts',
  'src/engine/optimizer2/optimizer2.test.ts',
  'src/engine/optimizer2/optimizer2.goals.test.ts',
  'src/engine/optimizer2/earlyWithdrawals.goals.test.ts',
  'src/engine/optimizer2/lockedExpenses.goals.test.ts',
  'src/engine/optimizer2/unfunded.goals.test.ts',
  'src/engine/__scorecard__/improvePool.test.ts',
  'src/engine/optimizeEngine.test.ts',
  'src/engine/rollover.optimizer.test.ts',
  'src/engine/__scorecard__/coreRatchet.me1.test.ts',
  'src/engine/__scorecard__/coreRatchet.me2.test.ts',
  'src/engine/__scorecard__/coreRatchet.me3.test.ts',
  'src/engine/__scorecard__/coreRatchet.mix.test.ts',
  // Explanation gate: no optimizer runs, but ~10 s of projections over the stored scorecard results.
  'src/engine/audit/explanationGate.test.ts',
];

const HEAVY_EXCLUDE = HEAVY ? [] : ['src/engine/__study__/**'];

export default defineConfig({
  test: {
    // Engine tests are pure computation, so node is the default — booting jsdom for
    // all ~28 files cost more than the assertions did. The two DOM-dependent files
    // opt back in with an `@vitest-environment jsdom` docblock.
    environment: 'node',
    globals: true,
    // `FIREOPT_FAKE_NOW` (test:*:2027) fakes Date for every file; a no-op when unset.
    setupFiles: ['src/test/clockOverride.ts'],
    pool: 'threads',
    projects: [
      {
        extends: true,
        test: {
          name: 'fast',
          include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'tests/**/*.test.ts'],
          exclude: [...configDefaults.exclude, ...OPT_FILES, 'src/engine/__study__/**'],
          // The 5 s default is wall clock: a 2 s solver test (moves.test.ts audit
          // reproduction, crude.test.ts) runs 6-10 s with one file per core plus
          // desktop load, and timed out. Speed is kept by OPT_FILES and budgets, not here.
          testTimeout: 30_000,
        },
      },
      {
        extends: true,
        test: {
          name: 'opt',
          include: [
            ...OPT_FILES,
            ...(HEAVY ? ['src/engine/__study__/**/*.test.ts', 'src/**/__benchmarks__/*.bench.ts'] : []),
          ],
          exclude: [...configDefaults.exclude, ...HEAVY_EXCLUDE],
        },
      },
    ],
  },
});
