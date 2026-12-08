# LP/MILP optimizer prototype — specification

Status: approved to prototype. Test-only code; nothing ships to the app.
Prerequisites: [analysis.md](analysis.md) (why) and the Phase 1 audit (`src/engine/audit/`).
Branch: `lp-prototype`, cut from `optimality-audit`. Local only, never pushed.

## 1. Goal and decision gate

**Question:** can a mixed-integer linear program (MILP) over a linearized copy of the engine, followed by the Phase 1 audit moves run in the real engine, beat today's optimizer reliably, quickly, and with a measurable optimality bound?

| Outcome | Next step |
|---|---|
| **Pass** (all of G1–G4 in §9, on every fixture in the class) | Write an integration plan to replace `multiStartInner` and the outer-goal searches with propose → refine → verify → present |
| **Fail** | Keep the MILP as a test-only oracle and continue with analysis phases 2a–2c plus the search redesign. The results doc records which gate failed and why |

**Out of scope:**
- App UI, the worker, store or schema changes, and any change to `projection.ts` or `optimizer.ts` behavior.
- Monte Carlo-aware optimization.
- Changing the objective. Analysis §6.1–6.2 stay open. The prototype optimizes today's objective exactly, so comparisons are like for like.

## 2. Architecture

```
Plan ──► eligibility check ──► reference projection (engine, current optimizer policy or a seed)
                                     │  fixes the year-by-year constants the model needs (§5.3)
                                     ▼
                              build MILP (model.ts) ──► HiGHS solve (solve.ts) ──► LP decisions per year
                                     ▲                                                  │
                                     │                            realize as a BlendPolicy (realize.ts, §6)
                                     │                                                  ▼
                                     └──── update linearization constants ◄── engine projection (truth)
                                           (repeat ≤ 4 passes, §5.3)                    │
                                                                                        ▼
                                                                   auditPolicy refine (Phase 1) ──► final policy
```

The engine (`runProjection`) is the only judge. Every reported score is an engine score. The MILP only proposes plans, plus a model-side bound (§9 G3).

## 3. Code layout

| File | Purpose |
|---|---|
| `src/engine/lp/eligibility.ts` | `lpEligible(plan, refProj): { ok: boolean; reasons: string[] }` (§4) |
| `src/engine/lp/model.ts` | `buildModel(plan, constants, opts) → Model`. A typed model builder (variables, bounds, constraints, objective) that emits the CPLEX LP text format HiGHS reads |
| `src/engine/lp/solve.ts` | Wraps the `highs` npm package (lazy init, deterministic options, time limit). Returns solution, status, objective, MIP gap |
| `src/engine/lp/realize.ts` | LP decisions → `BlendPolicy` through an engine fixed-point loop (§6) |
| `src/engine/lp/fidelity.ts` | Fixes the LP decisions to an engine projection's realized decisions and compares per-year quantities (§8) |
| `src/engine/lp/lpOptimize.ts` | Orchestrates propose → realize → re-linearize → refine. Supports max-end-balance, max-sustainable-spending and min-retirement-age (§7) |

**Tests:**
- `src/engine/lp/*.test.ts`: fast tier, no optimizer calls. Model unit tests on tiny hand plans, plus fidelity on reference policies built without the optimizer.
- `src/engine/__study__/lpPrototype.study.test.ts`: heavy tier. Runs the gate. Writes `docs/optimizer-confidence/lp-prototype-results.md`.
- Any test that calls `optimizeStrategy` goes into an opt-tier file listed in `OPT_FILES` and uses `optimizeCached`.

**Dependency:** `highs` (npm; MIT; ~4 MB WebAssembly build of HiGHS), added as a **devDependency only**. App code must not import `src/engine/lp/`; add an ESLint `no-restricted-imports` rule or a test that greps for imports.

## 4. Plan class (v1) and eligibility

