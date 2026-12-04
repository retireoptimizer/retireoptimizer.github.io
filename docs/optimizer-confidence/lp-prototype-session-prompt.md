Start the LP/MILP optimizer prototype for FireOpt.

Context: read these first, in order. They are the source of truth for scope and the gate.
- docs/optimizer-confidence/analysis.md: why (findings F1–F10, root causes)
- docs/optimizer-confidence/lp-prototype-spec.md: what to build, milestones M0–M6, gates G1–G7
- src/engine/audit/optimalityAudit.ts: the Phase 1 audit, used as the refiner and verifier
- CLAUDE.md: testing tiers and conventions

Ground rules:
- Work on local branches only. Never push or open a PR.
- The prototype is test-only. Don't change behavior in projection.ts, optimizer.ts, the worker, store, schema or UI. App code must not import src/engine/lp/.
- Optimize the current objective unchanged (analysis §6.1–6.2 are still open), so comparisons are like for like.
- You may add `highs` (npm) as a devDependency. Ask me before adding anything else.
- Copy the engine quirks listed in spec Appendix A exactly; don't fix them here.
- Commit at the end of each milestone, after `tsc -b --force` and `pnpm test:fast` (plus `pnpm test:opt` if an opt-tier file changed).

Step 1 (M0): make sure the TIPS/QCD/HSA Phase 4 work is on main. Rebase the local `optimality-audit` branch onto main and resolve any conflicts. Re-record the audit ratchet (`UPDATE_AUDIT=1 npx vitest run --project opt src/engine/audit/optimizerAudit.test.ts`) and re-run the Phase 1 study (`pnpm test:heavy src/engine/__study__/optimalityAudit.study.test.ts`). Summarize what moved relative to the committed docs/optimizer-confidence/audit-baseline.md, commit, then create `lp-prototype` from it.

Step 2: before writing model code, confirm the v1 class fixtures with lpEligible-style checks against the reference projections (spec §4), and tell me which fixtures are in or out and why.

Then work through M1–M6. Stop and check in with me at three points:
(a) after M2 fidelity, with the per-year mismatch table;
(b) if any gate looks unreachable, with the evidence;
(c) at M6, with lp-prototype-results.md and your recommendation (proceed to integration, or fall back to analysis phases 2a–2c).
