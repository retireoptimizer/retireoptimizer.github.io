# Optimizer v2 — Phase 3 session 4 prompt (P3.4: D3 passed in Node → D11 / P3.5)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 (Max End, §7.1): P3.1 ✅,
P3.2 ✅ (`2a750f2`), P3.3 ✅ (`ed61b38`), P3.4 ⛔ — checkpoint 92.1% < 95%; D3 (runtime) now passes in Node with a 4-worker seed pool. My
standing order (2026-11-17): option 1 then 2 — recover D3 runtime without losing quality, then P3.5 class widening (ACA
first, mode-owned conversions next), re-running the checkpoint after each step.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7 and §12, `redesign-session-prompt.md` (standing rules: tracker updates as tasks
   start and close, commits per task, no PRs, never push) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -10`; confirm the tracker matches: P3.4 run 3 `02ba0e5` + `6953c58`, sequential
   re-timing `f6cf24b`, parallel seeds `4b0276a`, prompt `4a77fd7`, D12 `26f771d`, pool-4 re-time in the commit after
   it; D11 and D12 in §0.3; session-log rows 2026-11-17, (2) and (3). Fix the tracker first if not, and say what was wrong.
3. Read `phase3-timing-pool4.md` and `phase3-timing.md`, then ask me for the next step below unless this prompt already
   gives it.

**Done at the end of last session: the parallel-seeds re-time — D3 passes in Node**

`phase3-timing-pool4.md` (one process, v1 and v2 paired per plan, v2 seed improves on a 4-worker pool): outputs match
v1 89/89, v2 87/89 (the LP wall-clock runs); v1 median 9.4 s / p95 48.8 / max 80.4; v2 9.3 / 34.4 / 45.9 (seeds 2.2,
LP 7.4); v2 / v1 median 0.81×, v2 faster on 52/89; median ≤ v1 pass (0.1 s margin), p95 pass, 0 per-case breaches.
Caveats: Node only (D3 is a browser budget; the browser pool is not built), median margin thin, LP stage ≈ 80% of v2's
median. Re-run: `TIMING_OUT=<dir> TIMING_SHARD=0 TIMING_SHARDS=1 TIMING_POOL=4 HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming`
(~40 min, background), then the same without `TIMING_SHARD` to merge (writes `phase3-timing-pool<n>.md`).

**Next steps to put to me (my standing order: recover runtime, then P3.5)**

1. D11 node-limit spike (below), re-time with the pool, full checkpoint re-run — fixes G8 and may shorten the LP stage.
2. Straight to P3.5 class widening (ACA first), D11 later (before Phase 4 at the latest).

**D3 history**

- D3: median ≤ v1, p95 ≤ v1, per-case ≤ max(1.2× v1, 60 s). `v1-full.json` seconds are **not** a usable baseline
  (8-shard contention ≈ 2.5×, plus two suspend outliers: X-fireopt-optimized 1937.8 s → 43.3 s,
  M-coupleDeath-tradHeavy-…-qcd 913.6 → 8.3 s). Compare only runs timed together (`engineTiming.study.test.ts`).
- Sequential like-for-like (`phase3-timing.md`, 2 unniced processes): v1 median 11.4 s / p95 76.1 / max 90.5; v2 20.5 /
  72.7 / 97.8 (seeds 10.5, LP 7.9) → median FAIL, p95 pass, 8 per-case breaches (H-owned, J-owned, K-owned, N-owned,
  R-owned, X-fireopt-2026-05-29, 2 HSA plans). v2/v1 per run median 1.36×; v2 faster on 32/89.
- Pool-4 sanity (C, D, T, K): seeds 6.6 → 1.8, 11.2 → 2.4, 12.5 → 2.5, 8.5 → 3.1 s; v2 ≈ LP stage + 2–3 s
  (C 10.0 vs v1 4.2; D 12.4 vs 4.6; T 10.2 vs 3.0; K 11.9 vs 1.9). Expect the median near v1's; the LP stage (median
  7.9 s, fixed by HiGHS's 5 s per-solve limits) is now the floor, and the per-case breaches are LP-heavy (H-owned LP 40 s).

**D11 (decided 2026-11-17, on hold until D3 is settled):** replace HiGHS `time_limit` 5 s with `mip_max_nodes` calibrated
to today's per-solve time plus a looser wall-clock backstop (~8 s). Facts from the spike: `simplex_iteration_limit` is not
honoured MIP-wide; `mip_max_nodes` is deterministic (status `solutionLimit`, 16) but node cost varies ~25× between solves
(16–877 nodes in 5 s); on H-owned the 50-node and 5 s incumbents were equal in 2 of 3 solves, 30 s found better ones.
It changes LP proposals across the set → full checkpoint re-run judges it; it also fixes G8 (3 LP runs differed between
run 2 and run 3).

**What changed last session (`src/engine/optimizer2/`, `__scorecard__/`, `__study__/`)**

- `moves/search.ts`: rejection memo (exact diff key vs the current windows) + `rates()` memo, both cleared on adopt; hits
  count against the budget, so trajectories are bit-identical; `Search.projections` / `ImproveResult.projections` = real
  projections; `Move.at` = evaluation index. 9–18% fewer projections, but no measurable wall-time gain in the scorecard
  (±15% noise; nice 19 → efficiency cores).
- `moves/improve.ts`: `onRound` hook. `core/solve.ts`: `solveSteps` generator; seed improves are `ImproveJob`s;
  `solve` (in process) and `solveParallel(plan, runner)`; `onImprove` trace hook.
- `__scorecard__/improvePool.ts` + `improveWorker.ts`: Node `worker_threads` pool (worker bundled once per process by Vite
  SSR, clock pinned to the caller's `Date.now()`); `improvePool.test.ts` (opt, in `OPT_FILES`). `v2.ts`:
  `v2OptimizeParallel`. **The browser pool is not built** (nested module workers from the engine worker; P6, and D3 is a
  browser budget — note it in the tracker if the Node verdict passes).
- Studies: `seedTrace.study.test.ts` (per-improve traces; offline replay showed budget caps, round-gain stops > $5, basin
  dedupe and seed pruning all lose quality or save < 1 s), `engineTiming.study.test.ts` (paired v1/v2 timing; order
  alternates by position in the shard — last session's sequential run tied it to the shard).
- `optimizer2.test.ts`: describe timeout 120 s (an LP solve alone may take 5 s; it timed out under load).

**Open items to carry**

- D12 (open): Max End-first release vs one cut-over. Ask me at P3.6 — when the checkpoint and D3 pass, before P4.1 — not
  earlier; the tracker row lists what to bring.

- Checkpoint 82/89 unchanged by the memo (run 3 = run 2 except 3 LP wall-clock runs). P3.5 ACA first (9/11, −$20.3K run).
- Round-trip conversions on 21 owned runs (P4.3). Core-set `v2-core.json` still has P3.2 budgets; re-run after the next
  solve change. The scorecard engine `v2` still runs seeds in process (sync `ScorecardEngine.optimize`).

**Rules that matter most** (unchanged): `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`, `__scorecard__/verifier/`
never change; no plan-named logic; output = f(plan, goal, options); the verifier's $250/$500 shifts stay verifier-only
(§4.4). `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check the exit code),
`pnpm lint`, `pnpm test:fast`; `optimizer2.test.ts` + `improvePool.test.ts` (opt) when optimizer2 changes. Scratch
studies that import `highs` break `importBoundary.test.ts` — keep them out of `src/` or delete before committing. Timing
comparisons only from paired runs, never against recorded scorecard seconds.
