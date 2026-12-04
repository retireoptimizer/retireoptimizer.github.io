We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.

Where we are (2026-11-30, after P7.0 step 3)

* Phases 0–6 closed. Phase 7: **P7.0 (pre-59½ rule across goals)** steps 1–3 done; **P7.0a** (fixed-amount expense rows + clarity columns) not started. Read the P7.0 / P7.0a rows in §0.2, §0.6 2026-11-30 (4)–(6), §0.7 2026-11-30 rows and the D row in §0.5 first.
* Step 3 (your calls, §0.7 2026-11-30 "P7.0 step 3 design"):
  * `earlyWithdrawal.ts`: `drawsEarly(row)` (`earlyWdPreTax` / `earlyWdRoth` > $1) and `earlyLockAge(plan)` (Person A's age at the first year a living pre-tax owner is past 59½; undefined when `allowEarlyWithdrawals`).
  * v2: `core/solve.ts` `lockHolds` = engine test; ME / MS / ER take the lock from the plan (`goals/*.ts`); improves inside solve, MS probes and certify use `holdLock` (relative: early-draw volume may not grow); MS re-searches unlocked when no level holds the lock (the "unavoidable" case ships with the penalty, your call); LP spend passes take `lockAge`.
  * Scorecard: contract `pre-59-pre-tax` for every goal unless the plan allows; verifier `contractClean` / `verify.ts` follow the same predicate (floor presets kept when contract-clean).
  * Re-recorded with you: v1 audit baseline, `coreRatchet.me2` / `.mix` (table in §0.6 (6)). Re-derived: D G2 vs v1 on today's engine (`V1_TODAY`), Z58 ME `conversionsDisabled` false + rothHeavy-rretired as the disabled case, floor restart on small budgets.
* State: `pnpm exec tsc -b --force` 0, lint clean, `test:fast` 1715 passed, `test:opt` 146 passed (12 skipped).
* Open follow-up (not blocking): B-owned ER certificate `gapBound` $25,065 (certify's improve does not forbid round-trips; ER proofs do). Decide with the user whether certify should take `noRoundTrip` for ER.

This session, with the user:

1. Start: `git status`, `git log --oneline -6`; confirm the tracker; `pnpm test:fast`.
2. **Step 4 (UI)** — design first, bring to the user (recommendation first):
   * Optimization Goal: option "Before 59½: avoid early withdrawals (default) / allow, paying the 10% penalty" → `strategy.optimizer.allowEarlyWithdrawals` (absent = avoid; UI writes false as absent).
   * Portfolio: `rothBasis` input per person (blank = no cap); help text.
   * Projections: early-withdrawal penalty column (Taxes group); Dashboard `allInTax` and the Sankey include the penalty.
   * Warnings: manual presets that draw early (projection warning like `hsaWarnings.ts`, your call 2026-11-30); ME / MS result that could not avoid early draws (the shipped projection has `drawsEarly` rows under avoid).
   * F10 "why no pre-tax before 59½" note; help page.
   * E2E only if routing / flows change.
3. **Step 5 (re-checks)**: scorecard subset for the affected runs (`pnpm scorecard --only …`; back up and merge `scorecard/v2-full.json` first — `--only` rewrites it); UAT U7 (MS) and U11a (ME / MS) with the user (sign-off notes are the user's). Close P7.0 only with the user.
4. **P7.0a**: as in the P7.0a row (v1 `scaleExpenses` your call, v2 `goals/spend.ts`, `applyOptimizerResult.ts`, What-If + MC multipliers; Realized Gain / Total Outflow columns; Sankey label + tax base from `realizedGain`; Net Spend help; basis > balance warning). Open questions: "% of current plan" base, checkbox wording, Sankey bar name.

Checks before each commit: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`; `pnpm test:opt` when the diff touches the engine / optimizer (alone, ≈ 8 min). Update the tracker as you go.

Rules (unchanged): golden CSVs and `bitExact` never change; `optimizer.ts` (v1) only P7.0a's `scaleExpenses`; `projection.ts` only for the pre-59½ feature; verifier changes via review + §0.7; no plan-named logic; plan changes need the user + §0.7; no PRs, never push. If you must stop for the user's input: commit first (after the checks) and write the next prompt.
