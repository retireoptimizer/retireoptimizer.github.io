# P5.1 — inventory of existing optimizer assertions (opt tier)

2026-11-27. Read-only classification of every test in the v1-side opt-tier files (`OPT_FILES` in `vitest.config.ts`),
for P5.2 (`test:opt` under `OPTIMIZER_ENGINE=v2`). Nothing was run on v2. The **v2** column is a reading of
`optimizer2/` against the assertion: P5.2 settles each one by running it.

## Classes

- **property**: holds for any correct optimizer. Keep it as is.
- **v1-internal**: pins v1's search (evaluation counts, `thorough`, smoothing, a v1 helper). Rewrite it as a property,
  or run it under v1 only and retire it with v1.
- **value pin**: an exact number or policy. Re-record it deliberately in P5.2, in its own commit.
- **no optimizer**: the test doesn't call the optimizer (projection, MC, compare layer). The engine switch doesn't
  touch it.

v2 column: **pass** = v2 fills every field the assertion reads, and the property is one v2 is built to keep (G-C,
canonicalize, result adapter). **check** = depends on a v2 behaviour not yet measured on this fixture. **v1 only** =
the assertion can't mean anything under v2. **fallback** = `mcAware`, so `resolveEngine` runs v1 (v2 has no MC
refine).

## Counts

Source `it` blocks: 52 in `optimizer*.test.ts` + `conversionBenefit` + `applyOptimizerResult` (as §8.3 says), plus
20 in the other 7 files, so 72 in all. Loops and `it.each` expand them: `applyOptimizerResult` 9 → 13,
`savedRoundTrip` 2 → 5, `optimizerSnapshot` 2 → 5, `optimizerAudit` 1 → 6. That gives 87 runtime cases.

| Class | Cases | Call the optimizer | v2: pass / check / v1 only / fallback |
|---|---|---|---|
| property | 60 | 60 | 43 / 15 / 0 / 2 |
| v1-internal | 5 | 3 | 0 / 2 / 3 / 0 |
| value pin | 10 | 10 | re-record (4 snapshot) / ratchet (6 audit) |
| no optimizer | 12 | 0 | unaffected |
| **Total** | **87** | **73** | |

The two v1-internal cases marked **check** are O1 and O4. The 3 marked **v1 only** are O13, S3 and the snapshot
file-keys check (X5).

| File | Cases | property | v1-internal | value pin | no optimizer |
|---|---|---|---|---|---|
| `optimizer.test.ts` | 30 | 17 | 3 | 0 | 10 |
| `optimizer.isolation.test.ts` | 1 | 1 | 0 | 0 | 0 |
| `optimizer.smoke.test.ts` | 3 | 2 | 1 | 0 | 0 |
| `optimizer.swl.test.ts` | 4 | 4 | 0 | 0 | 0 |
| `applyOptimizerResult.test.ts` | 13 | 13 | 0 | 0 | 0 |
| `conversionBenefit.test.ts` | 5 | 3 | 0 | 0 | 2 |
| `strategy/frozenSettings.test.ts` | 4 | 4 | 0 | 0 | 0 |
| `strategy/savedRoundTrip.test.ts` | 5 | 5 | 0 | 0 | 0 |
| `qcd.optimizer.test.ts` | 2 | 2 | 0 | 0 | 0 |
| `hsa.optimizer.test.ts` | 4 | 4 | 0 | 0 | 0 |
| `tips.optimizer.test.ts` | 5 | 5 | 0 | 0 | 0 |
| `__regression__/optimizerSnapshot.test.ts` | 5 | 0 | 1 | 4 | 0 |
| `audit/optimizerAudit.test.ts` | 6 | 0 | 0 | 6 | 0 |
| v2-side files (`optimizer2*`, `improvePool`, `fidelity.v1`, `optimizeEngine`) | — | — | — | — | already engine-aware, out of scope |

Note on `no optimizer`: in `optimizer.test.ts` there are 10 such cases. They are the MC sanity block (4), the
projection-only cases in the gate block (3), "explicit convAmt=0" (1), and two of the tax-adjusted cases (2).
`rowsToSeed` (O13) is counted as v1-internal: it calls a v1 helper but doesn't run the search.

## Every case

Plans: sample = `samplePlan`; F, G, P = golden planF / planG / planP. ME / MS / ER = Max End / Max Spending /
Earliest Retire.

### `optimizer.test.ts`

