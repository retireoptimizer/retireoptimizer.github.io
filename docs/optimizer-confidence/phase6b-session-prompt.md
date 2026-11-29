We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* Phase 5 closed 2026-11-28 (see the 2026-11-28 (9) row of §0.6). D3 amended for Max End ≤ 1.02× (Node pool 4: 1.01×). D13 (G10: `mcAware` falls back to v1 at Release N), D14 (order P6.1 → P6.1a → P6.2 → P6.3 → P6.4).
* 2026-11-29 (rows P6.1, P6.1a, P6.2 of §0.2; §0.6 2026-11-29 rows):
  * **P6.1 ✅ `d4cf0f7`** — `?optimizer=v1|v2` (`src/engine/engineOverride.ts`), honoured in dev or `VITE_RELEASE_CANDIDATE=1` builds (your call), applied in `strategyActions.workerOptimize` to runs that name no engine; such runs log `[optimizer] engine … · goal · s`; badge beside Re-optimize.
  * **P6.1a ✅ `e4ffc41`** — browser improve pool nested in the engine worker (your call). `optimizer2/pool/protocol.ts` is the pool protocol + scheduler shared with the Node pool; `poolWorker.ts` loads HiGHS; `browserPool.ts` size clamp(cores − 1, 1, 4); `optimizeEngine.optimizeWithParallel`; pool failure → in-process re-run; worker option `pool: false`; dev / RC console hook `globalThis.__fireoptEngine()` (the engine worker). Equality: Node pool deep-equals in process (3 goals), browser samplePlan JSON-identical. RC-build Max End timing (`phase6/p6.1a-browser-pool.md`): samplePlan v1 30.5 / v2 21.5 s; core median 1.52× (G / R / S are v2's slow cases); pool vs in process 1.4–2.5×. **Open finding for P6.4:** browser v1 ≈ 0.56× of Node v1 but browser v2 ≈ 0.85× of Node v2, so the Node D3 pass may not hold in the browser. Bundle +428 KB raw / +119 KB gzip from the nested inline worker (alternative: pool worker as a separate asset fetched into a blob, like the HiGHS glue) — not yet put to you.
  * **P6.2 ✅ (P6.2 commit)** — `src/components/strategy/EngineComparePanel.tsx` at the end of `/inputs` → Optimization Goal (dev / RC only): Run v1 and v2 (`strategyActions.compareRun`, the Build Plan run on one engine), headline / Δ / verdict (`engine/engineCompare.ts`), runtime, evaluations, verifier gap on demand (worker `verify` → `__scorecard__/verifier/verify.ts` defaults), v2 certificate, schedule chart + per-year table, Apply v2 (`applyCompared` → `runOptimizer`).

This session: P6.3, then P6.4 if time allows

1. Start of session: read `redesign-plan.md` §0 (§0.1, the P6.x rows, D3 / D13 / D14, the 2026-11-29 rows of §0.6), §9 (all), `CLAUDE.md`, `phase6/p6.1a-browser-pool.md`, `EngineComparePanel.tsx`, `engineCompare.ts`, `__scorecard__/scenarios.ts` (corpus, `CORE_RUNS`, `fullScenarios`), `__scorecard__/scenarioMatrix.ts`, and how the app imports a plan (header Import / Export; `src/schemas/savedPlan.ts`, import code under `src/store` or `src/lib`). Run `git status` and `git log --oneline -10`; confirm the tracker matches the last commits; fix it first if not.
2. **P6.3** UAT scenario pack (§9.2): `docs/optimizer-confidence/uat/` with one importable JSON per persona U1–U14 (in the app's export format, so Import loads it), built from the corpus (no plan-named logic in the engine; pick an existing scenario per persona where one fits, otherwise a minimal edit of the closest one, documented). Generate them with a script or a one-off test that writes the files (the export format must round-trip through the app's import; add a fast-tier test that every `uat/*.json` parses and imports). One checklist line per persona from §9.2's table, plus `uat/signoff.md` with one row per persona × goal (v1 metric, v2 metric, Δ, time v1 / v2, checklist pass/fail, notes) left blank for P6.4 / P6.5. U1 is your plan (zero-return single): ask me before using any personal file; otherwise use the corpus scenario closest to it (Z58 / Z65 family) and say so. U13 (MC-aware) runs on v1 at Release N (D13): note it in the sheet.
3. **P6.4** (only if P6.3 is committed): browser timing on U1–U14 per goal, v1 vs v2, from the RC build (`VITE_RELEASE_CANDIDATE=1 pnpm exec vite build`, `preview_start fireopt-preview`, `__fireoptEngine()` or the compare panel; one warm-up v2 run first; v1 then v2 back to back; nothing else heavy running). Fill the timing columns of `uat/signoff.md` and judge G9 in the browser against D3 (median of per-run v2 / v1 ≤ 1.0×, Max End ≤ 1.02×; p95 ≤ v1; per-case max(1.2× v1, 60 s)). If D3 fails in the browser, stop and bring me the numbers with options (recommendation first); do not change the engine to chase it without my call.
4. Also put to me (ask, recommendation first) the bundle question from P6.1a: keep the nested inline pool worker (+119 KB gzip) or ship it as a separate asset fetched into a blob URL.

If you have to stop for my input at any point: commit first (after the pre-commit checks) and write a self-contained prompt for the next session; I may not be around.

Tooling notes

* Browser checks: `.claude/launch.json` + `preview_start` (`fireopt-dev` on 5173, `fireopt-preview` on 4173 serves `dist/`), never Bash for servers; `preview_console_logs` for worker errors. Dev-server timings are not representative (≈2.5× slower than the RC build); time only on the RC build.
* In the dev page, `await import('/src/...')` can return a different module instance than the app's after HMR (`?t=` URLs): setting `usePlanStore` that way does not reach the app. Reload the page first, or load plans through Import / localStorage (`fireopt-plan-v1`, persisted `{ state: { plan }, version: 38 }`).
* `preview_eval` times out at 30 s: start long runs without awaiting (store results on `window`), then poll.
* A background run notifies on completion; don't start polling loops. `pgrep -f "<pattern>"` inside a shell loop matches its own command line and never ends.
* Scorecard: `pnpm scorecard --only <runs.json>` rewrites the full file with the subset (back up and merge by `runId`, then `--report-only`).

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options). The engine switch, the pool and the panel change wall time and UI only, never results.
* `pnpm test:fast` after every code change. Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; optimizer2 changes also run the optimizer2 opt files, the ratchet (`OPTIMIZER_ENGINE=v2`, the three `coreRatchet.*.test.ts`), `improvePool.test.ts` and `optimizeEngine.test.ts`; UI flow / routing changes also `pnpm test:e2e` (dev server running).
* One heavy run at a time when its timings matter.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement, then a §0.7 entry. No PRs, never push.
