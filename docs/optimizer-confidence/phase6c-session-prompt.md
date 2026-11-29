We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* Phase 5 closed 2026-11-28. D3 (runtime budget): median of per-run v2 / v1 ≤ 1.0× (Max End ≤ 1.02×), p95 v2 ≤ p95 v1, per case ≤ max(1.2× v1, 60 s); Node and browser. D13: `mcAware` falls back to v1 at Release N. D14: order P6.1 → P6.1a → P6.2 → P6.3 → P6.4.
* P6.1 ✅ `d4cf0f7` (`?optimizer=` switch, dev / `VITE_RELEASE_CANDIDATE=1`), P6.1a ✅ `e4ffc41` (browser improve pool nested in the engine worker, pool 4 on 8 cores, `__fireoptEngine()` hook), P6.2 ✅ `980bb47` (compare panel at the end of `/inputs` → Optimization Goal).
* **P6.3 ✅ `0f7bb94`** — `docs/optimizer-confidence/uat/`: 16 importable exports (U1–U14; U11 split into a/b/c = HSA `R`, TIPS `S`, QCD `T`), generated from the corpus by `src/engine/__scorecard__/uatPack.ts` (`UPDATE_UAT=1 pnpm vitest run src/engine/__scorecard__/uatPack.test.ts`). The fast test checks the generator, import, and `optimizerKey` = the corpus scenario's. `uat/README.md` holds the checklists and why each scenario was picked (U1 = `Z65`, no personal file; only edit: U7 = `D-owned` with 20% basis). `uat/signoff.md` has 45 rows.
* **P6.4 ⛔ (P6.4 commit)** — browser timing on the RC build (`phase6/p6.4-browser-timing.md`; metrics + timing filled in `uat/signoff.md`). **G9 browser: Max End fails D3**: median per-run v2 / v1 1.84× (cap 1.02×), p95 36.2 vs 20.9 s, 0 cap breaches (slowest v2 43.5 s); v2 ME better on 14/16, equal 2. MS 0.55× ✅, ER 0.20× ✅. Causes: v2's fixed LP + improve cost (8–30 s) on plans where v1 takes 1–5 s, and browser v1 is relatively faster than in Node (≈ 0.56× of Node time vs v2 ≈ 0.85×). Results match Node exactly; the 7 v2-worse rows are triaged §0.5 entries or within the G2 tolerance.
* Two decisions are open in §0.3 (asked 2026-11-29; check §0.3 / the session log for the user's answers before acting):
  * **D15** (G9 browser Max End). Recommended: amend D3 for browser Max End at Release N to an absolute rule (per-case cap max(1.2× v1, 60 s) plus p95 ≤ 60 s, no median ratio). Alternatives: (b) per-goal engine at Release N (v1 for Max End, v2 for MS / ER); (c) browser Max End speed work first (e.g. measure pool size clamp(cores − 1, 1, 7) instead of 4, and v2's fixed cost on small plans). Do not change the engine without the user's call.
  * **D16** (bundle). Recommended: ship the pool worker as a separate asset, fetched as text into a blob URL on the first v2 run (the HiGHS glue's path in `optimizer2/propose/lp/highsBrowser.ts`), instead of `?worker&inline` in `optimizer2/pool/browserPool.ts` (+428 KB raw / +119 KB gzip in the main chunk today). Check `vite.config.singlefile.ts` / `build:singlefile` for the same asset handling as HiGHS.

This session

1. Start: read `redesign-plan.md` §0 (§0.1, P6.x rows, D3 / D13–D16, the 2026-11-29 rows of §0.6, §0.7), §9, `CLAUDE.md`, `phase6/p6.4-browser-timing.md`, `uat/README.md`, `uat/signoff.md`. Run `git status` and `git log --oneline -10`; confirm the tracker matches the last commits; fix it first if not.
2. If D15 / D16 are still open, ask the user (recommendation first) before doing anything that depends on them; if they are not around, commit nothing new and stop.
3. Do D15 as decided. If it is a plan change (D3 amendment, per-goal engine), record it in §0.3 and §0.7 and update G9 in §0.4. If it is speed work, keep `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` unchanged, keep results identical (only wall time may change), and re-time on the RC build with the same method (below).
4. Do D16 as decided. If it is the separate asset: equality (Node pool tests unchanged; the browser samplePlan pool run stays JSON-identical to in process), `check:bundle`, main-chunk size before / after, and the RC build still runs a v2 pool run (console: no worker errors).
5. Then P6.5 (owned by the user): the UAT sign-off. Help them work through `uat/signoff.md` (Check column) persona by persona when they ask. The U13 MC row records the D13 fallback.

Browser timing method (P6.4)

* `VITE_RELEASE_CANDIDATE=1 pnpm exec vite build`; copy `docs/optimizer-confidence/uat/*.json` to `dist/uat/`; write each persona's `optimizerView(importPlanFromJSON(file))` to `dist/uat/flat/<id>.json` plus `index.json` (`[{ id, goals }]` from `personaGoals`) with a throwaway vitest file (date pinned); `preview_start fireopt-preview`.
* In the page (after the app has loaded, so `__fireoptEngine` exists): one warm-up v2 run, then for each pair v1 → v2 via `__fireoptEngine().optimize(plan, goal, { useNelderMead: true, thorough: true, engine })`. Save each finished pair to `localStorage` and skip pairs already saved: **the browser pane reloads the page when a session turn ends**, so keep the turn alive by polling with awaited `preview_eval` calls (≤ 29 s each) and resume after any reload.

Tooling notes

* Browser checks: `.claude/launch.json` + `preview_start` (`fireopt-dev` on 5173, `fireopt-preview` on 4173 serves `dist/`), never Bash for servers; `preview_console_logs` for worker errors. Dev-server timings are not representative; time only on the RC build.
* `preview_eval` times out at 30 s. Start long runs without awaiting and keep results on `window` / in `localStorage`.
* A background Bash run notifies on completion; don't start polling loops in the shell.

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options). The engine switch, the pool and the panel change wall time and UI only, never results.
* `pnpm test:fast` after every code change. Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; optimizer2 changes also run the optimizer2 opt files, the ratchet (`OPTIMIZER_ENGINE=v2`, the three `coreRatchet.*.test.ts`), `improvePool.test.ts` and `optimizeEngine.test.ts`; UI flow / routing changes also `pnpm test:e2e` (dev server running).
* One heavy run at a time when its timings matter.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need the user's agreement, then a §0.7 entry. No PRs, never push.
* If you have to stop for the user's input: commit first (after the pre-commit checks) and write a self-contained prompt for the next session.