**Included:**
- Single or joint filer, including the year one spouse dies (the filing-status switch and spousal rollover are known in advance).
- Social Security from PIA or from SS-type income streams.
- Pension, annuity and other income streams.
- RMDs.
- State tax: NONE/TX/FL/WA, CUSTOM flat, IL, CA, NY (NY brackets are convex).
- Taxable account with dividends, qualified share, distribution share and tax-exempt yield.
- LTCG stacking.
- IRMAA: always active in the engine, so it's in v1.
- `payTaxFromBrokerage` both on and off.

**Excluded in v1** (`lpEligible` returns these reasons):
- ACA enabled (`modelACA` with a benchmark premium > 0) → v2.
- HSA balances or contributions, TIPS ladder, QCD/charitable giving, inherited IRAs, lump-sum events.
- NIIT > 0 in the reference projection → v2, which needs a binary.
- Senior bonus > 0 in the reference projection: calendar years 2025–2028 with someone 65+. Its phase-out is non-convex → v2.
- Charity deduction > 0.
- `tradCap` set on any window.

**Class fixtures** (confirm each with `lpEligible`; drop or replace any that fail and say why in the results):
- `zeroReturnSingle(58)` with max-end-balance, and `zeroReturnSingle(65)` with min-retirement-age.
- Golden plans B, F, K and O (max-end-balance).
- D with max-sustainable-spending, only if eligible (D may have ACA off; verify).
- At least one more joint plan with a death mid-plan (H, L or M) if eligible.

## 5. Model

Index years t = 0..N−1 over the projection's rows (from the plan start, not from retirement). Decisions exist only in retirement years. Every constant is the engine's own nominal value for row t: inflation factor IF_t, SS_t, income stream amounts, spending, contributions, filing status, RMD divisors, brackets × IF_t. Returns g are the plan's deterministic rates. The model works in **nominal dollars**; the objective is deflated by IF_last.

### 5.1 Variables (per year t)

| Group | Variables | Notes |
|---|---|---|
| Decisions | `wT_t, wTr_t, wR_t ≥ 0` (draws from taxable, pre-tax, Roth); `cv_t ≥ 0` (conversion) | 0 before retirement. `cv_t = 0` if neither spouse is retired (matches P:759-768) |
| Balances | `T_t, B_t, Tr_t, R_t ≥ 0` (taxable, its basis, pre-tax, Roth), at the start of year | |
| Income | `ord_t, PI_t, tSS_t, ltcg_t` (ordinary income, provisional income, taxable SS, gains) | |
| Federal brackets | bracket fill `x_{k,t}` (k = 10%…37%); deduction absorbed `u_t`; LTCG bands `l0_t, l15_t, l20_t` | |
| Taxes | `fed_t, st_t, irmaa_t` | |
| Cash | `taxFromBrok_t` (if `payTaxFromBrokerage`), `surplus_t ≥ 0` | |

### 5.2 Constraints

Equation numbers refer to the engine semantics captured from `projection.ts` (P) and `tax.ts`.

**Growth and timing.** Growth applies to the beginning balance; withdrawals, RMD and conversion come out after growth; contributions are added at year end (P:1043-1054).
- `T_{t+1} = T_t(1+g_T) + cT_t − wT_t − distCash_t + surplus_t`
- `Tr_{t+1} = Tr_t(1+g_Tr) + cTr_t − rmd_t − wTr_t − cv_t`
- `R_{t+1} = R_t(1+g_R) + cR_t − wR_t + cv_t`
- Same-year availability: `wR_t ≤ R_t(1+g_R) + cR_t + cv_t`, and similarly for the other buckets.

**RMD.** `rmd_t = Σ_persons Tr^p_t / div(age^p_t)`, where Tr^p_t is each person's pre-tax balance. The model carries one aggregate pre-tax balance. The person-level split uses fixed shares `s^p_t` from the linearization pass, so `rmd_t = Tr_t · Σ_p s^p_t / div^p_t`; after a death, `s^survivor = 1`. Divisor is ∞ (RMD = 0) below the RMD start age.

