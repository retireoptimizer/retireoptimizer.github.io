# Optimizer v2 — Phase 3 session 2 prompt (P3.2 →)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Phase 3 (Max End: propose → refine,
§7.1) is under way: **P3.1 ✅ (2026-11-15)**. This session: P3.2 → P3.3 → P3.4 checkpoint; class widening (P3.5) only
after the checkpoint.

Start of session
1. Read `redesign-plan.md` §0, §1, §2, §7 and §12, then `lp-prototype-spec.md` §7 and Appendix A. Read `CLAUDE.md` for
   test tiers and `redesign-session-prompt.md` for the standing rules (tracker updates as tasks start and close, commits
   per task, no PRs, never push). They all apply.
2. Run `git status` and `git log --oneline -15`; confirm the tracker matches reality: P3.1 `b33fb91` + its close commit
   (see the P3.1 row), D3 amended 2026-11-15 (§0.3, §3, §0.7). If not, fix the tracker first and say what was wrong.
3. Read `phase3-passes.md` (summary + the residual > $100 rows). Tell me which tasks you will do this session and what
   evidence closes each, then start P3.2. Don't ask me to confirm unless a §0.3 decision blocks it.

What P3.1 left you (`src/engine/optimizer2/propose/lp/`)
- `passes.ts`: `linearizationPasses(highs, plan, reference, opts)` → `{ reference, passes, best, stop, coverage, seconds }`.
  `plan` must already be `optimizerInput(plan)`. Pass 0 = `reference` (today `crudeReference(plan)`: 75/25 from the first
  year either person is retired, no conversions; mode-owned: `convAmt` undefined). Per pass: `proposeSolve` (warm start =
  previous pass's values; re-centres on the reference if that is infeasible) → `realize` → engine → re-extract constants.
  Stops: engine score moves < $10, a pass does not beat the best by $10 (`noGain`), 4 passes, or no feasible proposal
  (`noProposal`: the plan runs out → seeds only). `best` is the best engine-scored candidate incl. the reference.
- `realize.ts`: `drawTargets(c, lp, values)`, `realize(plan, c, targets, { owns })` (spec §6 loop; one window per
  decision year, last open to 120; `convAmt = floor(cv / IF)`; de-minimis $100 pre-tax). Windows start at the first year
  **either** person is retired — not Person A's retirement age as the audit's `expandPerYear` assumes. The lifted moves
  must use the decision-year range or they silently drop the LP's early windows (plans where B retires first).
- Model additions (free mode only; fixed-mode fidelity unchanged): `suz` draw-or-sweep binary; `taz`/`tbz`
  tax-from-brokerage pull (`payTaxFromBrokerage`, 46/89 plans, schema default true); IRMAA tier margin $250
  (`IRMAA_FREE_MARGIN`); `ModelOptions.fixConversions` for mode-owned plans (passed via `ProposeOptions.model`); RMD rate
  fallback in `constants.ts` where the reference emptied pre-tax. New binary families follow `<family><j>_<t>` and are
  listed in `trustRegion.ts`.
- Study: src/engine/__study__/lpPasses.study.test.ts (sharded: `SHARD=0/2`, `SHARD=1/2`, then `MERGE=1`; writes
  `phase3-passes.md`). Full set, Max End: LP adopted 59/89; realize residual median $8, max $39.7K; passes alone
  ≥ v1 − $100 on 50/69 non-run-out runs; 16.0 s median / 40.8 s max per run; 0 breaches of amended D3.
- Known residuals (> $100 on 20/59), accepted at the P3.1 check-in: (1) mode-owned bracket-fill conversions are a frozen
  constant per pass and drift $3K–$124K once draws move (the engine sizes them from its own draw estimate, P:713-790) —
  candidate for P3.5; (2) frozen features (HSA, TIPS, QCD, ACA, inherited) — D8, P3.5; (3) late-year $0.5–7K on 8 runs
  (trust-region binaries pinned at the centre, linearization drift), engine mostly ≥ model.

Phase 3 tasks (§7.1)
- P3.2 `propose/seeds.ts`, `moves/` + `rates.ts`, `core/solve.ts`. Lift the audit's moves and marginal-rate measurement
  from src/engine/audit/optimalityAudit.ts (the audit keeps its copy; the verifier its frozen one) and the Phase 1 crude+
  solve from src/engine/__scorecard__/crude/ (`solve.ts`, `plusSeeds.ts`: seeds, warm starts, lock checks). Candidates:
  crude+ seeds and the LP proposal. Per §12 the LP's pass-0 reference is the best seed after improvement (not crude), so
  output = f(plan, goal). Improve with the lifted moves: strict accept > $1, deterministic order, evaluation budget,
  progress ticks. `optimizer2.test.ts` goes in `OPT_FILES` and uses `optimizeCached` (if it calls `optimizeStrategy`);
  tests that only call `core/solve` on cheap plans with a small budget may stay fast tier — check timings.
- P3.3 scorecard engine `v2` (Max End only) in src/engine/__scorecard__/engines.ts; stability and verifier off unless a
  step needs them. Core run sane.
- P3.4 Checkpoint (D9): full set Max End ≥ v1 + verifier − $100 on ≥ 95% of runs, reported by coverage (exact vs each
  frozen feature, and owned vs mode-owned conversions). Pass → P3.5 class widening (§7.2, by loss count; mode-owned
  conversions join the list if they lose). Fail → stop and report with the numbers.

Runtime (D3, amended 2026-11-15): median ≤ v1, p95 ≤ v1, per case ≤ max(1.2× v1, 60 s). v1 Max End full set (Node):
median 19.5 s, p95 159.6 s, max 1,937.8 s (`scorecard/v1-full.json`, `seconds`). Passes alone already cost median 16.0 s,
so budget the seeds + moves: e.g. improve only the best few candidates, cap the move budget, skip the LP when a plan runs
out under every seed. Check in with me if the full set looks set to exceed D3.

Lessons to keep
- Fidelity with decisions fixed cannot see free-mode realizability: every engine rule that decides *which bucket* pays
  (gap sizing, the tax-from-brokerage pull, the de-minimis clamp, spills) must also hold in free mode, or the LP proposes
  what no policy can realize. If a residual appears, diff model vs engine per year at the adopted pass before changing
  anything.
- Cliffs (IRMAA; ACA when modeled) need a free-mode margin: the LP fills to the edge and realization noise crosses it.
- Linearization constants taken from a reference must not be 0 just because the reference emptied a bucket (RMD rate).
- Fixed-decision mode fixes each year's drift to the engine's deficit; never replace it with a penalized slack. Any new
  `≥` row is a disposal channel if something rewards burning money. A free fill that costs nothing still needs a
  tie-break if it feeds MAGI or the sweep (`SS_TIE_EPS`, `SUR_TIE_EPS`).
- Money is scaled to $1,000 in the emitted LP; keep big-M per row and as tight as validity allows.
- Copy the engine quirks (spec Appendix A, plus provisional income including `wdTax × gainFraction`, projection.ts:974);
  don't fix them. Never change the engine to make realize easier (spec §6 explicit-dollar mode only with my approval).

Check in with me (a) if P3.2's candidates + moves leave Max End below crude+ on any plan (it must never be worse:
seeds always run); (b) if runtime per run looks set to exceed amended D3; (c) at P3.4 with the checkpoint result, pass or
fail.

Rules that matter most
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` must not change. No plan-named
  logic (§1.6). v2 output = f(plan, goal, options): no seeding from previous results.
- Tests that only build/solve the model are fast tier; anything calling `optimizeStrategy` goes in the opt tier with
  `optimizeCached`; full-set sweeps are heavy tier (`__study__`, `HEAVY=1 nice -n 19`). Scorecard runs always
  `--workers 2`.
- `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check its exit code, don't pipe it
  through `tail`), `pnpm lint`, and `pnpm test:fast`; `pnpm test:opt` (or the relevant opt file) when optimizer-area files
  change.
- Update the §0 tracker as tasks start and close, and commit it with the task. End of session: §0.1, session-log row,
  short summary (tasks closed, checkpoint numbers, runtimes, open questions, next task), and a prompt for the next
  session if the phase isn't finished.
