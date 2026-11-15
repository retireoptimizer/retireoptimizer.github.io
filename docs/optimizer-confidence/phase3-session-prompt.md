# Optimizer v2 — Phase 3 session prompt

Paste this to start the Phase 3 session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). **Phase 2 (LP core) is complete**
(P2.1–P2.6 ✅, exit 2026-11-14). We start **Phase 3 — Max End: propose → refine (§7.1)**: P3.1–P3.4, then class widening
(P3.5) only after the checkpoint.

**Start of session**
1. Read `redesign-plan.md` §0, §1, §2, §7 and §12, then `lp-prototype-spec.md` §5.3, §6, §7 and Appendix A. Read
   `CLAUDE.md` for test tiers and `redesign-session-prompt.md` for the standing rules (tracker updates as tasks start and
   close, commits per task, no PRs, never push). They all apply.
2. Run `git status` and `git log --oneline -15`; confirm the tracker matches reality: P2.3s `547c253` (D10),
   P2.4 `b6c19bb` + `0209dda` (D10 amended to widths 1 → 2 → 2), P2.5 `310330c`, P2.6 = the commit that added
   `phase2-exit.md` and this prompt. If not, fix the tracker first and say what was wrong.
3. Read `phase2-exit.md` (summary lines) and `phase2-propose.md`. Tell me which tasks you will do this session and what
   evidence closes each, then start P3.1. Don't ask me to confirm unless a §0.3 decision blocks it.

