We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* P5.8 ✅ `2323e9f`, P5.9 ✅ `0265f43` + `c222c65`.
* P5.10 🟨 (2026-11-28). Findings: `phase5-g4.md` § P5.10 and § "P5.10 option A".
  * Cause (measured): `solve` runs the LP passes from the best improved seed only; on K-owned its pass 1 realizes below that seed at the node limit → `noGain`, and the LP improve never runs, while the 2nd-best seed's chain reaches the G6 starts' value. 41/70 Max End LP runs stop at pass 1. F-owned is a different case (local residual).
  * Option A (your call) is **built and committed**: `SolveOptions.secondReference` (step 4b in `core/solve.ts`): one LP pass from the best improved seed other than the reference, started before the main chain, on the pool's `passes` runner (HiGHS now loads in pool workers; `improvePool.ts` bundles the worker with `highs` external under `node_modules/.cache`) or in process; improved with `lpBudget` when it beats the best by > $1; both candidates join only when the improved one beats the best by more than min($250, 0.01 %). Max End main solve only (`maxEnd.ts`; `BASELINE_SOLVE.secondReference = false`). Test: `improvePool.test.ts` T case (pool = in process, adopted).
  * Max End full re-run (verifier, merged into `scorecard/v2-full.json`): 0 worse than P5.7, 11 better (+$443…+$5,815), G1 86/89 (same 3 triaged), G-C 244/244, G4 full 221/244. K-owned $1,724,099 → $1,729,553: **G6 still $380 short** of its bar ($1,729,933). Ratchet me1 re-recorded (own commit: K-owned gap $2,609 → $57, cert inversions 2 → 32).
  * **D3 fails for Max End:** paired pool-4 re-time (`phase3-timing-pool4.md`, alone): per-run v2 / v1 median **1.09×** (was 0.977× on 2026-11-27); p95 v2 43.4 s vs v1 48.3 (pass); 0 per-case breaches. The cost is small (median +0.44 s on LP runs without a gain, +1.1 s on the 11 gainers) but the gainers sit in the sparse middle of the ratio distribution (… 1.00 1.05 1.07 1.07 **1.09** 1.09 1.10 …). Earliest Retire and Max Spending are unchanged (they don't set `secondReference`).

This session

1. Start of session: read `redesign-plan.md` §0 (§0.1, the P5.10 row, the 2026-11-28 rows of §0.6 and §0.7, D3 in §0.3), §7.3, §8.1, `phase5-g4.md` § P5.10 (both parts), `CLAUDE.md`, and src/engine/optimizer2/core/solve.ts, goals/maxEnd.ts, `__scorecard__/improvePool.ts`, `improveWorker.ts`. Run `git status` and `git log --oneline -10`; confirm the tracker matches the last commits (P5.10 option A code, ratchet me1 re-record, the P5.10 docs + this prompt). Fix the tracker first if not.
2. **Ask me for the D3 decision before changing code.** Options (recommendation first):
   * (1) **Win the time back by scheduling, output unchanged:** run Max End's no-conversion baseline solve (`BASELINE_SOLVE` on the conversions-off plan; it does not depend on the main solve except for its trigger `lifetimeConversion > $1,000`) concurrently with the main solve's LP stage, on the pool workers that sit idle then (3 of 4; worker 0 runs step 4b). Speculative: discarded when the trigger is false. The 2026-11-27 G9 run showed +2.7 s median in the stages after the LP, mostly this baseline. **Measure first:** per-run baseline seconds on the pool for the 89 ME runs, and the projected D3 median. Results must be identical to today's (add an equality test like `improvePool.test.ts`). The browser pool (P6.1a) gets the same scheduling.
   * (2) Amend D3 for Max End (e.g. accept the 1.09× median, with p95 and the per-case cap passing): a plan change (§0.3 D3, §0.7).
   * (3) Revert option A (back to 0.977×): `git revert` the option A code and ratchet commits, and restore the Max End records of `scorecard/v2-full.json` from the commit before them (merge by `runId`, `--report-only`). Then close P5.10 with K-owned and the 7 replay runs as recorded residuals (§0.5).
3. After my call, if code changes: `pnpm test:fast`, the optimizer2 opt files + `improvePool.test.ts`, a Max End full re-run only if outputs can change (option 1 must not change them: check with the equality test and a spot check of the 11 gainers' metrics), then the paired pool-4 Max End re-time (D3; run alone, ~50 min: `TIMING_OUT=<dir> TIMING_SHARDS=1 TIMING_SHARD=0 TIMING_POOL=4 HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming`, then the same without `TIMING_SHARD` to merge into `phase3-timing-pool4.md`).
4. Close P5.10: re-run the core with starts + nudges (`SCORECARD_V2_VERIFY=1 SCORECARD_V2_STARTS=1 SCORECARD_V2_STABILITY=1 pnpm scorecard --set core --engines v2 --workers 2`, ~35 min) and update §0.4 G6 / G7 (K-owned G6 is expected to still fail by ~$380: record it as a residual unless you decide otherwise).
5. Phase 5 exit: run `pnpm test:opt:engines` alone (~16 min), then move §0.1 to Phase 6. Write the next prompt, starting at P6.1 then P6.1a (browser improve pool, before P6.2; note it now needs HiGHS in the pool workers for step 4b).

If you have to stop for my input at any point: commit first (after the pre-commit checks) and write a self-contained prompt for the next session; I may not be around.

Scorecard tooling (learned 2026-11-28)

* `pnpm scorecard --only <runs.json>` (a JSON array of run ids) rewrites scorecard/v2-full.json with just the subset. Back up the full file first, then merge the subset's records back by `runId` (a small node script). After the merge, regenerate the reports with `pnpm scorecard --set full --engines v1,v2 --report-only` (that also refreshes `diff-full.md` and `summary-v1-full.md`).
* A background run notifies on completion; don't start polling loops. `pgrep -f "<pattern>"` inside a shell loop matches its own command line and never ends. Processes started with `&` inside a backgrounded command don't notify on their own: `wait` for them in that command.
* Switches for v2 checks: `SCORECARD_V2_VERIFY=1` (G4/G5), `SCORECARD_V2_STARTS=1` (G6), `SCORECARD_V2_STABILITY=1` (G7).
* The scorecard runs v2 in process (step 4b runs serially there), so its seconds are not D3 evidence; D3 is the paired pool-4 timing study.

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options).
* `pnpm test:fast` after every code change (re-run `moves.test.ts` / crude timeouts alone if they flake under load). Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; optimizer2 changes also run the optimizer2 opt files and the ratchet (`OPTIMIZER_ENGINE=v2`, the three `coreRatchet.*.test.ts`).
* One heavy run at a time when its timings matter. Scorecard: `--workers 2`, nice 19, `--only` subsets where possible.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement, then a §0.7 entry. No PRs, never push.