| # | Test | Plan · goal | Pins | Class | v2 |
|---|---|---|---|---|---|
| O1 | honors the convAmt cap | sample · ME, mode off | every year's `rothConv` ≤ 24 % bracket top × inflation | v1-internal (v1's search bound) ⚑ | check |
| O2 | score round-trip | sample · ME | `metric` = re-projection of `perYearPolicy` | property | pass (`resultFromPolicy` re-projects) |
| O3 | strict dominance over presets | sample · ME, off (`THOROUGH` under HEAVY) | tax-adjusted end ≥ each of the 5 presets − $1 | property | check (samplePlan not in the scorecard set as owned-off) |
| O4 | smooth conversion schedule | sample · ME, off | total variation / total conversion < 1.0 | v1-internal (v1 smoothing pass) ⚑ | check |
| O5 | apply equivalence | sample · ME | `customPolicy` re-projects to same end and fed tax | property | pass |
| O6 | no exhausted-bucket share | sample, P, G · ME | dead taxable / Roth share = 0; metric score-neutral | property | pass (canonicalize `unreachable`, v1 thresholds) |
| O7 | dollar-flow invariants | sample · ME | invariants, no round-trip, no concurrent conversion + Roth draw | property | pass (G-C 244/244) |
| O8 | round-trip collapse, no residual Roth draw | sample (off), P · ME | as O7, on result and applied plan | property | pass |
| O9 | adoption guard | sample, P · ME | shipped conversions gain > `CONVERSION_MIN_GAIN(baseline)` | property | check (v2 guard is the same rule, Max End only; `conversionBaselineMetric` = canonicalized baseline) |
| O10 | planG mode never overridden | G · ME | `conversionsDisabled` falsy, lifetime conversion > $1K | property | pass |
| O11 | manual schedule (optimize:false) survives | G manual · ME | not disabled, conversion > $1K | property | pass |
| O12 | hand-authored identical policy | sample · ME | rows identical for same windows, `source` manual | property | pass |
| O13 | `rowsToSeed` carries the schedule | sample, no run | v1 helper `rowsToSeed` output | v1-internal | v1 only (engine-free; retire with v1) |
| O14 | explicit convAmt = 0 | sample, projection | 0 conversion regardless of mode | no optimizer | — |
| O15 | mode off, no policy | projection | 0 conversion | no optimizer | — |
| O16 | bracket-fill, no policy | projection | ceiling + $15K | no optimizer | — |
| O17 | bracketfill withdrawals pre-SS | projection | ceiling + $500 | no optimizer | — |
| O18 | optimize:false, off → convAmt undefined | sample · ME | every window `convAmt === undefined`, 0 conversion | property | check (v2 mode-owned windows must carry `undefined`, not 0) |
| O19 | optimize:false, bracket-fill → mode | sample · ME | `convAmt` undefined, not disabled, conversion > 0, end ≥ all-taxable baseline | property | check (as O18) |
| O20 | optimize:true → numeric convAmt | F · ME | some window has `convAmt != null` | property | pass (v2 converts on planF) |
| O21 | optimize:false round-trips | sample bracket-fill · ME | applied plan end = result end | property | pass |
| O22–O25 | MC basic sanity (4) | MC | bands ordered, rates in [0, 1], seeded determinism | no optimizer | — |
| O26 | zero rates: tax-adj = gross | projection | | no optimizer | — |
| O27 | optimizer with zero rates | P · ME | `metric` = `endTotalReal` | property | pass |
| O28 | tax-adj < gross | projection | | no optimizer | — |
| O29 | mcAware seed-reproducibility | P · ME mcAware | two runs identical (second raw) | property | fallback (v1) |
| O30 | MC-aware SR ≥ deterministic − 5 pts | P · ME, det + mcAware | 100-path success rates | property ⚑ | fallback, but under v2 `det` runs on v2 and `mc` on v1 (mixed engines) |

### `optimizer.isolation.test.ts`, `optimizer.smoke.test.ts`, `optimizer.swl.test.ts`

