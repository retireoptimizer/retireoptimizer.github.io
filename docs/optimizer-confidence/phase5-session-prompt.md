# Optimizer v2 — Phase 5 session 1 prompt (P5.1 inventory of existing optimizer assertions)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). **Phase 4's tasks are done**
(P4.6 closed 2026-11-27; P4.7 not needed). Phase 5 moves the existing suites onto v2 (§8.3). It starts with P5.1.

**Start of session**

1. Read `redesign-plan.md` §0 (especially §0.1, §0.4 and the 2026-11-27 rows of §0.6), §2, §7.3 (the engine switch),
   §8.3 and §10, plus `redesign-session-prompt.md` (standing rules) and `CLAUDE.md` (test tiers, `optimizeCached`).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: the last commits are the G9 report
   `f82fce2`, then the P4.6 close + this prompt. The working tree should be clean. Fix the tracker first if it doesn't
   match, and say what was wrong.

**State at the end of the last session (2026-11-27)**

- G9 passes in Node on every goal (`phase4-timing-pool4.md`). The per-run v2 / v1 median is 0.68× over all goals:
  Max End 0.97×, Max Spending 0.64×, Earliest Retire 0.42×. p95 is 37.4 vs 67.3 s, with 0 per-case breaches.
- **Max End margin is thin.** It was 0.78× on 2026-11-17. Seeds and LP times are unchanged per plan. The +2.7 s
  median comes from the stages after the LP (canonicalize / certify). Note anything in Phase 5 that adds v2 Max End
  time.
- Gates: G1 86/89 + 3 triaged, G2 87/89 + 2 triaged, G3 56/66 + 10 triaged, G8, G9 (Node), G11, G12 (amended) and
  G-C (v2 244/244) pass. **G4, G5, G6, G7 and G10 are not measured for v2** (no v2 start hooks, no MC subset). Raise
  this with me before Phase 5 exit. Don't decide it alone.
- Engine switch: `src/engine/optimizeEngine.ts` (`engine?: 'v1' | 'v2'`, `DEFAULT_ENGINE = 'v1'`, `mcAware` v2 calls
  fall back to v1). The opt-tier tests still call `optimizeStrategy` / `optimizeCached` directly, so
  `OPTIMIZER_ENGINE` (P5.2) does not exist yet.

**Scope: P5.1 only**

1. **Inventory.** Classify every optimizer assertion in the opt tier (`OPT_FILES` in `vitest.config.ts`, v1-side
   files: `optimizer.test.ts`, `optimizer.isolation`, `.smoke`, `.swl`, `applyOptimizerResult`, `conversionBenefit`,
   `strategy/frozenSettings`, `strategy/savedRoundTrip`, `qcd/hsa/tips.optimizer`, `optimizerSnapshot`,
   `audit/optimizerAudit`). §8.3 says 52 cases in `optimizer*.test.ts`; count them again. For each assertion record:
   file, test name, what it pins, and a class:
   - **property**: holds for any correct optimizer. Keep as is.
   - **v1-internal**: evaluation counts, smoothing, a specific competitor, phase names. Rewrite as a property, or
     retire it with v1.
   - **value pin**: an exact number or policy. Re-record it deliberately in P5.2.
   Where it's cheap, add a column saying whether v2 is expected to pass as is. If unsure, don't run v2. Mark it as a
   P5.2 check instead.
2. **Committed table** at `docs/optimizer-confidence/phase5-inventory.md`. Give counts by class and by file, then
   flag borderline cases for my review. Propose, but don't build, how P5.2 routes the opt tier through
   `optimizeEngine` under `OPTIMIZER_ENGINE` without changing v1 results. `optimizer.ts` never changes.
3. Tracker: P5.1 🟨 at start, ✅ with the commit and table at close, plus a session-log row. Then write the P5.2 session
   prompt.

This is read-and-classify work. No heavy runs are needed. If a single opt test has to run to settle a class, use
`pnpm vitest run <file> -t "<name>"` and `optimizeCached`.

**Rules that matter most (unchanged)**

- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- `pnpm test:fast` after every code change. Fast-tier timeouts in `moves.test.ts` / crude tests under load are known
  flakes: re-run alone.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast` (docs-only
  commits can skip these). When optimizer2 changes, also the opt files `optimizer2.test.ts`,
  `optimizer2.goals.test.ts`, `improvePool.test.ts`, `fidelity.v1.test.ts`; `optimizeEngine.test.ts` when the switch
  or `optimizer2/result.ts` changes.
- One heavy run at a time when its timings matter. Run scorecards with `--workers` ≤ 4 (nice 19).
- Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement
  first, then a §0.7 entry. No PRs, never push.
