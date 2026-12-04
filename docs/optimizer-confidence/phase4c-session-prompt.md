# Optimizer v2 — Phase 4 session 3 prompt (P4.2 Earliest Retire)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 is complete; D12 = one
cut-over. **P4.1 (Max Spending on the core) is ✅** (`goals/maxSpend.ts`, `optimizer2.goals.test.ts`,
`phase4-maxspend.md`). Start P4.2.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7.3 (Earliest Retire row) and §8.1 (G3), `redesign-session-prompt.md`
   (standing rules) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: P4.1 steps 2–4 `5fdac57`, `1ecba4d`,
   `5d63d73`; step 5 + P4.1 close + this prompt in the commit after it. Session log to 2026-11-23. Fix the tracker first
   if not, and say what was wrong.
3. Read v1's Earliest Retire path in `src/engine/optimizer.ts` (`goal === 'min-retirement-age'`, ~1676–1760: age walk,
   pre-59 clamp, warm start, stop reasons and headlines; read only, frozen), the crude engine's version
   (`__scorecard__/crude/crude.ts` `earliestRetire`), `core/solve.ts` (`lockAge`: the LP is skipped under a lock today),
   `moves/improve.ts` (`lockPreTaxBeforeAge`) and `goals/maxSpend.ts` (the pattern to follow: seed-stage generator
   shared by sync and parallel, engine-only feasibility, v1 headlines).

**Scope (§7.3):** `lockPreTaxBeforeAge: 59` inside the LP (`wTr_t = 0` in pre-59 decision years; a model option, Max End
LP text must stay byte-identical without it) and the solve; age search confirmed in the engine (`age − 1` infeasible);
stop reason by one unlocked solve at the failing age (`early-trad`, `ran-out`, `floor`); current-age floor; G3 (age ≤ v1;
at equal age metric ≥ v1 − $1; no pre-59 pre-tax draw in any row). Put the design (age search shape, what each probe
costs, runtime budget vs v1 Earliest Retire) to me before building if it differs from §7.3.

**Lessons from P4.1 that carry over:** a fixed policy failing at a level is not a bound (only an improved probe's
failure is); linearize where the reference is feasible; one width-1 trust-region solve per LP pass was enough when
engine probes refine afterwards; measure a paired v1/v2 sample before committing to a runtime shape.

**Rules that matter most (unchanged)**: `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`,
`__scorecard__/verifier/` never change; no plan-named logic; output = f(plan, goal, options). Any `model.ts` change:
re-check Max End LP text identity on the full set (scratch hash of every plan's free + fixed model at the crude
reference before/after, deleted after). `pnpm test:fast` after every change; before each commit
`pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; `optimizer2.test.ts`,
`optimizer2.goals.test.ts`, `improvePool.test.ts` and `fidelity.v1.test.ts` (opt) when optimizer2 changes. Scratch
studies that import `highs` break `importBoundary.test.ts`: keep them out of `src/` or delete them before committing.
One heavy run at a time when its timings matter. Fast-tier tests can time out under desktop load (seen 2026-11-23 in
crude/moves tests): re-run before treating it as a failure.
