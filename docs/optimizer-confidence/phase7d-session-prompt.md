We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.

Where we are (2026-11-30, after P7.0 step 4)

* P7.0 (pre-59½ rule across goals): steps 1–4 done — schema v39, projection penalty, v2 honours `allowEarlyWithdrawals` in every goal (contract + verifier follow), UI (option checkbox, folded Roth contributions field, warnings, penalty column / Sankey / CashFlows / all-in tax, rationale note, help). Read §0.2 P7.0 / P7.0a, §0.6 2026-11-30 (4)–(7), §0.7 2026-11-30 rows, §0.5 D row.
* State: tsc --force 0, lint clean, test:fast 1728 passed, test:opt 146 passed at the step 3 commit.
* The app's default engine is still v1 (`DEFAULT_ENGINE`, flips at Release N); v1 ignores the option. Check the option with `?optimizer=v2` (dev / RC).
* Open follow-up: B-owned ER certificate `gapBound` $25,065 (certify's improve does not forbid round-trips; ER proofs do) — the user's call.

This session, with the user:

1. Start: `git status`, `git log --oneline -6`; confirm the tracker; `pnpm test:fast`.
2. **Step 5 (re-checks)**: scorecard subset for the affected runs (ME / MS / ER runs with someone under 59½ at start; list them from `fullScenarios()` with `earlyLockAge`), v1 and v2: `pnpm scorecard --only …` (back up `scorecard/v2-full.json` / `v1-full.json` first and merge the records back — `--only` rewrites the file). G1–G3 triage under the extended rule (v1 draws early → §0.5). `--workers 2`. UAT rows U7 (MS) and U11a (ME / MS) with the user in the browser (`?optimizer=v2`); the user updates the sign-off notes, never tick them yourself. Close P7.0 only with the user.
3. **P7.0a**: as in the P7.0a row (v1 `scaleExpenses` per your call, v2 `goals/spend.ts`, `applyOptimizerResult.ts`, What-If + MC multipliers; Realized Gain / Total Outflow columns; Sankey label + tax base from `realizedGain`; Net Spend help; basis > balance warning). Open questions: "% of current plan" base, checkbox wording, Sankey bar name.

Checks before each commit: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`; `pnpm test:opt` when the diff touches the engine / optimizer (alone). Update the tracker as you go.

Rules (unchanged): golden CSVs and `bitExact` never change; `optimizer.ts` (v1) only P7.0a's `scaleExpenses`; `projection.ts` only for the pre-59½ feature; verifier changes via review + §0.7; no plan-named logic; plan changes need the user + §0.7; no PRs, never push. If you must stop for the user's input: commit first (after the checks) and write the next prompt.
