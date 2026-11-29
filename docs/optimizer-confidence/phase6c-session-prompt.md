We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* Phase 5 closed 2026-11-28. D3 (runtime budget): median of per-run v2 / v1 ≤ 1.0× (Max End ≤ 1.02×), p95 v2 ≤ p95 v1, per case ≤ max(1.2× v1, 60 s); Node and browser. D13: `mcAware` falls back to v1 at Release N. D14: order P6.1 → P6.1a → P6.2 → P6.3 → P6.4.
* P6.1 ✅ `d4cf0f7` (`?optimizer=` switch, dev / `VITE_RELEASE_CANDIDATE=1`), P6.1a ✅ `e4ffc41` (browser improve pool nested in the engine worker, pool 4 on 8 cores, `__fireoptEngine()` hook), P6.2 ✅ `980bb47` (compare panel at the end of `/inputs` → Optimization Goal).
* **P6.3 ✅ `0f7bb94`** — `docs/optimizer-confidence/uat/`: 16 importable exports (U1–U14; U11 split into a/b/c = HSA `R`, TIPS `S`, QCD `T`), generated from the corpus by `src/engine/__scorecard__/uatPack.ts` (`UPDATE_UAT=1 pnpm vitest run src/engine/__scorecard__/uatPack.test.ts`). The fast test checks the generator, import, and `optimizerKey` = the corpus scenario's. `uat/README.md` holds the checklists and why each scenario was picked (U1 = `Z65`, no personal file; only edit: U7 = `D-owned` with 20% basis). `uat/signoff.md` has 45 rows.
* **P6.4 ✅ `aaa7e7a`**: browser timing on the RC build (`phase6/p6.4-browser-timing.md`; metrics and timing in `uat/signoff.md`). G9 browser: Max End median v2 / v1 1.84×, p95 36.2 vs 20.9 s, 0 cap breaches (slowest v2 43.5 s); MS 0.55×, ER 0.20×. Results match Node exactly; the 7 rows where v2 is worse are triaged §0.5 entries or within the G2 tolerance.
* **D15 ✅ `10ba7ae`** (your call): browser Max End at Release N is judged by the per-case cap max(1.2× v1, 60 s) and p95 v2 ≤ 60 s, with no median ratio (§0.7 2026-11-29). That makes G9 browser ✅.
* **D16 / P6.4a ✅ (P6.4a commit)** (your call: separate asset): `optimizer2/pool/poolWorkerSpawner.ts` (`?worker&url` → fetch text → blob URL on the first v2 run; dev `?worker`). The single-file build aliases it to `poolWorkerSpawner.inline.ts` in `vite.config.singlefile.ts`. RC main chunk 1,759 → 1,335 KB (gzip 520 → 408 KB). Pool = in process, JSON-identical, in the RC, dev and single-file builds.

This session

1. Start: read `redesign-plan.md` §0 (§0.1, P6.x rows, D3 / D13–D16, the 2026-11-29 rows of §0.6, §0.7), §9, §10, `CLAUDE.md`, `phase6/p6.4-browser-timing.md`, `uat/README.md`, `uat/signoff.md`. Run `git status` and `git log --oneline -10`; confirm the tracker matches the last commits; fix it first if not.
2. **P6.5** (owned by the user): the UAT sign-off. When they ask, help them work persona by persona through `uat/README.md` → `uat/signoff.md` (Check column, notes). Build the RC (`VITE_RELEASE_CANDIDATE=1 pnpm exec vite build`), `preview_start fireopt-preview`, Import the persona file, then use the compare panel / Apply v2 and the Dashboard / Taxes / Projections pages to show the checklist evidence (screenshots / per-year numbers). The U13 MC row records the D13 fallback (Monte Carlo page, MC-aware optimize with `?optimizer=v2` reports engine v1). Record each pass / fail / accepted note as the user gives it; never tick a row yourself.
3. Any failing check: triage it (§0.5 row, cause), bring it to the user with options (recommendation first). No engine change without their call.
4. When every row passes or has an accepted note: P6.5 ✅, then plan §10 (release) with the user.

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
