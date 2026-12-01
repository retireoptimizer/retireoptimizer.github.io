We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.

Where we are (2026-12-01, P7.0 step 5 scorecard done, awaiting your triage calls)

* P7.0 (pre-59½ rule across goals): steps 1–4 committed; step 5 re-checks done in the last commit. Read §0.6 2026-11-30 (8) and 2026-12-01 (9), §0.7 2026-11-30 entries "4.5 scorecard cache codeHash" and "7.3 Max Spending clean re-search", §0.5 D row.
* Committed in step 5: v1 scorecard `codeHash` also hashes `projection.ts` + `earlyWithdrawal.ts` (the old key let 202 stale v1 records through); v2 Max Spending clean re-search (`goals/maxSpend.ts`: when a feasible result round-trips with optimizer-owned conversions, a second search rejects round-trip probes; gated, other plans bit-identical; `earlyWithdrawals.goals.test.ts` asserts no round-trip on Z58); merged `v1-full.json` / `v2-full.json` (244 each) and regenerated reports; `phase7/p7.0a-design.md` (your calls 2026-11-30).
* UAT U7 / U11a numbers: §0.6 (8) and the step 5 triage file. The sign-off notes are yours to write; never tick them.
* **Triage table:** `docs/optimizer-confidence/phase7/p7.0-step5-triage.md`. Full set: G-C ✅ 0/244, G1 83/89, G2 84/89, G3 51/66 (G4 / G9 not judged: verify off; overnight-sleep-inflated seconds).
* The app's default engine is still v1 (`DEFAULT_ENGINE`, flips at Release N). Check v2 with `?optimizer=v2`.

This session, with the user:

1. Start: `git status`, `git log --oneline -6`; `pnpm test:fast`.
2. **Triage decisions** (triage file §4):
   a. §0.5 rows: 8 new + 9 updates as proposed (write them only after the user's go).
   b. F1 M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · ER −$19,254: v2 fell $22.3K from its pre-P7.0 result with allow identical, so the lock is not binding. Diagnose (what in steps 2–3 moved this plan's projection or search; v1 also moved +$2.4K) or accept as class A.
   c. F2 M-coupleDeath-taxableHeavy-r55-hsa · ER −$708 (v1 rose $45.5K): accept as class A?
   d. F3 R · ME allow $697 below avoid with no early draw (also UAT U11a browser): accept or look at it.
   e. D · MS §0.5 row: v1 $93,260 vs scorecard $93,664.
   f. Carried over: B-owned ER certificate `gapBound` $25,065 (certify's improve does not forbid round-trips); the SS auto-fix (`InputsPage.tsx:248`, `end {age}` → `{lastSurvivor}`) marks a stored result stale with a bit-identical projection (pre-existing, Phase 2); U11a ME browser vs Node −$697.
3. **Close P7.0** only with the user: task row ✅ with hashes, §0.6 row, §0.4 gate rows (G1/G2/G3/G-C numbers).
4. **P7.0a** per `phase7/p7.0a-design.md` (all four questions decided): `fixedAmount?: true` (schema v39, optional, no-op migration, field registry), the one scaling rule at every site (v1 `scaleExpenses` is the only v1 change; `hasFixed` gate keeps unflagged plans bit-identical), lock icon + legend / goal card / slider label / MS headline, folded clarity items. A flagged-row MS opt test on a cheap fixture (`optimizeCached`). The `optimizer.ts` edit invalidates the v1 scorecard cache (full v1 ≈ 7 h awake): run it with `caffeinate -i` and agree when with the user.

Checks before each commit: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`; `pnpm test:opt` when the diff touches the engine / optimizer (alone, ≈ 8 min). Update the tracker as you go (task row, §0.6 per step, §0.7 for every plan change). Delete throwaway test files before committing. Long scorecard runs: `caffeinate -i pnpm scorecard …` (the Mac sleeps otherwise; nice 19 does not keep it awake); back up `<engine>-full.json` before `--only` and merge back.

Rules (unchanged): golden CSVs and `bitExact` never change; `optimizer.ts` (v1) only P7.0a's `scaleExpenses`; `projection.ts` only for the pre-59½ feature; verifier changes via review + §0.7; no plan-named logic; plan changes need the user + §0.7; no PRs, never push. If you must stop for the user's input: commit first (after the checks) and write the next prompt (`phase7f-session-prompt.md`).
