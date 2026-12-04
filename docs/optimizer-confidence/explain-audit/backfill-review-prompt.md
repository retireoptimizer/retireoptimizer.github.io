Work directly on `main` in the `.claude/worktrees/main-ss` worktree. After every commit, fast-forward `optimizer-v2` to `main` and log the session in `docs/optimizer-confidence/redesign-plan.md` §0.6 (see session 28).

I ran the policy-window backfill:
`pnpm scorecard --set full --engines v1,v2 --backfill-policy --workers 4`

Context: `docs/optimizer-confidence/explain-audit/findings.md` and §0.6 sessions 25–28. Records gained `policy` / `baselinePolicy` (`src/engine/__scorecard__/metrics.ts`, `backfillPolicy`). The explanation audit (`src/engine/audit/explanationAudit.ts`) rebuilds exactly from them; the gate is `src/engine/audit/explanationGate.test.ts`.

1. **Verify the backfill.** For `docs/optimizer-confidence/scorecard/{v1,v2}-full.json`:
   - Record count is still 244 per engine.
   - How many records have `policy`, how many are `policyBackfill: 'hash-mismatch'`, and how many have neither (errored or missing).
   - Against `git show HEAD:<file>`, no field other than `policy` / `baselinePolicy` / `policyBackfill` changed.
   - The `summary-*-full.md` diffs are only the "Generated" timestamp; `report-full.html` and `diff-full.md` are unchanged apart from timestamps.

   If any record has a hash mismatch, stop and report it (run id, engine, tags) before going further: it means a result is not reproducible.
2. **Re-run the audit:** `HEAVY=1 pnpm vitest run src/engine/__study__/explanationAudit.test.ts`. Report:
   - rebuilt-faithfully and judged (owned) runs per engine, against the earlier v1 67 / v2 82;
   - any run still excluded, and why;
   - the verdict and driver tables;
   - any new wrong / overclaim / missed note or contradicted sentence now that previously excluded runs (`tradCap` windows, pre-59½ clamps, survivor and QCD plans) are judged.

   For any failure, show the year, what was measured, and the note text, and say whether the fault is in the note, the measurement (`src/engine/explain/attribution.ts`) or the audit's reading of the note. Propose a fix; don't change gate thresholds to make it pass.
3. **Next steps, once 1–2 are clean** (ask me before each that changes behavior):
   - Raise `MIN_JUDGED` in the gate to the new judged counts (all owned runs if every record rebuilds).
   - Once every record has `policy`, drop the fitted-split fallback in `rebuild()` and the fidelity exclusion, so the gate covers the whole corpus.
   - Refresh `explain-audit/findings.md` with the post-backfill numbers.
   - Commit the backfilled JSON together with the code change.

Checks before each commit: `pnpm exec tsc -b --force`, `pnpm lint`, `pnpm test:fast`, and `pnpm vitest run src/engine/audit/explanationGate.test.ts`.
