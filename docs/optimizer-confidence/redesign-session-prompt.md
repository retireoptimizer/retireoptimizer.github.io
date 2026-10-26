# Optimizer v2 — session prompt

Paste this to start (or resume) a work session.

---

We are implementing the optimizer v2 redesign. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Background:
`docs/optimizer-confidence/analysis.md` (findings F1–F10) and `lp-prototype-spec.md`, on the local `optimality-audit`
branch.

**Start of session**
1. Read `redesign-plan.md` in full, then §0.1 *Current state* and §0.2 *Tasks*. Read `CLAUDE.md` for the test-tier rules.
2. Run `git status` and `git log --oneline -5` on the branch named in §0.1 and confirm the tracker matches reality
   (commits listed as evidence exist). If it doesn't, fix the tracker first and say what was wrong.
3. Pick the first task that is 🟨, else the first ⬜ whose prerequisites are ✅. Tell me which task(s) you will do this
   session and what evidence will close them, then start. Don't ask me to confirm unless a §0.3 decision blocks it.

**While working**
- Follow §1 principles strictly. In particular: `projection.ts`, golden CSVs and `bitExact` must not change; v1
  (`optimizer.ts`) stays frozen; no plan-specific competitors; v2 optimizes v1's exact objective.
- Tests: `pnpm test:fast` after every change; `pnpm test:opt` (or the single relevant opt file) when optimizer-area files
  change; `pnpm exec tsc -b --force` before each commit. New tests that call `optimizeStrategy` go in opt-tier files and use
  `optimizeCached`.
- Update the §0 tracker as each task starts (🟨) and closes (✅ with evidence) — not only at session end — and
  commit it with the task.
- Commit at the end of each task with the task ID in the subject (e.g. `test(scorecard): P0.4 scenario corpus`). Local
  branches only: no PRs, never push. Integration into `main` is a local merge at Release N (P7.2), done only
  when I ask.
- If a result contradicts the plan (a gate can't be met, a phase-exit fails, a scenario loss is class A), stop and report
  with numbers rather than working around it. Propose a plan change; record it in §0.7 only after I agree.

**End of session**
1. Update §0: task statuses with evidence (commit hash / file), §0.1 *Current state* (phase, last updated, next action,
   blockers), any decisions, gate results and triaged losses, and one session-log row.
2. Commit the tracker update.
3. Give me a short summary: tasks closed, numbers that matter (scorecard deltas, gate status, runtime), open questions,
   and the next task.

**This session:** begin at P0.1 (rebase `optimality-audit` onto `main`, move `redesign-plan.md` and this prompt onto it),
then continue through Phase 0 as far as the session allows.
