# Optimizer v2 — Phase 4 session 4 prompt (P4.3 canonicalize)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 is complete; D12 = one
cut-over. **P4.1 (Max Spending) and P4.2 (Earliest Retire) are ✅** (`goals/maxSpend.ts`, `goals/earliestRetire.ts`,
`optimizer2.goals.test.ts`, `phase4-maxspend.md`, `phase4-earliestretire.md`). Start P4.3.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7.3 (the canonicalize paragraph), §8.1 (G12) and §8.2 (contract checks, incl.
   `round-trip-conversion`), plus D2 in §0.3, `redesign-session-prompt.md` (standing rules) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: P4.2 step 1 `c432c91`; step 2, the P4.2
   close and this prompt are in the commit after it. Session log runs to 2026-11-23 (2). Fix the tracker first if it
   doesn't match, and say what was wrong.
3. Read v1's presentation passes in `src/engine/optimizer.ts` (read only, frozen: window compaction, unreachable-split
   rewrite, conversion adoption guard `CONVERSION_MIN_GAIN`, round-trip handling). Then read
   `__scorecard__/metrics.ts` (`contractFailures`, conversion-year count, total variation) and how the three goals
   ship a policy today: `v2.ts` `toResult` / `spendResult` / `retireResult`.

**Scope (§7.3):**
- `canonicalize.ts` with the D2 tie-break (fewest conversion years → earliest → smoothest pre-tax share → taxable
  before Roth).
- A total loss budget ≤ min($250, 0.01%) of the metric, with the engine as judge.
- Round-trip removal.
- Compact/expand stability.
- Integer `convAmt`.
- The conversion adoption guard, using the same `CONVERSION_MIN_GAIN` rule.

It applies to all three goals:
- Max Spending: the spend stays feasible.
- Earliest Retire: the lock holds in every row and the age stays the same.

Tests: the budget, fixed point (canonicalize twice = once), and the contract checks clean.

Put the design to me before building if it differs from §7.3.

**Carried over from P4.1–P4.2:**
- Measure a paired v1/v2 sample in the same session before committing to a runtime shape. The recorded scorecard
  timings ran under load.
- Only an improved probe's failure is a bound.
- Under the D3 runtime budget, v2's per-run floor is one HiGHS solve.

**Rules that matter most (unchanged):**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- Any `model.ts` change: re-check Max End LP text identity on the full set. Hash every plan's free and fixed model
  before and after in a scratch study, then delete it.
- `pnpm test:fast` after every change.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint` and `pnpm test:fast`. When
  optimizer2 changes, also run the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`
  and `fidelity.v1.test.ts`.
- Scratch studies that import `highs` break `importBoundary.test.ts`: keep them out of `src/` or delete them before
  committing.
- One heavy run at a time when its timings matter.
