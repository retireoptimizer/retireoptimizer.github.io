We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* Phase 5 closed 2026-11-28: P5.8 ✅ `2323e9f`, P5.9 ✅ `0265f43` + `c222c65`, P5.10 ✅ (option A `657e719`, ratchet me1 `ea76637`, baseline scheduling `b4f4614`, D3 re-time `a717ea1`, close-out `4617c58`). Phase 5 exit: `test:opt:engines` alone, both engines green (see the 2026-11-28 (9) row of §0.6).
* P5.10 in short (`phase5-g4.md` § P5.10, three parts):
  * Step 4b in `core/solve.ts` (`SolveOptions.secondReference`, Max End main solve only): one LP pass from the 2nd-best improved seed, run beside the main chain on the pool's `passes` runner (worker 0, HiGHS loaded in the worker), adopted only beyond canonicalize's budget. Max End full: 0 worse, 11 better.
  * D3 (your call option 1): `maxEndParallel` starts the no-conversion baseline solve on the pool's `solve` runner (worker 1) once the main solve's seed improves return; speculative, discarded when the trigger (lifetime conversion > $1,000) is false; output identical (`improvePool.test.ts` `maxEndParallel`). ME per-run median 1.09× → 1.01×; **D3 amended for Max End to ≤ 1.02×** (your call; §0.3, §0.7 2026-11-28; `gates.ts` `D3_MEDIAN_MAX_END`).
  * Core with starts + nudges (`v2-core.json` 2026-11-28): G4 11/12 (F-owned $2.7K), G6 11/12 (K-owned +$0.6K: §0.5 residual), G7 8/12, G5 / G8 / G-C ✅.
* Already decided: D13 (G10: `mcAware` falls back to v1 at Release N), D14 (order P6.1 → P6.1a → P6.2 → P6.3 → P6.4).

This session: Phase 6 (§9), starting at P6.1

1. Start of session: read `redesign-plan.md` §0 (§0.1, the P6.x rows, D3 / D13 / D14 in §0.3, the 2026-11-28 rows of §0.6 and §0.7), §9 (all), §2, `CLAUDE.md`, and src/engine/workerClient.ts, worker.ts, optimizeEngine.ts, `optimizer2/propose/lp/highsBrowser.ts`, `optimizer2/goals/maxEnd.ts` (`maxEndParallel`, `speculativeBaseline`), `optimizer2/core/solve.ts` (`ImproveRunner`, `PassRunner`, `SolveRunner`), `__scorecard__/improvePool.ts` and `improveWorker.ts` (the Node pool to mirror). Run `git status` and `git log --oneline -10`; confirm the tracker matches the last commits. Fix the tracker first if not.
2. **P6.1** `?optimizer=v1|v2` switch (§9.1): read in `workerClient.ts` (or its caller), passed as `opts.engine` through the worker to `optimizeWith`. Not persisted, not in the plan, not in `optimizerKey`; honoured only when `import.meta.env.DEV` or the release-candidate build flag is set (define the flag if it does not exist; ask me before naming a new env var if the choice is not obvious). Unit-test the parsing / gating; verify in the browser with the preview tools (dev server, `?optimizer=v2`, run Max End on the default plan, confirm the result says engine v2). Evidence: the test + a screenshot in the session log.
3. **P6.1a** browser improve pool (D14; §9.3): today the app runs v2 in process inside the one engine worker (`optimizeWith` → `maxEnd` / `maxSpend` / `earliestRetire`), so the seed improves, step 4b and the baseline run serially. Build a browser `ImproveRunner` with the same contract as `improvePool.ts`: jobs to the next free worker, results by job index (output identical to in process), the clock pinned to the caller's `now`, `passes` on worker 0 and `solve` on worker 1, **HiGHS loaded in the pool workers** (`browserHighsLoader` with the glue / wasm URLs and asset base, as `worker.ts` does). Decide with me (ask, recommendation first) where the pool lives: nested workers spawned by the engine worker (keeps Comlink's one-call API; check nested-worker support in the target browsers) vs workers owned by the main thread. Pool size: `navigator.hardwareConcurrency`-based with a cap (4 matches the D3 evidence). Add a parallel path to `optimizeEngine.ts` (no parallel `optimizeWith` exists yet) that calls the `*Parallel` goal drivers (`maxEndParallel`, `maxSpendParallel`, `earliestRetireParallel`) with the pool. Tests: an equality test (pool result = in-process result) runnable under vitest if feasible, otherwise a dev-only check; then browser timing on samplePlan + the core plans for Max End (v1 vs v2, wall time from the app), recorded in the P6.1a row. Lifecycle: the pool is disposed with the engine worker on HMR (`workerClient.ts` singleton rules).
4. Then P6.2 (compare panel, §9.1) if the session allows; otherwise stop at a clean commit.

If you have to stop for my input at any point: commit first (after the pre-commit checks) and write a self-contained prompt for the next session; I may not be around.

Tooling notes

* Browser checks: `.claude/launch.json` + `preview_start` (dev server on 5173), never Bash for servers; `preview_console_logs` for worker errors (wasm path / asset base issues show there first).
* A background run notifies on completion; don't start polling loops. `pgrep -f "<pattern>"` inside a shell loop matches its own command line and never ends.
* D3 / G9 evidence in Node is the paired pool-4 study (`TIMING_OUT=<dir> TIMING_SHARDS=1 TIMING_SHARD=0 TIMING_POOL=4 HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming`, then the same without `TIMING_SHARD` to merge; `TIMING_GOALS=all` for every goal). Browser G9 is §9.3 (P6.4).
* Scorecard: `pnpm scorecard --only <runs.json>` rewrites the full file with the subset (back up and merge by `runId`, then `--report-only`). Switches: `SCORECARD_V2_VERIFY=1` (G4/G5), `SCORECARD_V2_STARTS=1` (G6), `SCORECARD_V2_STABILITY=1` (G7). The scorecard runs v2 in process.

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options). The engine switch and the pool change wall time and UI only, never results.
* `pnpm test:fast` after every code change (re-run `moves.test.ts` / crude timeouts alone if they flake under load). Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; optimizer2 changes also run the optimizer2 opt files and the ratchet (`OPTIMIZER_ENGINE=v2`, the three `coreRatchet.*.test.ts`) and `improvePool.test.ts`; UI flow / routing changes also `pnpm test:e2e` (dev server running).
* One heavy run at a time when its timings matter. Scorecard: `--workers 2`, nice 19, `--only` subsets where possible.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement, then a §0.7 entry. No PRs, never push.