**Dividends** come from the beginning taxable balance:
- `annualDiv_t = T_t · divYield`, `ordDiv_t = (1−q)·annualDiv_t`, `qDiv_t = q·annualDiv_t`
- `exemptInt_t = T_t · exemptYield`
- `distCash_t = (annualDiv_t + exemptInt_t)·distributePct`
- Dividends and exempt interest are taxed only once a spouse retires (P:830-838).

**Basis and gains (linearized, §5.3).**
- `ltcg_t = gf_t · wT_t + qDiv_t`, with gain fraction `gf_t` fixed per pass.
- `B_{t+1} = B_t + cT_t + (annualDiv_t − divDist_t) + (exemptInt_t − exemptDist_t) − (1−gf_t)·wT_t + surplus_t` (P:1059, P:1268-1272).
- Note P:1059 uses the dividend before the retirement gate.

**Ordinary income** (P:919):
`ord_t = tSS_t + otherTaxable_t + wTr_t + rmd_t + cv_t + ordDiv_t + pensionTaxable_t`

**Standard deduction, and the LTCG stacking quirk.**
- `ord_t = Σ_k x_{k,t} + u_t`, with `0 ≤ u_t ≤ stdDed_t` and `0 ≤ x_{k,t} ≤ width_k·IF_t`.
- Taxable ordinary income is `Σ_k x_{k,t}`.
- Tax rates rise with brackets, so the program fills `u` first and then the brackets in order. That makes it exact with no binaries.
- **Copy the engine:** deduction left over when `ord_t < stdDed_t` is lost. It does not offset LTCG (tax.ts:155-157). See Appendix A. `u_t` must not spill into the LTCG constraints.

**Federal LTCG stacking.** LTCG fills from the top of taxable ordinary income (`O_t = Σ_k x_{k,t}`), in bands with tops `top0·IF_t` and `top15·IF_t`.
- `l0_t + l15_t + l20_t = ltcg_t`
- `l0_t ≤ h0_t` and `l0_t + l15_t ≤ h15_t`, where `h0_t = max(0, top0·IF_t − O_t)` is the room left in the 0% band and `h15_t` is the same for the 15% band.
- `h` is concave in `O` (the `max`), so each band uses one binary `δ_{band,t}`:
  - `h0 ≤ top0·IF − O + M·δ0`
  - `h0 ≤ M·(1−δ0)`
  - `h0 ≥ 0`
- Pick M per year from known caps.
- Add the band constraints only in years where `ltcg_t` can be positive.

**Federal tax:** `fed_t = Σ_k rate_k·x_{k,t} + 0.15·l15_t + 0.20·l20_t`.

**Social Security taxability** (tax.ts:82-101). Provisional-income thresholds are not indexed.
- `PI_t = otherTaxable + exemptIncome + wTr + rmd + cv + annualDiv (full, including qualified) + 0.5·SS_t`. LTCG from taxable withdrawals is **not** included.
- `tSS_t = f_t(PI_t)`, piecewise linear with breakpoints at base, upper, and where the 0.5·SS cap and the 0.85·SS cap bind. Slopes 0 / 0.5 / 0.85 / 0 (and 0 / 0.5 / 0 when 0.5·SS caps tier 1).
- The final 0-slope cap makes `f` non-convex. Model it with the incremental (delta) MILP method: segment variables plus one binary per segment boundary. Precompute the breakpoints per year from SS_t.
- Years without SS: `tSS_t = 0`.

**State tax** (stateTax.ts:135-178), per the plan's state:
- CUSTOM: `st_t = rate · (ord + ltcg + streamSS·stf …)`. Follow the engine's input definitions exactly (P:946/1144-1149).
- IL: `st_t ≥ 0.0495·(nonExempt_t − exemptions_t)` and `st_t ≥ 0`. The `max(0,·)` is convex, so this is exact when minimized.
- CA: flat on everything except SS.
- NY: convex brackets, with a per-person retirement exclusion (`max(0, retDist − excl)`, convex).
- Optional, any state: tighten with equality via a binary if the objective could ever push `st_t` above its floor. It can't when maximizing end wealth.

