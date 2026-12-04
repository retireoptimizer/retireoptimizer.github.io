We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.

Where we are (2026-11-30)

* Phases 0–6 closed (UAT 45/45, `uat/signoff.md`). Phase 7 started with **P7.0 (pre-59½ rule across goals)** and **P7.0a (fixed-amount expense rows + clarity columns)**, both before RC1 (your calls, §0.7 2026-11-30 rows). Read the P7.0 / P7.0a rows in §0.2 and the 2026-11-30 rows of §0.6 / §0.7 before anything else.
* Evidence: `phase7/p7.0-evidence.md` (exposure on 178 ME / MS runs; locked re-projection: 0 newly infeasible, v2 loss ≤ 6.5% ME / 9.0% MS, upper bounds).
* Decisions (all the user's, 2026-11-30):
  * Lock age exact 59½ by birth month, **per person** (`earlyWithdrawal.ts` `past59Half`, like `qcdEligible`).
  * Over-59½ spouse's IRA pays pre-tax first (done in the projection).
  * Roth: optional `rothBasis` input; blank = no cap; the household Roth pool unlocks when any living Roth owner is past 59½ (done in the projection).
  * The 10% penalty is modeled in the projection whenever an early draw happens (done).
  * **User option** `allowEarlyWithdrawals` (flat Plan + `strategy.optimizer`; absent / false = **avoid**, the default; true = allow, paying the penalty), honoured by v2 in **every goal**, Earliest Retire included.
  * ACA: MAGI under $1 counts as no income (`aca.ts` `ACA_MAGI_FLOOR`, done).
* Commits so far: `655ef6a` step 1 (schema v39: `rothBasis`, `fixedAmount`, `allowEarlyWithdrawals`, no-op migration, `planMigrationV39.test.ts`), `79c67ee` step 2 (projection + v2 LP prices the penalty + ACA floor). Row fields now available: `earlyWdPreTax`, `earlyWdRoth`, `earlyWdPenalty`, `earlyWdRate` (marginal 0 / 0.1 on the next pre-tax dollar), `realizedGain`. LP: `YearConstants.earlyK` (= the reference's `earlyWdRate`) on `wTr` in the cash row and the brokerage pull, the rest in `resid.early`.
* State at hand-off: `pnpm exec tsc -b --force` 0, lint clean, `test:fast` 1708 passed. **`test:opt` has 6 expected failures that step 3 resolves:**
  1–3. `audit/optimizerAudit.test.ts` (v1 ratchet): planD / planR / zeroReturnSingle@58 Max End gaps grew (v1's early draws now pay the penalty; the audit finds penalty-free policies).
  4. `optimizer2/optimizer2.goals.test.ts` "D: G2 vs v1" Max Spending: v2 $93,740.60 < v1 $93,971.55.
  5. same file, "floor restart … (P4.6)": `expected -1 to be greater than 0`.
  6. same file, "Z58: contracts clean … (conversionsDisabled true)": conversions now beat the baseline by more than `CONVERSION_MIN_GAIN`, so `conversionsDisabled` is false.

This session: **P7.0 step 3 — v2 honours the option; contract check and verifier follow it.** Then step 4 (UI) and step 5 (re-checks), then P7.0a, with the user.

1. Start: `git status`, `git log --oneline -8` (the step 2 commit `79c67ee` and the prompt commit are the newest); confirm the tracker matches. Run `pnpm test:fast` to confirm the green baseline.

2. **Design first, then bring it to the user (recommendation first) before coding.** What exists today (verify each):
   * One lock predicate everywhere is an **A-age** threshold: `optimizer2/core/solve.ts:104` `lockHolds(proj, lockAge)` = no row with `ageA < lockAge && netSpend > 0 && wdTrd > 1`; `goals/earliestRetire.ts:81` `LOCK_AGE = 59`; `propose/seeds.ts:90` `applyLock` (pre-lock `pctTraditional` → Roth by `fromAge`, which is A's age); `moves/search.ts:131,138` (`lockAge`, `holdLock`); `moves/improve.ts:68`; `canonicalize.ts:210–220`; `certify.ts:80–84`; `propose/lp/passes.ts:87` (`lockedCandidate`); `propose/lp/model.ts:282` (`lp.fix(wTr, 0)` when `y.ageA < lockAge`). `goals/maxEnd.ts` / `maxSpend.ts` take `solve` options with `lockAge` **omitted** from the type: ME / MS never lock.
   * Scorecard: `__scorecard__/metrics.ts:148` contract `pre-59-pre-tax` (ER only, `ageA < 59`); `gates.ts:137` G3 uses it; verifier `verifier/verify.ts:77` `PRE_TAX_LOCK_AGE = 59` (ER only) and `verifier/audit.ts` (`contractClean`, lines ~82, 278, 478). Verifier changes need review + a §0.7 entry. v1 (`optimizer.ts`, frozen) keeps its own ER clamp at 59 (~1703) and ignores the option.
   * Recommended direction (for the user to confirm):
     * Replace the A-age lock with an **engine-based predicate**: under "avoid", a policy is valid when no row has `earlyWdPreTax > 1` (and `earlyWdRoth > 1` when a basis is entered). This is per person and exact for the reroute and the inherited exemption. Under "allow", no lock (the penalty is in the score).
     * Per-year "fully locked" flag (every pre-tax owner under 59½, from the projection's ages / dobs) for the places that need a policy-level rule: `applyLock` in seeds, the move filter, the LP `lp.fix(wTr, 0)`. In reroute years (one spouse past 59½) don't fix `wTr`; let the projection's `earlyWdPreTax` check reject draws beyond the older spouse's IRA.
     * Thread one option, e.g. `earlyWithdrawals: 'avoid' | 'allow'` derived from `plan.allowEarlyWithdrawals`, through `goals/maxEnd`, `maxSpend`, `earliestRetire`, `core/solve`, `canonicalize`, `certify`, LP passes. Output stays f(plan, goal, options).
     * Earliest Retire: replace `LOCK_AGE = 59` (A's age) by the new predicate; with "allow" it may retire earlier by paying the penalty.
     * Contract `pre-59-pre-tax` → all goals, engine-based (`earlyWdPreTax > 1` under avoid), and only when the plan does not allow early withdrawals. G2 / G3 triage: where **v1's** result draws early (v1 ignores the option), a v2 loss vs v1 is a §0.5 entry, as the existing "baseline violates the contract" rule does for round-trips (extend it to ME / MS; needs the user + §0.7).
     * Verifier lock follows the same predicate for all goals (review + §0.7).
   * Ask also: whether manual-mode ("Set it myself") presets should get a warning when they draw early (the penalty is already modeled there; the user asked to model the penalty, not to block). Default recommendation: a projection warning like `hsaWarnings.ts`, shipped in step 4.

3. Implement after the user's go. Tests:
   * Fast: the predicate (couple with one spouse past 59½, inherited exemption, Roth basis), `applyLock` per person, LP fix in fully-locked years only, option threading (avoid vs allow produce different policies on a cheap plan), contract check.
   * Opt (`optimizeCached`, cheap fixtures: planF/G/P, Z58; not samplePlan): ME / MS / ER under avoid have `earlyWdPenalty === 0` on every row; under allow they may pay it and score ≥ avoid.
   * Resolve the 6 failures above: **re-record the v1 audit ratchet deliberately** (`optimizerAudit.baseline.json`; check how `optimizerAudit.test.ts` regenerates it) and only after showing the user the before / after gaps; re-derive the D G2 and floor-restart expectations against the new engine (they compare v2 to v1, and v1 now pays penalties v2 avoids, so v2 can now be below v1: that is the triage case); Z58 `conversionsDisabled` expectation re-checked under avoid. Never silently loosen a tolerance.
   * `__regression__/optimizerSnapshot.test.ts` (v1 / v2 snapshots) and `__scorecard__/coreRatchet.*` (v2): re-record only deliberately (`UPDATE_BITEXACT=1`, `OPTIMIZER_ENGINE=v2`; `UPDATE_RATCHET=1`), each with the user.

4. Checks before each commit: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`; `pnpm test:opt` (≈ 2.5 min; nothing else heavy running — concurrent runs cause timeouts in `crude.test.ts` / `moves.test.ts`). Update the tracker as you go (P7.0 row, §0.6 row per step, §0.7 for every plan change).

5. Then, with the user:
   * **Step 4 (UI):** the option in Optimization Goal ("Before 59½: avoid early withdrawals / allow, paying the 10% penalty"), `rothBasis` input per person (Portfolio), the early-withdrawal penalty column (Projections, Taxes group), Dashboard `allInTax` and the Sankey include the penalty, help text; F10 "why no pre-tax before 59½" note.
   * **Step 5 (re-checks):** scorecard subset for the affected runs (`pnpm scorecard --only …`; back up and merge `scorecard/v2-full.json` first: `--only` rewrites it with just the subset); UAT rows U7 (MS) and U11a (ME / MS) with the user (their sign-off notes are updated by the user, never ticked by you). Close P7.0 only with the user.
   * **P7.0a:** `fixedAmount` in v1 `optimizer.ts` `scaleExpenses`, v2 `optimizer2/goals/spend.ts`, `applyOptimizerResult.ts`, What-If and MC spending multipliers (your calls: all spend scaling; all rows fixed → "nothing to scale"); Realized Gain and Total Outflow columns (Total Outflow = Net Spend + Fed + State + IRMAA + NIIT + ACA + HSA penalty + early-withdrawal penalty; ties to the Sankey's non-transfer bars in Today's $); Sankey "Net Spending" bar rename / tooltip and its tax base from `realizedGain`; Net Spend help text; Inputs warning when taxable basis > taxable balance. Open questions for the user: the "% of current plan" headline base, checkbox wording, Sankey bar name.

How to gather evidence

* Node: a throwaway vitest file in `src/engine/` (delete before committing), `--project fast`, `pinDate()`; `setHighsLoader(nodeHighsLoader)` + `v2Setup()` / `v2OptimizeParallel` with `createImprovePool(3)` (`__scorecard__/v2.ts`, `improvePool.ts`), v1 via `ENGINES.v1.optimize` (`__scorecard__/engines.ts`). Scenarios: `fullScenarios()` (`__scorecard__/scenarios.ts`). Write results to the scratchpad; long runs with `run_in_background`.

Rules (unchanged unless noted)

* Golden CSVs and `bitExact` never change. `optimizer.ts` (v1) never changes, except P7.0a's `scaleExpenses` (your call 2026-11-30). `projection.ts` changes were lifted for the pre-59½ feature only (§0.7 2026-11-30). `__scorecard__/verifier/` changes only through review and a §0.7 entry. No plan-named logic.
* Plan changes need the user's agreement, then a §0.7 entry. No PRs, never push.
* If you have to stop for the user's input: commit first (after the checks) and write the next prompt (`phase7c-session-prompt.md`).
