# Optimizer v2 — Phase 2 session prompt

Paste this to start the Phase 2 session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phases 0 and 1 are complete, and the
plan was re-planned around an LP proposer on 2026-11-06 (D6; `replan-lp-draft.md`). This session is **Phase 2 — LP core
(§6): P2.1–P2.6**.

**Start of session**
1. Read `redesign-plan.md` §0, §1, §2, §6, §7.1 and §12, then `lp-prototype-spec.md` in full (§5 model, §6 realize, §8
   fidelity, Appendix A quirks). Read `CLAUDE.md` for test tiers and `redesign-session-prompt.md` for the standing rules
   (tracker updates, commits, no PRs, never push). They all apply.
2. Run `git status` and `git log --oneline -8` and confirm the tracker matches reality (P1.1–P1.3 ✅, D1–D9 recorded,
   `phase1-plus-results.md` committed). If not, fix the tracker first and say what was wrong.
3. Set P2.1 to 🟨 and show me in a few lines: the `highs` package and version you'll use, how it loads in the worker and in
   Node tests, and how the import boundary is enforced. Wait for my OK before adding the dependency.

**What earlier phases left you**
- Scorecard: `pnpm scorecard [--set core|full] [--engines …] [--workers N] [--only runs.json]`. **Always `--workers 2`**
  (runs at nice 19); my machine cannot take 8 shards. Engines register in `src/engine/__scorecard__/engines.ts` and may set
  `scoreOptions` to skip stability / verifier. Never bump `SCORECARD_VERSION`, change `recordKey`, or v1 `codeHash` inputs
  (~7 h recompute).
- Phase 1 crude+ engine (`src/engine/__scorecard__/crude/`): seeds, warm starts, pre-59 lock checks, v1-style outer loops.
  Phase 3 promotes it into `optimizer2/`; don't move it in this phase.
- Census (2026-11-06): the spec's v1 class covers 74/244 runs. NIIT (69) and senior bonus (48) exclude the most, hence P2.4.

**Phase 2 tasks (§6)**
- **P2.1** HiGHS as a runtime dependency (D7), lazy-loaded in the worker only; Node loader for tests. `solve.ts` with
  deterministic options and a time limit. Smoke tests: 2-variable LP, small MIP, determinism. Guard (lint rule or test):
  nothing outside `src/engine/optimizer2/` and `worker.ts` imports `highs`; `pnpm build` main chunk does not contain it.
- **P2.2** Model core (spec M2) in `src/engine/optimizer2/propose/lp/`. Fidelity on `zeroReturnSingle` with SS, LTCG and
  IRMAA fixed from engine rows. **Stop and show me the per-year mismatch table** before P2.3.
- **P2.3** SS taxability segments, LTCG bands, IRMAA tiers, CA/NY. One fast-tier unit test per piece on 5–8-year hand plans.
- **P2.4** NIIT and senior bonus, one binary per year each, only where the reference projection can reach them.
- **P2.5** Frozen-constant mode (D8) and `coverage.ts`: every unmodeled feature enters as per-year constants from the
  reference projection; record per run which features were exact and which frozen.
- **P2.6** Exit: spec §8 fidelity on every class fixture (incl. NIIT / senior-bonus plans), fidelity on the reference policy
  for every full-set plan in frozen-constant mode, HiGHS solve time per run (Node). Results table in the session log.

**Stop and check in with me** (a) before adding the dependency (P2.1), (b) after P2.2 fidelity, (c) if any fidelity target
looks unreachable, with the evidence.

**Rules that matter most this phase**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` must not change. Copy the engine
  quirks in spec Appendix A exactly; don't fix them.
- Fidelity tests that only build and solve the model are fast tier; anything calling `optimizeStrategy` goes in the opt tier
  with `optimizeCached`. Full-set fidelity sweeps are heavy tier (`__study__`).
- `pnpm test:fast` after every change; `pnpm exec tsc -b --force` and `pnpm lint` before each commit.
- No plan-named logic (§1.6). Update the §0 tracker as tasks start and close, and commit it with the task. End of session:
  §0.1, session-log row, short summary (tasks closed, fidelity numbers, solve times, open questions, next task).