| # | Test | Plan · goal | Pins | Class | v2 |
|---|---|---|---|---|---|
| I1 | isolated from mode and withdrawalStrategy | F (optimize:true) × 5 combos · ME | 1 distinct `perYearPolicy` | property | pass (`optimizerInput` neutralizes both) |
| S1 | ME smoke | sample · ME | windows > 0, `evaluations` > 0, ≥ all-taxable − $1 | property | pass |
| S2 | tight plan: real answer, not the 50 % fallback | hand plan · MS | headline lacks "depletes even at 50%", `ranOut` false | property | check (v2 uses the same headline text) |
| S3 | thorough ≥ fast, more evaluations | P · ME thorough on/off | thorough end ≥ 0.99 × fast; `evaluations` strictly more | v1-internal | v1 only (v2 ignores `thorough`, so the counts are equal) |
| W1 | legacy 0 is unconstrained | F · MS | legacy fields undefined, `ranOut` false | property | pass (`legacy > 0 ? … : undefined`) |
| W2 | legacy target reduces spend | F · MS 0 / 500K | spend falls; achieved ≥ target × 0.9999 | property | pass |
| W3 | monotone in the target | F · MS 500K / 800K | spend(800K) ≤ spend(500K) + $1 | property | check (Max Spending moves ~$500 with probe start, P4.6; the $300K gap should dominate) |
| W4 | unreachable target | F · MS 100M | label "unreachable", headline "Cannot leave", achieved undefined | property (result text contract) | pass (v2 copies v1's strings) |

### `applyOptimizerResult.test.ts`

| # | Test | Plan · goal | Pins | Class | v2 |
|---|---|---|---|---|---|
| A1–A3 | applied plan re-projects (sample) | sample · ME / MS / ER | end, fed tax, ranOut, RMD, conversion equal | property | check (samplePlan v2 runtime under the 180 s timeout, in process) |
| A4–A6 | applied plan re-projects (planF) | F · ME / MS / ER | end, fed tax, ranOut | property | pass |
| A7 | idempotent for MS | sample · MS | second apply doesn't re-scale | property | pass |
| A8 | idempotent for ER | sample · ER | second apply doesn't re-drop | property | pass |
| A9 | records `optimizedForGoal` | sample · ME | applied plan field | property | pass |
| A10 | planG adoption: no resurrection | G · ME | round-trip; if disabled, mode off and < $1K conversion | property | pass |
| A11 | MS multiplier, no depletion | sample · MS | multiplier defined; ranOut false if ≥ 0.5 | property | pass |
| A12 | recommendedAnnualSpend = base × multiplier | sample · MS | to the dollar | property | pass (`multiplier = spend / base`) |
| A13 | ER age ≤ current | sample · ER | `solvedRetirementAge` defined and ≤ | property | pass |

### `conversionBenefit.test.ts`

| # | Test | Plan · goal | Pins | Class | v2 |
|---|---|---|---|---|---|
| C1 | baseline flat across presets | sample taxfirst / rothfirst · ME | baseline metric defined and equal; compare spread < $1K | property | check (v2 runs the baseline only when lifetime conversion > `BASELINE_MIN_CONVERSION`) |
| C2 | baseline for a fixed schedule | sample auto-window, optimize:false · ME | no `convAmt` on the policy; baseline metric defined | property | check (as C1) |
| C3 | stored baseline ≠ zeroed ordering | sample · ME | if not disabled: stored baseline, and its end differs from the zeroed with-conv ordering | property ⚑ | check (value-dependent "differs") |
| C4 | preset-only plan, controlled baseline | compare layer | | no optimizer | — |
| C5 | manual blend holds ordering | compare layer | | no optimizer | — |

### `strategy/frozenSettings.test.ts`, `strategy/savedRoundTrip.test.ts`

| # | Test | Plan · goal | Pins | Class | v2 |
|---|---|---|---|---|---|
| F1 | round-trips with non-neutral manual settings | F · ME | end, conversion equal; `policyStatus` fresh | property | pass |
| F2 | ceiling edit keeps charts until re-run | F bracket-fill · ME × 2 | stale then fresh; re-run conversion differs | property | check (value-dependent "differs") |
| F3 | manual-slot edits don't change output | F bracket-fill · ME × 2 | `policy.windows` and end equal | property | pass |
| F4 | saved-plan `applyResult` round-trip | F bracket-fill · ME | end equal, fresh; `optimizerView` ignores the manual slot | property | pass |
| R1–R4 | round trip per conversion setting | F · ME × 4 settings | end, conversion equal; fresh; Re-optimize off; manual slot untouched; manual: conversions only at 66, 70 | property | check for R4 manual (v2 must keep a mode-owned manual schedule exact) |
| R5 | MS on planP round-trips | P · MS | end equal, fresh, goal recorded | property | pass |

### `qcd.optimizer.test.ts`, `hsa.optimizer.test.ts`, `tips.optimizer.test.ts`

| # | Test | Plan · goal | Pins | Class | v2 |
|---|---|---|---|---|---|
| Q1 | QCD scores ≥ cash, ≤ conversions | G optimize:true ± charitable · ME | invariants; QCD paid; metric ≥ cash − 0.5 %; conversion ≤ 1.02 × + $1K | property ⚑ | check (the conversion inequality is an economic claim with slack) |
| Q2 | deterministic with QCD | G bracket-fill · ME × 2 raw | `perYearPolicy`, metric bit-equal; QCD paid | property | pass (G8); needs a raw routed call |
| H1 | deterministic with HSA | F + HSA · ME × 2 raw | bit-equal; HSA draws | property | pass; raw routed call |
| H2 | three-bucket window shape | F ± HSA · ME | same window keys and count; shares sum to 1; invariants | property | pass (one window per year in both) |
| H3 | HSA at its haircut value | F ± HSA · ME | metric = `REC_GOALS` score; HSA term; metric > no-HSA | property | pass |
| H4 | MS with HSA meets target | P + HSA, legacy 100K · MS | multiplier > 0, no run-out, achieved ≥ 95 K, invariants | property | pass |
| T1 | deterministic with TIPS | F + ladder · ME × 2 raw | bit-equal; ladder flows | property | pass; raw routed call |
| T2 | three-bucket shape with TIPS | F ± ladder · ME | as H2 | property | pass |
| T3 | sleeve at its after-tax value | F + ladder · ME | metric = score; sleeve term | property | pass |
| T4 | MS sees the ladder | P + ladder, legacy 100K · MS ± ladder | as H4; multiplier ratio in [0.85, 1.15] | property | pass |
| T5 | rungs on top raise spend | P ± rungs · MS | multiplier strictly higher | property | pass |

### `__regression__/optimizerSnapshot.test.ts`, `audit/optimizerAudit.test.ts`

| # | Test | Plan · goal | Pins | Class | v2 |
|---|---|---|---|---|---|
| X1–X4 | bit-exact snapshot | F, G, P · ME; P · MS | compacted policy, per-year hash, metric, **evaluations**, baseline metric, multiplier, projection digest | value pin (evaluations is v1-internal) | re-record once for v2, own commit with a before/after table (§8.3) |
| X5 | snapshot file has exactly the cases | — | key set | v1-internal (file housekeeping) | per-engine file |
| U1–U6 | optimality-gap ratchet | D, F, G, P, R, zeroReturnSingle@58 · ME | audit `baseScore` = metric; gap ≤ pinned + max($100, 5 %) | value pin (ratchet on v1's move families) | replaced by the scorecard-core ratchet (P5.3). The `baseScore` check is a property |

⚑ = borderline, for your review (below).

## Borderline cases for your review

1. **O1, 24 % bracket conversion cap.** It's v1's per-year search bound, not a correctness rule. v2's LP may allow
   larger conversions where they pay. Options: (a) rewrite as a property both engines keep (`rothConv` ≤ the year's
   opening traditional balance, plus the units check the comment cares about), or (b) adopt the cap as a product
   rule in v2 (a model change, so it needs the Max End LP text-identity check). Recommendation: (a).
2. **O4, smoothness ratio < 1.0.** This pins v1's smoothing pass. G12 (presentation) already measures schedule shape
   on the full set for both engines. Recommendation: keep it under v2 if it passes in P5.2. If it fails, retire it in
   favour of G12 rather than tune v2 to it.
3. **O30, MC-aware success rate.** With `OPTIMIZER_ENGINE=v2`, the deterministic run is v2 and the `mcAware` run falls
   back to v1. The test would compare engines, not MC-awareness. Recommendation: pin both calls to v1 until v2 has
   an MC refine (§11).
4. **C3 and F2, "differs" assertions.** They're true for v1's numbers, not by construction. Recommendation: keep
   them. If one fails under v2, check that the difference is real before re-recording.
5. **Q1, QCD lifetime conversion ≤ 1.02 × cash + $1K.** This is an economic expectation with slack, tuned on v1.
   Recommendation: keep it. On failure, measure both runs before loosening it.
6. **S2, the tight plan.** v2 keeps v1's "depletes even at 50 %" text, so the assertion still means something. No
   action needed, listed for completeness.

## P5.2 routing proposal (not built)

Goal: the opt tier runs on either engine from one env var, and v1 results stay bit-identical. `optimizer.ts` never
changes.

1. **`__testutil__/testEngine.ts`**: `TEST_ENGINE = process.env.OPTIMIZER_ENGINE === 'v2' ? 'v2' : 'v1'`.
2. **`optimizeCached`** calls `optimizeWith(plan, goal, { ...opts, engine: TEST_ENGINE })`. Add the engine to the cache
   key. HiGHS loads by a top-level `await prepareEngine({ engine: TEST_ENGINE })` in the helper module (a no-op on v1).
   The v1 path in `optimizeWith` is `optimizeStrategy(livePlan, goal, opts)` with only `engine` stripped, so v1 is
   unchanged. `optimizerSnapshot` (v1 file) proves it. `strategyStatic.test.ts` skips `__` directories, so a test
   helper calling `optimizeWith` stays legal.
3. **`optimizeFresh`** (same module): routed, uncached. It replaces the raw `optimizeStrategy` calls in the 4
   determinism tests (Q2, H1, T1, O29's second call).
4. **v1-only cases**: `it.runIf(TEST_ENGINE === 'v1')` on S3 and O30 (with a one-line reason). O13 stays as is
   (engine-free).
5. **Value pins**: per-engine files `optimizerSnapshot.v2.snap.json` and `optimizerAudit.v2.baseline.json`. The v1
   files are untouched. They're recorded in their own commit with a before/after table. The audit ratchet then goes
   to P5.3.
6. **Runtime**: v2 runs in process in tests (no pool, ~2.1× v1 per P4.5). samplePlan cases (A1–A3, O-series, C1–C3)
   have 60–180 s timeouts. Time one samplePlan ME / MS / ER on v2 first. Raise only the timeouts that need it. Don't
   swap fixtures without saying so.
7. **Out of scope, noted**: `e2e/fixtures.ts` builds plans with raw v1 `optimizeStrategy`. That's for the e2e pass
   with v2 as the default, before the RC (§8.3). The studies and `__benchmarks__/optimizerGap.bench.ts` stay v1.

## P5.2 results (2026-11-27)

Your calls 2026-11-27: all six borderline recommendations and the routing proposal; timeouts by
`engineTimeout` (option 1). Commits: routing `036bb19`; v2 snapshot `a0e19e6`; v2 audit baseline `fcb3fa7`;
per-case timeouts `2bdfc96`, `dcfb412` (also `fidelity.v1` pinned to v1), then replaced by `engineTimeout` `1175640`.

**Final runs (`1175640`):** `OPTIMIZER_ENGINE=v2 pnpm test:opt` 18/18 files, 129 passed + 2 skipped (S3, O30:
v1 only), 616 s. `pnpm test:opt` (v1) 18/18, 131 passed, 331 s; `optimizerSnapshot` (v1 file) bit-identical.

Every property case passed on v2, the 15 "check" cases included. The only v2 failures across the runs were
timeouts (v2 in process, ~2–2.7× its solo time under opt-tier load) and the 2 missing pin files (recorded).

| File | v2 alone (s) | v2 result | Notes |
|---|---|---|---|
| `optimizer.test.ts` | 287 | 29 passed, 1 skipped (O30) | O1 rewritten as a both-engine property (realized `rothConv` ≤ policy `convAmt` × inflation); O4 smoothness passes on v2 (kept); O18 needed a timeout only |
| `optimizer.isolation.test.ts` | 158 | 1 passed | |
| `optimizer.smoke.test.ts` | 61 | 2 passed, 1 skipped (S3) | |
| `optimizer.swl.test.ts` | 31 | 4 passed | W3 monotone |
| `applyOptimizerResult.test.ts` | 197 | 13 passed | samplePlan A1–A3 inside their limits |
| `conversionBenefit.test.ts` | 157 | 5 passed | C1–C3 (baseline) pass |
| `strategy/frozenSettings.test.ts` | 69 | 4 passed | F2 "differs" holds |
| `strategy/savedRoundTrip.test.ts` | 80 | 5 passed | R4 manual schedule exact |
| `qcd.optimizer.test.ts` | 197 | 2 passed | Q1 slack holds |
| `hsa.optimizer.test.ts` | 75 | 4 passed | |
| `tips.optimizer.test.ts` | 101 | 5 passed | |
| `__regression__/optimizerSnapshot.test.ts` | 67 | 5 passed after recording `.v2.snap.json` | v2 = scorecard v2 values for F, G, P; planP MS −$147 vs v1 (G2 tol $500) |
| `audit/optimizerAudit.test.ts` | 112 | 6 passed after recording `.v2.baseline.json` | v2 gap $0 on 5/6, planR $46 (v1 $1.8K–$19.3K); bracket inversions up on planD 27 → 46, planP 0 → 14 |

samplePlan v2 in process, alone: Max End 59.7 s, Max Spending 40.4 s, Earliest Retire 29.8 s.