**IRMAA** (irmaa.ts). A step function of `sMAGI_{t−2} = ord + ltcg + exemptIncome`, using the filing status from t−2. For t < 2 the engine uses the same year.
- Per year with someone 65+: binaries `η_{j,t}` select tier j.
- `Σ_j η_{j,t} = 1`
- `sMAGI_{t−2} ≤ top_j·IF_{t−2} + M(1−η_{j,t})` and `sMAGI_{t−2} ≥ top_{j−1}·IF_{t−2} − M(1−η_{j,t})`. Tier tops are strict in the engine (`MAGI < magiTop·IF`); use `top − 1`.
- `irmaa_t = Σ_j η_{j,t}·surcharge_j·12·IF_t·n65_t`, linear because the surcharges are constants.

**Cash balance** (P:899, 1172-1176). Taxes are paid the same year, which an LP solves directly with no gross-up loop.
`SS + otherGross + distCash + rmd + wT + wTr + wR − spend − fed − st − irmaa − surplus = 0`

- With `payTaxFromBrokerage`, the engine computes `taxFromBrok = min(max(0, taxBurden − incomeAvail), taxAvail)` and adds it to `wdTax`.
  - In the model, taxable draws are taxable draws regardless of purpose, so the cash equation already covers it.
  - The policy-mapping step (§6) handles the split between `gap` and `taxFromBrok`.

**Feasibility:** no shortfall in retirement years. Any infeasible solve is reported as "the model thinks the plan runs out"; compare with the engine's `ranOut`.

### 5.3 Linearization passes

Three engine features are bilinear: the gain fraction `gf_t = 1 − preBasis/taxAvail`, the A/B pre-tax shares `s^p_t`, and the dividend retirement gate (constant, so not truly bilinear). Fix them from the engine's reference rows, solve, realize (§6), run the engine, refresh the constants, and solve again.

- Stop when the engine score changes by < $10 between passes, or after 4 passes.
- Report the number of passes and the per-pass scores.
- Pass 0 reference: the current optimizer's shipped policy. Also run from a crude seed (constant 75% pre-tax / 25% Roth, no conversions) to show the result doesn't depend on the optimizer.

### 5.4 Objective

Maximize `[R_N + b + (T_N − b)(1 − ltcgRate) + Tr_N(1 − ordRate)] / IF_last`, where `b ≤ B_N` and `b ≤ T_N` (the `min` is concave, which is exact when maximizing).
- `ordRate` and `ltcgRate` come from `taxAdjustedRates(plan.assumptions)`.
- Match `endTaxAdjustedReal` (P:1406) to the dollar on the fidelity check (§8).
- **Tie-break** (secondary, tiny weight ε ≈ 1e-7 per $): minimize total variation of `cv_t` and `wTr_t`. Its contribution to the objective must be under $1, and the realized objective is always reported without it.

### 5.5 Goals

| Goal | Formulation |
|---|---|
| **max-end-balance** | §5.4 |
| **max-sustainable-spending** | Scalar `s ≥ 0` multiplies the plan's spending in every year (spending is linear in `s`). Maximize `s`, subject to end value ≥ `legacyTargetTaxAdjReal` (0 if unset). One MILP per pass, no bisection. Then fix `s` (rounded down to the engine bisection tolerance, `SWL_TOL_ABS/REL`) and re-solve with the §5.4 objective to choose the policy |
| **min-retirement-age** | For age = start, start−1, …: rebuild the constants with `shiftRetirementAge` and solve for feasibility, with `wTr_t = 0` for ages < 59 (the Earliest Retire rule, applied inside the model instead of afterwards). The earliest feasible age wins; then maximize §5.4 at that age. Compare with the engine's `min-retirement-age` result: both the age and the metric at that age |

