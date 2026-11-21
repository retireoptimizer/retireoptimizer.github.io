# Optimizer v2 — Phase 4 session 2 prompt (P4.1 Max Spending, step 2 onward)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 is complete; D12 = one
cut-over. **P4.1 (Max Spending on the core) is 🟨: design approved, step 1 (LP max-s mode) committed.** Continue with
step 2.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7.3 (Max Spending row, amended 2026-11-21) and §8.1 (G2, amended),
   `redesign-session-prompt.md` (standing rules: tracker updates as tasks start and close, commits per task, no PRs,
   never push) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: D3 amendment `7881a49`, D12 + Phase 3
   closed `948cfb2`, P4.1 step 1 + tracker + this prompt in the commit after it. Session-log rows to 2026-11-21 (2). Fix
   the tracker first if not, and say what was wrong.
3. Read v1's Max Spending path in `src/engine/optimizer.ts` (lines ~1502–1675: amortization seed, bracket, bisection,
   guard probes, fallbacks and headlines; `amortizationSeed` ~839, `scaleExpenses` ~921; read only, frozen),
   `src/engine/optimizer2/core/solve.ts`, `src/engine/optimizer2/propose/lp/passes.ts` and the `spend` option in
   `propose/lp/model.ts` (search `sp`, `SPEND_REF`, `modelObjective`).

**Approved design (your calls 2026-11-21, recorded in §0.7)**

- **Probes are cheap**, not full solves (a full solve per probe would be 4–6× v1; the D3 budget is ≈ 1.9 v2 Max End
  solves, since v1 Max Spending ≈ 1.45× v1 Max End).
- Pipeline (`src/engine/optimizer2/goals/maxSpend.ts`):
  1. Opening level s₀ = the amortization estimate (a v2 copy of v1's formula, legacy-aware; f(plan) only, **no
     `customPolicy` seed**, principle 7).
  2. Seed stage only at s₀ (`solve` / `solveParallel` without `highs`).
  3. LP max-s from the best seed: linearization passes where each pass realizes at its own s (plan scaled to s·base) and
     re-extracts the constants.
  4. Engine bracket: regula falsi (Illinois-safeguarded, bisection fallback) on g(s) = end − legacy while funded,
     −`lifetimeShortfallReal` − legacy when it runs out. Each probe scores every known policy at s (1 projection each)
     and improves the best (~5–10K projections). Stop at max($500, 0.25% of lo), v1's `SWL_TOL_ABS/REL`.
  5. Full-budget improve (20K) at the boundary, then v1's two guard probes (hi if known, else lo + tol), cheap.
     Feasible = a real projection meets the goal, so the returned spend is always achievable.
  6. Fallbacks as v1: nothing feasible → 50% of the amortization level with v1's headlines (legacy unreachable / plan
     depletes).
- **G2:** v2 spend ≥ v1 spend − max($500, 0.25% of v1); legacy met; not run out.

**Step 1 done (this commit):** `model.ts` `spend?: { mLb, mUb, legacy }`: column `spS` = m·`SPEND_REF` ($100K, so the
$K scaling keeps it near 100), cash row carries −spend·m, legacy row (end value ≥ legacy − scoreOffset), objective =
lifetime real spend; draw-or-sweep and tax-from-brokerage bounds/big-Ms valid over [mLb, mUb]. `modelObjective` (m in
spend mode); `proposeSolve` ranks passes by it and adds S = 100 (model units) to the reference start. **Max End LP text
byte-identical on 89/89 full-set plans** (free and fixed, scratch hash, deleted). No spend-mode test exists yet.

**Next steps (one commit each, tests with each):**

1. `optimizer2/goals/spend.ts`: `scaleExpenses` (identical to v1: every stream × s, so the app's apply matches),
   the zero-expense proxy stream (`__amort_proxy__`, as v1), `amortizationEstimate` (v1's formula). Fast tests: linear
   `netSpend` under scaling; proxy plan. Check the estimate against v1 in the opt tier: v1's first `onProgress`
   message is `Testing $X/yr (amortization seed)…` — throw from `onProgress` to stop v1 right there (cheap).
2. Spend-mode model tests (fast, `pieces`/`fidelity` style): with `fixDecisions` at the reference and m fixed at 1 the
   score matches the Max End fidelity; free spend mode on a hand plan returns m with the legacy row tight.
3. `propose/lp/spendPasses.ts` (≤ 3 passes, m range e.g. [0.5, 2] around each reference; mode-owned sizing as in
   `passes.ts` `modelAt`).
4. `goals/maxSpend.ts` (sync + parallel: share the post-seed logic; seed stage via `solve`/`solveParallel`), result
   via `resultFromPolicy(scaleTo(spend), …)` with `recommendedAnnualSpend`, `solvedSpendingMultiplier` (NaN for
   zero-expense plans), legacy fields, v1's headline strings. Route `__scorecard__/v2.ts` for the goal.
5. `optimizer2.goals.test.ts` (opt tier, add to `OPT_FILES`, `optimizeCached` for v1 where needed; v1 core spends are
   in `scorecard/v1-core.json`): D, O-owned, P — G2 bar, `s + tol` infeasible under the verifier's `SPEND_TOL` check,
   legacy target, zero-expense plan, unreachable legacy, determinism. Record seconds vs v1 (D3 paired ratio) in the
   tracker. Then close P4.1 with evidence.

Ask me only if a §0.3 decision blocks it or a result contradicts the plan (stop and report with numbers).

**Rules that matter most (unchanged)**: `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`,
`__scorecard__/verifier/` never change; no plan-named logic; output = f(plan, goal, options); the verifier's $250/$500
shifts stay verifier-only (§4.4). Any `model.ts` change: re-check Max End LP text identity on the full set (hash every
plan's free + fixed model at the crude reference before/after with a scratch study, as on 2026-11-21). `pnpm test:fast`
after every change; before each commit `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`;
`optimizer2.test.ts`, `improvePool.test.ts` and `fidelity.v1.test.ts` (opt) when optimizer2 changes. Scratch studies
that import `highs` break `importBoundary.test.ts`: keep them out of `src/` or delete them before committing. Scratch
study files under `src/engine/__study__/` only run with `HEAVY=1`. One heavy run at a time when its timings matter.
