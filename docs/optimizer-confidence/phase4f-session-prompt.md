# Optimizer v2 — Phase 4 session 6 prompt (P4.5 engine switch)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 is complete; D12 = one
cut-over. **P4.1–P4.4 are ✅** (`goals/maxSpend.ts`, `goals/earliestRetire.ts`, `goals/maxEnd.ts`, `canonicalize.ts`,
`certify.ts`; `phase4-maxspend.md`, `phase4-earliestretire.md`, `phase4-canonicalize.md`, `phase4-certify.md`). Start P4.5.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2 (the `opts.engine` line and `OptimizeResult.certificate`), §7.3, §9.1, §10 and
   the 2026-11-23 §0.7 entries, plus `redesign-session-prompt.md` (standing rules) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: P4.4 and this prompt are in the commit
   after `d2031ec`. Session log runs to 2026-11-23 (4). Fix the tracker first if it doesn't match, and say what was
   wrong.
3. Read how the app reaches the optimizer: `src/engine/worker.ts`, `workerClient.ts`, `src/store/strategyActions.ts`
   (`runOptimizer`), and `__scorecard__/v2.ts` (what v2 needs: `optimizerInput`, HiGHS loaded once, the improve pool or
   in-process solve).

**Scope (§2, P4.5):** `opts.engine: 'v1' | 'v2'` in `optimizeStrategy`, default `'v1'`, internal and never persisted;
v1's opt tier unchanged. v2 returns the same `OptimizeResult` contract plus `certificate`.

**Put the shape to me before building.** It collides with a standing rule: `optimizer.ts` never changes, and both
`optimizeStrategy` and `OptimizeResult` live there. Options to bring with their costs: (a) a wrapper module that
owns the switch (callers move to it; `optimizer.ts` untouched); (b) a minimal, reviewed edit to `optimizer.ts`
(an optional `engine` field and `certificate?` on `OptimizeResult`, plus a dispatch line), with `bitExact` and
the v1 opt tier as proof that v1 is unchanged. Also settle: v2 is async (HiGHS loads lazily, D7) while
`optimizeStrategy` is sync; and whether the worker's v2 path uses an improve pool in the browser (P6) or the
in-process solve for now.

**Carried over:**
- Measure a paired v1/v2 sample in the same session before committing to a runtime shape. Time v1 with the
  scorecard's `APP_OPTIONS` (`{ useNelderMead: true, thorough: true }`).
- v2's moves hold the pre-59 lock in the policy only; anything that scores candidates outside `solve` must check
  `lockHolds` per row (certify's first run counted pre-59 pre-tax policies).
- G12 is at risk in P4.6; B's Earliest Retire model-side gap (+$35K) is a triage candidate.

**Rules that matter most (unchanged):**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change (unless you
  approve option (b) above).
- No plan-named logic; output = f(plan, goal, options).
- Any `model.ts` change: re-check Max End LP text identity on the full set. Hash every plan's free and fixed model
  before and after in a scratch study, then delete it.
- `pnpm test:fast` after every change.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint` and `pnpm test:fast`. When
  optimizer2 changes, also run the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`
  and `fidelity.v1.test.ts`; when the switch touches v1's path, the full `pnpm test:opt`.
- Scratch studies that import `highs` (directly or through `__scorecard__/v2.ts`) break `importBoundary.test.ts` or
  the bundle rules: keep them out of `src/` or delete them before committing.
- One heavy run at a time when its timings matter.
