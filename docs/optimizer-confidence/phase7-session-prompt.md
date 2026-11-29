We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* Phases 0–5 closed (Phase 5 exit 2026-11-28, `eea8366`). D3 runtime as amended; D13 `mcAware` falls back to v1 at Release N; D15 browser Max End judged by the per-case cap and p95 v2 ≤ 60 s; D16 pool worker as a separate asset.
* Phase 6 closed 2026-11-29: P6.1 `d4cf0f7` (`?optimizer=` switch, dev / `VITE_RELEASE_CANDIDATE=1` only), P6.1a `e4ffc41` (browser improve pool), P6.2 `980bb47` (compare panel), P6.3 `0f7bb94` (UAT pack `docs/optimizer-confidence/uat/`), P6.4 `aaa7e7a` + D15 `10ba7ae` (browser timing, G9 browser ✅), P6.4a `760e608` (pool asset), **P6.5 ✅ (UAT sign-off, `uat/signoff.md`: 45/45 rows, 44 pass + 1 accepted, all the user's calls)**.
* UAT side findings, all accepted and logged in §0.5 / §0.7 / §11:
  * Browser ≠ Node in the last bit of `Math.pow` / `exp` / `log` (Chrome 152 vs Node 22). Each runtime is deterministic (U12: twice-identical on all goals in both), but Node scorecard numbers predict the browser within the G2 tolerance, not to the dollar (U5 ME −$61; U12 ME −$7K).
  * That noise can move v2 Max Spending between basins: U7 (Node −$197 vs v1 with $60K stranded; browser +$162) and S / U11b (Node boundary open = the known S MS G4 item since P5.7; browser closed, −$104). §11 item 5: MS restart when the leftover is far above zero or the boundary is open (after cut-over).
  * U10: bracket-fill conversion amounts follow withdrawals by design (`conversion.ts` headroom); the policy never overrides a user-chosen mode (manual-schedule variant identical on both engines).

This session: Phase 7, P7.1 (RC1), then P7.2 (Release N) with the user

1. Start: read `redesign-plan.md` §0 (§0.1, P6.x / P7.x rows, D3 / D13–D16, the 2026-11-29 rows of §0.5–§0.7), §10, §11, `CLAUDE.md`, `uat/signoff.md`. Run `git status` and `git log --oneline -10`; confirm the tracker matches the last commits (P6.5 close commit is the newest); fix it first if not.
2. P7.1 RC1 (§10: "v2 default behind the switch, v1 selectable with `?optimizer=v1`. Full scorecard + UAT sign-off attached. E2E pass"). Before changing anything, bring the user these questions (recommendation first) and wait:
   * What "v2 default" means concretely: flip `DEFAULT_ENGINE` in `src/engine/optimizeEngine.ts` to `'v2'` (rollback = one line, §10). Find every place that reads it or `OPTIMIZER_ENGINE` (`optimizeEngine.ts`, `worker.ts`, `__testutil__/testEngine.ts`, `__testutil__/optimizeCached.ts`, `__scorecard__/coreRatchet.ts`, `__regression__/optimizerSnapshot.test.ts`, `optimizeEngine.test.ts`) and say what each does after the flip: which snapshot moves (`optimizerSnapshot.v2.snap.json` vs v1), which opt-tier expectations were written against v1, whether `test:opt` then defaults to v2.
   * Whether `?optimizer=v1` must also work in production builds for RC1 (today it is honoured only in dev / `VITE_RELEASE_CANDIDATE`), or whether RC1 is an RC build only.
   * Whether to re-run the full scorecard for RC1 (v2 full ≈ 61 min at `--workers 2`, nice 19; the v1 baseline is cached by `recordKey`) or attach the 2026-11-28 `scorecard/v2-full.json` plus `test:opt:engines`. Nothing in the engine changed since P5.10 except P6.x packaging.
   * Release notes wording for the cross-runtime property (or leave it out of user-facing notes).
3. After the user's calls: implement, then the pre-merge set from §10: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`, `pnpm test:opt:engines` (≈ 19 min; nothing else heavy running), `pnpm test:e2e` (needs a dev server on 5173: `preview_start fireopt-dev`; if another session holds 5173, ask), `check:bundle`, and the scorecard if chosen. Record each result in the P7.1 row and the session log as you go.
4. P7.2 Release N: local merge `optimizer-v2` → `main`, no PR, only with the user's explicit go. Never push (push is the user's call). Release notes per §10.

How to gather evidence (what worked in P6.5)

* Node: a throwaway vitest file in `src/engine/` (delete before committing; `tsc -b --force` and lint would pick it up), run with `--project fast`, date pinned with `pinDate`; `setHighsLoader(nodeHighsLoader)` + `prepareEngine({ engine: 'v2' })`, then `optimizeWith(optimizerView(importPlanFromJSON(file).plan), goal, { useNelderMead: true, thorough: true, engine })`. Verifier: `verifyResult(plan, result)` from `__scorecard__/verifier/verify.ts`. Write results as JSON into the scratchpad; print with `--disableConsoleIntercept` if logging.
* Browser: RC build (`VITE_RELEASE_CANDIDATE=1 pnpm exec vite build`, then `cp docs/optimizer-confidence/uat/*.json dist/uat/` and regenerate `dist/uat/flat/`). `.claude/launch.json` (git-ignored) has `fireopt-preview` 4173 (often held by another session) and `fireopt-preview-alt` 4174 (added 2026-11-29, same `dist/`). In the page: `globalThis.__fireoptEngine().optimize(plan, goal, opts)` and `.verify(plan, result)`; start runs without awaiting, keep results on `window`, poll with awaited `preview_eval` calls ≤ 28 s (the pane reloads the page when a turn ends). Header import: fill `input[type=file]` with a `DataTransfer` and dispatch `change`. App runs log `[optimizer] engine … · goal · s` at info level (`preview_console_logs`).
* Background Bash runs notify on completion; don't poll their output files or start shell polling loops (a `( … &)` subshell does not notify; use `run_in_background`).

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry. No plan-named logic; output = f(plan, goal, options).
* Update the tracker as you go and commit it with the work (pre-commit: `pnpm exec tsc -b --force` exit code, `pnpm lint`, `pnpm test:fast`). Plan changes need the user's agreement, then a §0.7 entry. No PRs, never push.
* If you have to stop for the user's input: commit first (after the pre-commit checks) and write a self-contained prompt for the next session (`phase7b-session-prompt.md`).
