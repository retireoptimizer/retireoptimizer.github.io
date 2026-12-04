We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.

Where we are (2026-12-01, P7.0 ✅ and P7.0a ✅; full scorecard re-run next)

* P7.0 closed `af922b0`: §0.5 rows written (your go), F1 diagnosed and accepted as class A (`phase7/p7.0-step5-triage.md` §5; §11 item 6, §0.7 2026-12-01), F2 / F3 accepted, §0.4 G1 83/89, G2 84/89, G3 51/66, G-C ✅ 244/244.
* P7.0a closed: `18a6a76` (locked rows: `fixedExpenses.ts`, v1 `scaleTo` + v2 `spendScale` + apply + What-If, UI), `717ecc4` (Realized Gain / Total Outflow columns, Sankey tax base + note, help, basis warning). §0.6 2026-12-01 (11)–(12).
* Your calls 2026-12-01: verifier boundary probe and scorecard `NUDGES` keep scaling every row (no corpus plan locks one; known limit). Full scorecard after P7.0a.
* Carried (not P7.0 blockers): B-owned ER certificate `gapBound` $25,065 (certify's improve does not forbid round-trips); SS auto-fix stale mark (`InputsPage.tsx`, `end {age}` → `{lastSurvivor}`, Phase 2); UAT U7 / U11a sign-off notes are yours (never tick them).
* The app's default engine is still v1 (`DEFAULT_ENGINE`, flips at Release N). Check v2 with `?optimizer=v2`.

This session, with the user:

1. Start: `git status`, `git log --oneline -6`; `pnpm test:fast`.
2. Full scorecard re-run. P7.0a's `optimizer.ts` edit moved v1's `codeHash`, so every v1 record is a cache miss. The edit is gated (`hasLockedExpense`), so no corpus plan should move: any v1 change vs today's `v1-full.json` is a bug to diagnose, not a new baseline. v2 has no cache; its P7.0a change is gated the same way, so re-run it only if the user wants G9 timings judged (the last v2 seconds were sleep-inflated).
   - Back up: `cp docs/optimizer-confidence/scorecard/v1-full.json …/v1-full.pre-p70a.json` (and v2 if re-run).
   - Run (≈ 7 h awake): `caffeinate -i pnpm scorecard --set full --engines v1` (add `,v2` if agreed; `--workers N` for nice 19 if the machine is needed meanwhile).
   - Compare metric / age / spend per run against the backup (expect identical); regenerate the reports; §0.4 rows and a §0.6 line.
3. Then P7.1 RC1 per §10.

Checks before each commit: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`; `pnpm test:opt` when the diff touches the engine / optimizer (alone, ≈ 8 min). Update the tracker as you go (task row, §0.6 per step, §0.7 for every plan change). Delete throwaway test files before committing.
Rules (unchanged): golden CSVs and `bitExact` never change; `optimizer.ts` (v1) only P7.0a's `scaleTo` gate (done); `projection.ts` only for the pre-59½ feature; verifier changes via review + §0.7; no plan-named logic; plan changes need the user + §0.7; no PRs, never push. If you must stop for the user's input: commit first (after the checks) and write the next prompt (`phase7g-session-prompt.md`).
