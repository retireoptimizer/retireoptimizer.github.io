# Optimizer v2 — Phase 2 (continued) session prompt

Paste this to start the next Phase 2 session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). We are mid **Phase 2 — LP core (§6)**:
P2.1–P2.3 are ✅, a solve-time spike (P2.3s) was inserted before P2.4, and P2.4–P2.6 remain.

**Start of session**
1. Read `redesign-plan.md` §0, §1, §2, §6 and §12, then `lp-prototype-spec.md` §5, §8 and Appendix A. Read `CLAUDE.md`
   for test tiers and `redesign-session-prompt.md` for the standing rules (tracker updates, commits, no PRs, never push).
   They all apply.
2. Run `git status` and `git log --oneline -10`; confirm the tracker matches reality (P2.1 `0386b9d`, P2.2 `a17cad1`,
   P2.3 `ff7ab92` + `5102c68`, P2.3s code `544a630`, spike report committed after `8f27895`). If not, fix the tracker first and say what was wrong.
3. If `docs/optimizer-confidence/phase2-solve-spike.md` is committed, read it and show me the summary lines and your
   recommendation. If it is missing, re-run the spike first (`HEAVY=1 nice -n 19 pnpm vitest run
   src/engine/__study__/lpSolveSpike.study.test.ts`, ~25 min, single process), commit the report, then show me.
   **Wait for my decision on the solve approach before starting P2.4.**

**Where the code is** (`src/engine/optimizer2/propose/lp/`)
- `solve.ts`: HiGHS wrapper. Injectable loader (`setHighsLoader` / `loadHighs`), deterministic options, time limit,
  MIP gap, warm `start`, dual `bound`, and an LP polish after every MIP (integers fixed, simplex re-solve). Re-exports the
  `Highs` type: nothing outside `optimizer2/` and `worker.ts` may import `highs` (ESLint rule, `importBoundary.test.ts`,
  `pnpm check:bundle` after `pnpm build`).
- `highsBrowser.ts` (worker: glue fetched → blob ESM import, wasm via `locateFile`; page base from
  `workerClient.configureAssets`) and `highsNode.ts` (tests). Worker diagnostic: `lpSmoke()`.
- `lpText.ts`: LP builder → CPLEX LP text. **Money is scaled to $1,000 in the emitted model** (exact: row constants,
  bounds and binary coefficients ÷ scale). Always read columns with `lp.value(values, name)`, never `values.get`.
  A fixed binary is emitted as a fixed column.
- `constants.ts`: per-year constants from a reference projection; `gf` and `rmdK` are linearization constants fixed per
  pass; `frozen` holds reference-row values for unmodeled pieces; `ref.deficit` is the year's unfunded cash.
  `unsupportedFeatures` refuses HSA, TIPS, lump sums, charitable (P2.5 turns these into frozen-constant mode).
- `model.ts`: exact balances/timing, RMD, dividends/basis, brackets + deduction, taxable SS (§86 incremental MILP),
  LTCG bands, IRMAA tiers (2-year lookback), state tax (flat + NY brackets), cash balance. Still frozen: **NIIT, senior
  bonus, ACA** (`frozenKinds`). Big-M values come from `yearBounds` (valid for every policy).
- `fidelity.ts`: spec §8 check with decisions fixed; solves at zero gap.
- `trustRegion.ts`: monotone binary families `ssz` / `ltz` / `irz` (`<family><j>_<t>`); `applyTrustRegion`, `edgeHits`.
  A new binary family for P2.4 must follow the same naming and monotone-indicator convention to join the region.

**Lessons from P2.3 (keep them)**
- Fixed-decision mode fixes each year's drift to the engine's deficit. With a penalized slack instead, the model overpaid
  a convex tax row early to avoid the slack later. Any new `≥` row is a disposal channel if something rewards burning money.
- A free fill that costs nothing (e.g. taxable SS inside the deduction) needs a tie-break to be unique, because it still
  feeds MAGI; see `SS_TIE_EPS`.
- At $-scale, HiGHS declared a feasible MIP infeasible; scaling fixed it. Keep big-M per row and as tight as validity allows.
- Spec text says provisional income excludes LTCG from taxable draws; the engine includes `wdTax × gainFraction`
  (projection.ts:974). The model copies the engine.

**Tests**
- Fast: `solve.test.ts`, `lpText.test.ts`, `fidelity.test.ts` (20 zeroReturnSingle cases + 38 golden cases),
  `pieces.test.ts` (hand plans, one per piece), `trustRegion.test.ts`, `importBoundary.test.ts`. Fixtures in
  `src/engine/__golden/lpFidelityCases.ts` (`handPlan`, `yearlyPolicy`, reference policies).
- Opt tier: `fidelity.v1.test.ts` (v1 output on B/F/H/K/O max-end + D max-spend; in `OPT_FILES`).
- Heavy: `__study__/lpFidelity.study.test.ts` → `phase2-fidelity.md`; `__study__/lpSolveSpike.study.test.ts` →
  `phase2-solve-spike.md`.

**Remaining Phase 2 tasks (§6)**
- **P2.3s**: close with your decision (warm start / trust region / plain time limit), recorded in §0.3 as a decision and
  in the P2.3s row. Wire the chosen approach into one entry point (e.g. `proposeSolve` in `solve.ts` or a new
  `search.ts`) so P2.4–P2.6 and Phase 3 use it.
- **P2.4** NIIT and senior bonus, one binary per year each, only in years the reference projection can reach them
  (NIIT: MAGI over the threshold; senior bonus: calendar 2025–2028 with someone 65+, phase-out on MAGI). Unit test on
  hand plans (`handPlan` with dividends for NIIT; age 65+ in 2026–2028 for the bonus), fidelity on NIIT / senior-bonus
  plans, and the Appendix A.2 death-year quirk for the bonus count.
- **P2.5** Frozen-constant mode (D8) + `coverage.ts`: every unmodeled feature (HSA, TIPS, QCD/charity, lump sums,
  inherited IRAs, ACA, `tradCap`) enters as per-year constants from the reference projection instead of being refused;
  record per run which features were exact and which frozen.
- **P2.6** Exit: spec §8 fidelity on every class fixture (incl. NIIT / senior-bonus plans), fidelity on the reference
  policy for every full-set plan in frozen-constant mode (heavy tier, `__study__`), HiGHS solve time per run (Node).
  Results table in the session log.

**Stop and check in with me** (a) after showing the spike results, before P2.4; (b) if P2.4's binaries push solve time
past what the chosen approach handles; (c) if any fidelity target looks unreachable, with the evidence.

**Rules that matter most**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` must not change. Copy the engine
  quirks in spec Appendix A exactly; don't fix them. No plan-named logic (§1.6).
- Fidelity tests that only build and solve the model are fast tier; anything calling `optimizeStrategy` goes in the opt
  tier with `optimizeCached`; full-set sweeps are heavy tier. Scorecard runs always `--workers 2`.
- `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check its exit code, don't pipe it
  through `tail`), `pnpm lint`, and `pnpm test:fast`.
- Update the §0 tracker as tasks start and close, and commit it with the task. End of session: §0.1, session-log row,
  short summary (tasks closed, fidelity numbers, solve times, open questions, next task).
