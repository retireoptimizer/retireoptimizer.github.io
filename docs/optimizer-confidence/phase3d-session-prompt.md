# Optimizer v2 — Phase 3 session 4 prompt (D11 applied → confirm → P3.5)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 (Max End, §7.1): P3.1 ✅,
P3.2 ✅ (`2a750f2`), P3.3 ✅ (`ed61b38`), P3.4 ⛔ (checkpoint 92.1% < 95%), P3.4a ✅ (D11 applied, `ddb31ef`). My standing
order (2026-11-17): recover D3 runtime without losing quality (done in Node: parallel seeds), D11 deterministic LP limit
(done), then P3.5 class widening (ACA first, mode-owned conversions next), re-running the checkpoint after each step.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7 and §12, `redesign-session-prompt.md` (standing rules: tracker updates as tasks
   start and close, commits per task, no PRs, never push) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -12`; confirm the tracker matches: run 3 `02ba0e5` + `6953c58`, sequential
   re-timing `f6cf24b`, parallel seeds `4b0276a`, D12 `26f771d`, pool-4 re-time `802168b`, D11 `ddb31ef`, this prompt in
   the commit after it. P3.4a's evidence column says "commit after `802168b`": replace it with `ddb31ef`. D11 and D12 in
   §0.3; session-log rows 2026-11-17 to 2026-11-17 (4). Fix the tracker first if not, and say what was wrong.
3. Read `phase3-lp-limit.md`, `phase3-timing-pool4.md` and `phase3-checkpoint.md`, then do step A without asking.

**Step A — confirm D11 on the real pipeline (no decision needed)**

D11 was chosen on an LP-stage replay (seeds fixed once). Confirm it on the full pipeline; long runs in the background:

1. Full-set Max End scorecard (~35 min): build the run list from `v2-full.json` (every `runId`; all 89 are
   `"<id> · max-end-balance"`), then `pnpm scorecard --set full --engines v2 --workers 2 --only <that json>`, then
   `HEAVY=1 pnpm vitest run src/engine/__study__/phase3Checkpoint.study.test.ts`. Expect 82/89 (the replay's n200) and 0
   runs below crude+. Commit `v2-full.json`, `summary-v2-full.md`, `phase3-checkpoint.md`.
2. Determinism (G8): the full set skips the scorecard's re-run. Re-score the 3 runs that changed between run 2 and run 3
   (H-owned, K-owned, M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned) with `--only` after copying `v2-full.json`
   aside, and compare `policyHash`: must be identical.
3. Pool-4 re-time for D3 (~40 min, after 1, not alongside it):
   `TIMING_OUT=<dir> TIMING_SHARD=0 TIMING_SHARDS=1 TIMING_POOL=4 HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming`,
   then the same without `TIMING_SHARD` to merge (writes `phase3-timing-pool4.md`, replacing the pre-D11 report; keep its
   numbers in the tracker note). Pre-D11: v2 median 9.3 s vs v1 9.4 (margin 0.1 s), p95 34.4 vs 48.8, 0 per-case
   breaches. The replay put n200's LP median 0.5 s below the wall clock's, so expect a pass; if the median fails, stop
   and report.
4. Re-run the core set (`v2-core.json` still has the P3.2 budgets) with a Max End `--only` list; its determinism re-run
   is the G8 check on core.

Update the tracker (P3.4 note, G1/G8/G9 rows in §0.4, session log) and commit after each.

**Step B — P3.5 class widening, ACA first (§7.2)**

Then start P3.5 (set 🟨): model ACA exactly in the LP (today a frozen per-year constant, D8; `coverage.ts` reports it as
frozen). ACA is 9/11 at the checkpoint and holds the worst loss, M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned
(−$20.3K vs v1 + verifier, −$16.8K vs v1; best candidate an improved seed, LP no gain). Read `src/engine/aca.ts`
(premium, APTC from FPL) and the model's piece patterns (`pieces.test.ts`: SS segments, IRMAA tiers, NIIT binaries), then
show me the formulation (variables, binaries per year, big-Ms) before building it. Test it first with
`lpLimit.study.test.ts` (LP-stage replay, ~15 min) before a full scorecard run. One commit per feature with fidelity
tests (`fidelity.test.ts` style: exact vs the engine at reference policies), then a checkpoint re-run. Mode-owned
conversions (37/42; frozen bracket-fill sizing per pass) are next in line.

**Open decision, not now — D12** (Max End-first release vs one cut-over): ask me at P3.6, i.e. when the checkpoint and
D3 pass, before P4.1. The tracker row lists what to bring.

**What exists now (`src/engine/optimizer2/`, `__scorecard__/`, `__study__/`)**

- `core/solve.ts`: `solveSteps` generator. Raw seeds → seed improves as `ImproveJob`s (every crude+ seed at 60K, grid
  top 3 at 12K) → LP passes from the best improved seed → improve the LP's best (20K) → best. `solve` runs the jobs in
  process; `solveParallel(plan, runner)` hands them to an `ImproveRunner`; results in job order, so output = f(plan, goal).
- `moves/search.ts`: rejection + rates memo (hits count against the budget; trajectories bit-identical; 9–18% fewer
  projections). `ImproveResult.projections` = real projections.
- `propose/lp/solve.ts`: `maxNodes` / `maxStallNodes` → status `'node-limit'`; `search.ts` `PROPOSE_DEFAULTS`
  `maxNodes` 200, `timeLimitSec` 30 (backstop only: never bound on the full set; slowest 200-node solve 14.9 s, because a
  node limit does not bound presolve / root LP / cuts).
- `__scorecard__/improvePool.ts` + `improveWorker.ts`: Node worker pool (Vite SSR bundle; clock pinned to the caller's
  `Date.now()`); `v2.ts` `v2OptimizeParallel`. The scorecard engine `v2` still runs seeds in process (sync
  `ScorecardEngine.optimize`), so scorecard seconds are not D3 evidence. **The browser pool is not built** (P6; D3 is a
  browser budget).
- Studies: `seedTrace.study.test.ts`; `engineTiming.study.test.ts` (paired v1/v2 timing; `TIMING_POOL`, `TIMING_SHARDS`;
  writes `phase3-timing[-pool<n>].md`); `lpLimit.study.test.ts` (`LPLIMIT_MODE=refs` once, then `run` with `LPLIMIT_TAG`
  and `LPLIMIT_CFG`; replays the LP stage with the seeds fixed and logs every HiGHS solve).

**Open items to carry**

- Round-trip conversions on 21 owned runs (P4.3). `optimizer2.test.ts` has a 120 s describe timeout (LP solves).
- D3 baseline: `v1-full.json` seconds are not usable (contention ≈ 2.5×, two suspend outliers). Compare only paired runs.

**Rules that matter most** (unchanged): `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`, `__scorecard__/verifier/`
never change; no plan-named logic; output = f(plan, goal, options); the verifier's $250/$500 shifts stay verifier-only
(§4.4). `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check the exit code),
`pnpm lint`, `pnpm test:fast`; `optimizer2.test.ts`, `improvePool.test.ts` and `fidelity.v1.test.ts` (opt) when
optimizer2 changes. Scratch studies that import `highs` break `importBoundary.test.ts`: keep them out of `src/` or delete
them before committing. One heavy run at a time when its timings matter.
