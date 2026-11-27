# Optimizer v2 — Phase 4 session 9 prompt (P4.6 finish: G9 merge + verdict, close P4.6)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). **P4.6 is 🟨**: G1, G2, G3,
G12 and G-C are settled or triaged. Only G9 (runtime, D3 amended) is left.

**Start of session**

1. Read `redesign-plan.md` §0 (especially §0.4, §0.5, the 2026-11-25 and 2026-11-27 rows of §0.6, and the D3
   amendment of 2026-11-21 in §0.7), §7.3, §8.1–8.2, plus `redesign-session-prompt.md` (standing rules) and
   `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: the last commits are P4.6 step 3
   `d609dab`, its tracker hash `117beb2`, then this prompt + the 2026-11-27 session-log row. The working tree should be
   clean. Fix the tracker first if it doesn't match, and say what was wrong.

**State at the end of the last session (2026-11-27)**

- The G9 paired pool-4 re-time (all goals, 244 runs) was launched in session 2026-11-27 at 14:59, alone on the
  machine, one process:
  `TIMING_OUT=<dir> TIMING_SHARD=0 TIMING_SHARDS=1 TIMING_POOL=4 TIMING_GOALS=all HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming`
  with `<dir>` = `/private/tmp/claude-502/-Users-shailendra-parikh--claude-spares-spare-h6pG74/f4273399-a3d5-4bdd-a13a-e2d10f0f4ccc/scratchpad/g9`
  (shard `timing-0.json`, log `run.log`).
- At 1 h 44 m it had 184/244 rows (Max End 67/89, Max Spending 67/89, Earliest Retire 50/66), no errors,
  ~1.7 runs/min; expected finish ~2 h 20 m total. The merge had not run yet when the session ended.

**Scope**

1. **G9 shard.** Check `<dir>/timing-0.json`. That directory is the old session's scratchpad and may be gone. Count
   rows by goal (244 = 89 / 89 / 66). If the file is missing or has fewer than 244 rows, re-run the shard (~2 h 20 m)
   with the command above and a new `<dir>` in this session's scratchpad. Run it alone on the machine: no builds,
   tests or scorecards while it runs. Tell me before re-launching.
2. **Merge.** Same env without `TIMING_SHARD`:
   `TIMING_OUT=<dir> TIMING_SHARDS=1 TIMING_POOL=4 TIMING_GOALS=all HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming`
   → `docs/optimizer-confidence/phase4-timing-pool4.md`. Check that outputs match the scorecard file
   (`scorecard/v2-full.json`, v1 baseline) by goal, and explain any mismatch (earlier runs: v2 89/89 after D11).
3. **Verdict (D3 amended, §8.1 G9).** Report by goal and overall: the median of per-run v2 / v1 (≤ 1.0× passes),
   p95 of v2 vs v1, per-case cap breaches, v2 faster on n/N, and the seeds / LP stage medians. Compare Max End
   with `phase3-timing-pool4.md` (2026-11-17: 0.78×, p95 33.6 vs 49.7 s, 0 breaches). Node only. The browser pool is
   P6.
4. **Close P4.6 if G9 passes:** §0.1 (next action), §0.4 G9 row, §0.5 complete, P4.6 ✅ with evidence (commits +
   `phase4-timing-pool4.md`), session log, P4.7 ⏭ (conditional, not needed). Next task: Phase 5 (P5.1 inventory). Write
   the next session prompt.
   **If G9 fails** (on any goal or overall): bring me the numbers by goal and where the time goes (seeds vs LP,
   which plans) before proposing anything. P4.7 (suffix re-projection) is the planned fallback, and a D3 change needs
   my agreement.

**Rules that matter most (unchanged)**

- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- `pnpm test:fast` after every code change. Fast-tier timeouts in `moves.test.ts` / crude tests under load are known
  flakes: re-run alone.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`. When optimizer2
  changes, also the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`,
  `fidelity.v1.test.ts`; `optimizeEngine.test.ts` when the switch or `optimizer2/result.ts` changes.
- One heavy run at a time when its timings matter. Never run `tsc`, tests or scorecards while a timing run is going.
- Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement
  first, then a §0.7 entry. No PRs, never push.