**What Phase 2 left you** (`src/engine/optimizer2/propose/lp/`)
- `search.ts`: **`proposeSolve(highs, c, opts)` is the only solve entry point** (D10: trust region over the binary
  families, widths 1 → 2 → 2, warm start, ≤ 3 passes × 5 s, MIP gap 1e-4). `opts.start` = centre of pass 1 by column name
  (another solve's `values`); default = the reference evaluated in fixed-decision mode (`referenceStart`). Returns the best
  pass's `lp` + `values` (read with `lp.value(values, name)`), `score` (model score = engine units), `startScore`,
  per-pass stats, `frozenKinds`. Status `'none'` / `'infeasible'` = the model thinks the plan runs out (exit study: 18/18
  match the engine's `ranOut`, 0 mismatches) → seeds only for that run.
- `constants.ts`: `extractConstants(plan, proj)` from a reference projection. Linearization constants (`gf`, `rmdK`) and
  the **frozen-constant residuals `resid`** (D8: HSA, TIPS, QCD/charity, lump sums, inherited accounts → balances,
  availability, cash, ord, PI, gains, NII, state) are fixed per pass and **exact only at the reference policy**. Every
  linearization pass must re-extract constants from the newly realized projection, which refreshes the residuals too.
  `checks.cash` / `checks.ss` are engine cross-checks (0 on the whole full set); `scoreOffset` carries HSA/TIPS end value.
- `model.ts`: `buildModel(c, { fixDecisions? })`, `modelScore`, variable names `V.*` (decisions `wT_t`, `wTr_t`, `wR_t`,
  `cv_t`; balances `T_t`, `B_t`, `Tr_t`, `R_t`). Exact: balances/timing, RMD, dividends/basis, brackets + deduction, taxable
  SS, LTCG bands, IRMAA (2-yr lookback), NIIT, senior bonus, state (flat + NY). ACA still frozen (`frozenKinds`).
  Binary families `ssz` / `ltz` / `irz` / `niz` / `sbz` (`<family><j>_<t>`, monotone indicators); a new family must follow
  that convention to join the trust region (`trustRegion.ts`).
- `coverage.ts`: `frozenFeatures(plan, { rows, policy })`, `coverage(plan, c, frozenKinds, …)` → exact pieces, frozen
  features (incl. `aca`, `tradCap`), max |residual| per channel. **Record coverage per run** (P3.4 reports by coverage).
- `fidelity.ts` (spec §8, decisions fixed), `solve.ts` (HiGHS wrapper; nothing outside `optimizer2/` and `worker.ts` may
  import `highs`: ESLint rule, `importBoundary.test.ts`, `pnpm check:bundle` after `pnpm build`).
- Fixtures: `src/engine/__golden/lpFidelityCases.ts` (`handPlan`, `yearlyPolicy`, `LP_REFERENCE_POLICIES`,
  `LP_GOLDEN_POLICIES`); scenario corpus `src/engine/__scorecard__/scenarios.ts` (`fullScenarios()`, 89 plans).
- Phase 1 code to lift (P3.2): `src/engine/audit/optimalityAudit.ts` (moves, marginal rates; the audit keeps its copy),
  `src/engine/__scorecard__/crude/` (`solve.ts`, `plusSeeds.ts`: crude+ seeds, warm starts, lock checks); scorecard
  engines in `src/engine/__scorecard__/engines.ts` (`v1`, `crude`, `crudeplus`; add `v2` there, P3.3).

**Phase 3 tasks (§7.1)**
- **P3.1 Realize + linearization passes** (`propose/lp/realize.ts`, `passes.ts`): LP draws/conversions → per-year
  `BlendPolicy` by the spec §6 fixed-point loop (`pct*` from target dollars, `convAmt` = round(cv / IF), de-minimis $100
  pre-tax rule, ≤ 6 iterations, stop at |Δdraw| < $5). Passes per spec §5.3: realize → `runProjection` → re-extract
  constants → `proposeSolve` warm-started from the previous pass's `values` → stop when the engine score moves < $10 or
  after 4 passes. Report per run: passes, per-pass engine scores, realize residual (max |Δdraw|), model-vs-engine score
  gap. Pass-0 reference = crude (75/25, no conversions) until P3.2 gives the best seed (§12). Fast tests on hand plans;
  a heavy `__study__` over the full set for the residual table.
- **P3.2** `propose/seeds.ts`, `moves/` + `rates.ts`, `core/solve.ts`: crude+ seeds and the LP proposal as competing
  candidates → improve with the lifted moves (strict accept > $1, deterministic order, evaluation budget, progress ticks).
  `optimizer2.test.ts` goes in `OPT_FILES` and uses `optimizeCached`.
- **P3.3** scorecard engine `v2` (Max End only), stability and verifier off unless a step needs them.
- **P3.4 Checkpoint (D9):** full set Max End ≥ v1 + verifier − $100 on ≥ 95% of runs, reported by coverage (exact vs each
  frozen feature). Pass → P3.5 class widening (§7.2, ACA first). **Fail → stop and report with the numbers.**

**Lessons to keep**
- Fixed-decision mode fixes each year's drift to the engine's deficit; never replace it with a penalized slack (the model
  overpaid a convex tax row early to avoid it). Any new `≥` row is a disposal channel if something rewards burning money;
  frozen-residual slacks only ever add income, so they stay unused unless forced.
- A free fill that costs nothing still needs a tie-break if it feeds MAGI (`SS_TIE_EPS`).
- Money is scaled to $1,000 in the emitted LP; keep big-M per row and as tight as validity allows (NIIT big-Ms come from
  MAGI − thr − NII = non-investment income − thr). At $-scale HiGHS declared a feasible MIP infeasible.
- A 5 s limited MIP that does not beat its warm start returns the start unchanged; a cheap narrow pass first fixed that
  (D10 amendment). If P3.1's warm-started passes stall the same way, report it before changing D10.
- Copy the engine quirks (spec Appendix A, plus provisional income including `wdTax × gainFraction`, projection.ts:974);
  don't fix them. If realize cannot reproduce the LP's dollar draws, **write the residual down; do not change the engine**
  (spec §6 recommends an explicit-dollar policy mode only with my approval).

**Check in with me** (a) after P3.1 with the realize-residual and pass table if any run's residual exceeds $100 or passes
don't converge; (b) if runtime per run looks set to exceed D3 (median ≤ v1, p95 ≤ v1, max 1.2× v1; v1 Node full set:
median 24.2 s, p95 256.3 s); (c) at P3.4 with the checkpoint result, pass or fail.

**Rules that matter most**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` must not change. No plan-named
  logic (§1.6). v2 output = f(plan, goal, options): no seeding from previous results.
- Tests that only build/solve the model are fast tier; anything calling `optimizeStrategy` goes in the opt tier with
  `optimizeCached`; full-set sweeps are heavy tier (`__study__`, `HEAVY=1 nice -n 19`). Scorecard runs always `--workers 2`.
- `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check its exit code, don't pipe it
  through `tail`), `pnpm lint`, and `pnpm test:fast`; `pnpm test:opt` (or the relevant opt file) when optimizer-area files
  change.
- Update the §0 tracker as tasks start and close, and commit it with the task. End of session: §0.1, session-log row, short
  summary (tasks closed, checkpoint/residual numbers, runtimes, open questions, next task), and a prompt for the next
  session if the phase isn't finished.
