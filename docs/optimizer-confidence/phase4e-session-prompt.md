# Optimizer v2 — Phase 4 session 5 prompt (P4.4 certify)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 is complete; D12 = one
cut-over. **P4.1 (Max Spending), P4.2 (Earliest Retire) and P4.3 (canonicalize) are ✅** (`goals/maxSpend.ts`,
`goals/earliestRetire.ts`, `goals/maxEnd.ts`, `canonicalize.ts`, `optimizer2.goals.test.ts`, `phase4-maxspend.md`,
`phase4-earliestretire.md`, `phase4-canonicalize.md`). Start P4.4.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2 (the `certificate` field and `certify.ts` line), §7.3, §8.1 (G4–G6) and the
   2026-11-23 §0.7 entries, plus `redesign-session-prompt.md` (standing rules) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: P4.3 and this prompt are in the commit
   after `5d41de6`. Session log runs to 2026-11-23 (3). Fix the tracker first if it doesn't match, and say what was
   wrong.
3. Read what each goal already knows that a certificate needs: `core/solve.ts` (`SolveResult.candidates`, `lp`),
   `propose/lp/passes.ts` and `search.ts` (the MILP's bound / gap if HiGHS reports one), `goals/maxEnd.ts`,
   `goals/maxSpend.ts`, `goals/earliestRetire.ts`, and `__scorecard__/v2.ts` (how results are packaged).

**Scope (§2, §7.3):** `certify.ts` and the optional `OptimizeResult.certificate?: { lpBound?; gapBound; inversions;
floorMargin; seedSpread }`, filled for all three goals: LP bound (when the LP ran and the model is exact for the
plan; frozen features make it no bound), inversion certificate, floor margin (constant-split / preset floor vs the
shipped metric, G5), seed spread (candidate agreement, G6). Diagnostic only: not persisted, so `fieldRegistry`, the
schema and `optimizerKey` don't change. Define each field's meaning for Max Spending (spend) and Earliest Retire
(age) before building, and put the design to me if it differs from §2.

**Carried over:**
- Measure a paired v1/v2 sample in the same session before committing to a runtime shape. Time v1 with the
  scorecard's `APP_OPTIONS` (`{ useNelderMead: true, thorough: true }`): without them v1 runs 2–2.4× faster.
- Only an improved probe's failure is a bound.
- Under the D3 runtime budget, v2's per-run floor is one HiGHS solve; certify must not add a second one.
- G12 is at risk in P4.6 (v2 keeps conversions that beat its baseline where v1 adopted the baseline); report, don't
  change the gate.

**Rules that matter most (unchanged):**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- Any `model.ts` change: re-check Max End LP text identity on the full set. Hash every plan's free and fixed model
  before and after in a scratch study, then delete it.
- `pnpm test:fast` after every change.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint` and `pnpm test:fast`. When
  optimizer2 changes, also run the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`
  and `fidelity.v1.test.ts`.
- Scratch studies that import `highs` (directly or through `__scorecard__/v2.ts`) break `importBoundary.test.ts` or
  the bundle rules: keep them out of `src/` or delete them before committing.
- One heavy run at a time when its timings matter.