## 6. Realizing the solution as a BlendPolicy

The engine applies window percentages to the year's **gap**: spending + all taxes − SS − other income − RMD − `taxFromBrok`. Short buckets refill taxable → pre-tax → Roth (withdrawal.ts:87-139). So target dollar amounts can't be written as percentages directly.

Fixed-point loop per pass:
1. **Start:** `pctX_t = w*X_t / Σ_X w*X_t` (w* = the LP's draw amounts), and `convAmt_t = round(cv*_t / IF_t)`.
2. **Run** the engine and read each row's `wdTax, wdTrd, wdRth, taxFromBrokerage`.
3. **Correct** each year's percentages so the engine's draws approach w*:
   - `pctTaxable ∝ max(0, w*T_t − taxFromBrok_t)`, `pctTraditional ∝ w*Tr_t`, `pctRoth ∝ w*R_t`, normalized.
   - If `w*Tr_t > 0` but under the de-minimis $100, set pre-tax to 0 (matches P:981-985).
4. **Repeat** until every year's |Δdraw| < $5, or 6 iterations. Report the residual mismatch.

If mismatches remain, **write it down. Do not change the engine.** If the gap between LP decisions and what can be realized decides the gate, the results doc should recommend an engine policy mode with explicit dollar draws as a follow-up.

## 7. Refine and verify

After the last pass:
1. `auditPolicy(plan, realizedPolicy)`, with `lockPreTaxBeforeAge: 59` for min-retirement-age. The result is the prototype's answer.
2. Record:
   - The engine score before and after the audit (how much the refiner had to fix tells us how accurate the model is).
   - The MILP objective and HiGHS MIP gap.
   - The model-side bound gap: `MILP objective − final engine score`.
   - Runtime (solve, realize, refine) and solve statistics (variables, binaries, nodes).

## 8. Fidelity test

For a given engine policy P on an eligible plan:
1. Run the engine; take each row's realized decisions `(wdTax, wdTrd, wdRth, rothConv)`.
2. Build the model with those decisions **fixed** and the §5.3 constants from the same rows, then solve. With decisions fixed, this is just an evaluation.
3. Compare per year: `fed`, `st`, `tSS`, `ltcg`, `irmaa`, `rmd`, and the end-of-year balances `T, B, Tr, R`. Then compare the end score.

**Pass:** every row's |Δ(fed + st + irmaa)| ≤ $10 or 0.1%, whichever is larger; each balance's |Δ| ≤ $10; |Δscore| ≤ 0.05%.

Run on three reference policies per fixture: the current optimizer output, the crude seed, and the audited optimizer output.

Fast-tier unit tests use hand-built tiny plans (5–8 years) for each piece: brackets, deduction absorption, LTCG bands at each boundary, every Social Security segment, IRMAA tier switching, IL/CUSTOM state, RMD start, a death year.

## 9. Gate (all on every class fixture; reported in `lp-prototype-results.md`)

| ID | Criterion | Threshold |
|---|---|---|
| G1 | Fidelity | §8 pass on all three reference policies |
| G2 | Quality | Final engine score ≥ the current optimizer's metric (app options: Nelder-Mead + thorough) **and** ≥ the audited current score − $100 |
| G3 | Bound | `MILP objective − final engine score ≤ 0.1%` of the score (a large value means the model is optimistic, not the search) |
| G4 | Runtime | Median total (solve + realize + refine) ≤ the current optimizer's median wall time (app options) on the same fixtures; each HiGHS solve ≤ 5 s in Node |
| G5 | Goals | Max Spending: spending ≥ current (and end value ≥ legacy target). Earliest Retire: age ≤ current, and at equal age, metric ≥ current |
| G6 | Determinism | Two runs give identical policies and scores |
| G7 | Independence | Starting from the crude seed gives a final score within $100 of starting from the optimizer reference |

Also report, without gating on it: the constant-split floor, the audit gap left after refinement, the number of binaries, HiGHS nodes, and the spending ±0.5% stability (policy distance, same definition as the Phase 1 study).

## 10. Milestones

| # | Milestone | Done when |
|---|---|---|
| M0 | **Sync.** After the TIPS/QCD/HSA Phase 4 work lands on `main`, rebase `optimality-audit` onto `main` (local). Re-record `optimizerAudit.baseline.json` (`UPDATE_AUDIT=1`) and re-run the Phase 1 study; commit with a note on what moved. Cut `lp-prototype` | Ratchet and study re-recorded on current `main` |
| M1 | **Scaffolding.** `highs` devDependency, the import-boundary guard, `solve.ts` smoke test (a 2-variable LP and a small MIP, solved deterministically) | `test:fast` passes |
| M2 | **Model core.** Balances, RMD, dividends/basis (fixed gf), ordinary brackets + deduction, CUSTOM/IL state, cash balance. Fidelity on `zeroReturnSingle` | G1 on `zeroReturnSingle` (no LTCG / IRMAA / Social Security yet: fix those quantities from the engine rows for now) |
| M3 | **Non-convex pieces.** Social Security segments, LTCG bands, IRMAA tiers, CA/NY state. Unit tests per piece | G1 on all class fixtures |
| M4 | **Propose → realize → re-linearize → refine** for max-end-balance | G2, G3, G6 and G7 on all class fixtures |
| M5 | **Goals.** Max Spending and Earliest Retire formulations | G5 |
| M6 | **Gate study + results doc.** Runtime, the full table and a recommendation | `lp-prototype-results.md` written with pass/fail per gate and fixture |

Commit at the end of each milestone. Local branch only. Run `tsc -b --force` and `pnpm test:fast` before every commit, and `pnpm test:opt` whenever an opt-tier file changes.

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| The realized policy can't reproduce the LP's dollar decisions (§6) | Measure the residual; refine closes small gaps; recommend explicit dollar draws if it decides the gate |
| Linearization doesn't converge (gain fraction, A/B shares) | Cap at 4 passes; report the per-pass scores; try damping (average old and new constants) |
| MILP solve time with Social Security + IRMAA binaries (~5–10 per year × 30–45 years) | Turn on IRMAA binaries only where `sMAGI` can reach a tier (bounds from the reference projection); use tight per-year big-M values; set a time limit and report the MIP gap |
| Model optimism (G3) hides an engine feature that's missing | Fidelity per piece first (M2–M3); a large G3 value with a G1 pass means the model is missing a constraint the engine enforces implicitly; investigate before M4 |
| Engine quirks (Appendix A) baked into the model | Copy them on purpose for fidelity; track the engine fixes separately; re-run fidelity after any engine fix |

## Appendix A. Engine behaviors the model must copy (and that may be bugs)

Copy these exactly so the model matches the engine; each is also a candidate engine fix, tracked separately.
1. ~~**Deduction left over when ordinary income is below it doesn't offset LTCG**~~ **Fixed 2026-12-08:** `yearFederalTax` takes the leftover off gains (Qualified Dividends and Capital Gain Tax Worksheet); the model mirrors it with `ug` (deduction on gains, shared cap with `u`) and binary `ugz0` (ordinary income past the deduction ⇒ `ug = 0`).
2. **Senior bonus count after a death:** `n` may count a spouse who has died (reported at P:922; verify).
3. **`tradCap` is compared raw** (not × IF), despite the "today's $" comment (withdrawal.ts:117-121).
4. **IRMAA for t < 2 uses the same year's MAGI**, not a true two-year lookback (pre-plan MAGI isn't modeled).
5. **PIA-based Social Security never reaches state tax**; only SS-type streams carry `stateTaxablePct`.
6. **The 10% early-withdrawal penalty isn't modeled;** the Earliest Retire goal works around it with a clamp (analysis F2/F7).
