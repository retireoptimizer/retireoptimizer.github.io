# Bracket-fill conversion cap — design

Status: **C0–C4 done** (2026-12-13). C3 was folded into C1. All decisions settled (§11).
D1 and D2 decided (§11). Next: C2.

## 1. Problem

A user exported plan (`goGators.JSON`: MFJ, $3M pre-tax, $500k brokerage at $0 basis, $1M Roth, "Optimize for me" with
conversions set to **bracket-fill, 12% top**, `payTaxFromBrokerage`) converts well into the 22% bracket:

| Age | Conversion | Brokerage at start of year | Pre-tax draw | Ordinary income | Top bracket |
|---|---|---|---|---|---|
| 60–63 | 132k–143k | 500k → 228k | 0 | 133k–143k | 12% ✓ |
| 64 | 147k | 116k | 8k | 155k | 22% ✗ |
| 65–74 | 152k–193k | 0 | 100k–123k | 272k–304k | **22%** ✗ |
| 75–83 | 55k → 6k | 0 | 0 (RMDs) | 197k–241k | 12% ✓ |

The 12% setting is treated as a target estimated in advance. Nothing ever checks or enforces it. The rest of this doc
shows the breach is general (not specific to the optimizer, v2, or this plan) and proposes enforcing the cap by
construction.

## 2. What the setting must mean

For each year inside the conversion window (retired, `startAge ≤ ageA ≤ endAge`):

> **conv = clamp(0, maxConv, R)**, where R = (bracket top for this year's filing status) × IF − (taxable ordinary
> income excluding the conversion, *as finally computed for the year*).

"Taxable ordinary income" is `ordIncome − stdDeduction − seniorBonus` (plus the non-itemizer charity deduction), with
taxable SS evaluated **with** the conversion included (§86 feedback), and with every withdrawal the year actually
makes, including the ones that pay the year's taxes, ACA premium, IRMAA, NIIT, state tax and penalties.

Consequences:
- **Cap:** taxable ordinary income ≤ the bracket top in every bracket-fill year, unless income without any conversion
  already exceeds it. In that case conv = 0 and the year is flagged (§6.4).
- **Fill:** if conv < maxConv and the year isn't flagged, taxable ordinary income = the bracket top, within $1.
- **The wording of the withdrawal schedule doesn't matter.** Two schedules that produce the same draws produce the
  same conversion.
- LTCG and qualified dividends stack above ordinary income and don't use up ordinary bracket room (unchanged). ACA,
  IRMAA and NIIT thresholds are out of scope; the setting is about federal ordinary brackets only.

## 3. Current mechanism

`runProjection`, per year:

1. **Conversion sizing, before any withdrawals** (`projection.ts:708-852`). Conversion headroom is the bracket top minus
   an *estimate* of other ordinary income. The estimate has three passes: (1) estimated pre-tax and Roth draws
   (`_wdTrdEst` / `_wdRthEst`, :741-765), (2) the tax-from-brokerage pull guessed as `bracketRate × conv`, (3) SS
   taxability feedback at full headroom. `rothConversion()` (`conversion.ts:30`) returns the headroom, and **`conv` is
   then fixed for the year**.
2. **Gross-up loop** (:1010-1098). Sizes withdrawals to cover spending plus all taxes and premiums with `conv` held
   constant, and iterates until taxes stop changing.
3. **Top-up / sweep pass** (~:1300-1390). Closes the remaining cash gap with more draws, then re-solves taxes.
4. **No step checks the cap after it is set.** There is no flag, warning or clamp for a conversion that overshoots.

Bracket-fill *withdrawals* (`withdrawalStrategy: 'bracketfill'`) mostly hold the cap. They're sized against a base
that already includes `conv`, so the withdrawal adjusts around the conversion; the conversion itself never adjusts.
The few couple breaches under this setting are small: planQ at 75–76, $205 and $624 over, near the senior-bonus
phase-out.

## 4. Root causes

| # | Error in the step-1 estimate | Evidence |
|---|---|---|
| E1 | **Draws are sized to spending only.** `spendingGapEst` leaves out fed/state tax, ACA premium, IRMAA, NIIT and early-withdrawal penalties, all of which step 2 funds with more draws. | Overshoots even with *pre-tax-first* and a *0/100/0* schedule (§5), where the pre-tax draw is fully predictable. goGators at 65: estimate 57k, actual 120k. |
| E2 | **Schedule shares are taken literally.** With a schedule and no `convAmt`, the pre-tax draw estimate is `pctTraditional × gap`. `applyBlendPolicy` passes an unmet share on taxable → pre-tax → Roth (`withdrawal.ts:123-133`); the estimate ignores that. | goGators "100% taxable" at 65–74: estimate 0, actual ~120k. Worst case across test plans: $233k over the cap in one year. |
| E3 | **Survivor years use the joint bracket top.** `effectiveBracketCeiling` returns the stored joint value whatever the filing status (`projection.ts:313-319`; the comment there assumes a plan's filing status never changes). $100,800 is in the single 24% bracket. | Every conversion year after a death overshoots (plans H, L, M, N, T). It also affects **withdrawal** bracket-fill (`withdrawalBracketCeiling`, :1035, :1105, :1131, :1344). |
| E4 | **Tax from brokerage is guessed as `bracketRate × conv`.** It ignores tax on other income and the LTCG from the pull itself. | Second-order. |
| E5 | **The top-up pass runs after the cap is set.** Any extra pre-tax draw in step 3 adds income above the cap. | Structural: even a perfect step-1 estimate can be undone here. |

E1, E2, E4 and E5 share one root cause: the conversion is decided from a forecast of the year instead of from the
year itself.

## 5. Measured scope

Sweep (C0 test `conversionCap.test.ts`, `sweep()`): the 20 golden plans (A–T), conversions forced to bracket-fill at
the 12% top for each plan's own filing status (MFJ $100,800, Single $50,400), ages 55–85, under every withdrawal
setting. "Over" means a conversion was made and taxable ordinary income (`ordIncome − stdDeduction`) ends more than $1
above the top. "Survivor" means Single-filer years of a couple's plan, checked against the mapped top (§6.3). "Under"
means the top wasn't reached although pre-tax money remained and there was no same-year Roth draw.

| Withdrawal setting | Conversion years | Over (own status) | Over (survivor) | Under | Worst over (today's $) |
|---|---|---|---|---|---|
| Brokerage first (`taxfirst`) | 181 | 52 | 6 | 4 | 74k |
| Pre-tax first (`tradfirst`) | 96 | 61 | 6 | 0 | 81k |
| Roth first (`rothfirst`) | 263 | 15 | 20 | 0 | 50k |
| Proportional | 259 | 36 | 25 | 0 | 38k |
| Bracket-fill withdrawals | 262 | 12 | 22 | 0 | 53k |
| Schedule 100/0/0 | 214 | 80 | 7 | 4 | 233k |
| Schedule 0/100/0 | 92 | 61 | 6 | 0 | 81k |
| Schedule 50/50/0 | 246 | 200 | 17 | 0 | 112k |
| Schedule 0/0/100 | 253 | 37 | 10 | 8 | 94k |
| **Total** | | **554** | **119** | **16** | |

Of the 12 own-status overs under bracket-fill withdrawals, 10 are in the single-filer plans B and D; the 2 couple
breaches are planQ at 75–76 (§3).

The synthetic version of goGators in the test file, `brokerageRunsDry()`, reproduces the report: 11 years over, ages
64–74.

Conclusion: this isn't caused by the optimizer. A hand-built "Set it myself" plan with brokerage-first withdrawals and
12% bracket-fill conversions breaches in about a quarter to a third of its conversion years.

> Correction (C0): an earlier ad-hoc sweep subtracted the senior bonus twice (the row's `stdDeduction` already
> includes it) and so under-counted breaches for 65+ years. It also reported 0 for bracket-fill withdrawals. The
> table above uses the corrected formula.

### 5.1 Fixed-amount modes are honored

Same plans, $70k/yr (today's $) at ages 50–85, under three withdrawal presets. Optimizer schedules with `convAmt` were
tested the same way.

| Mode | Years checked | Exact | Short: pre-tax account empty | Short: money left | Over |
|---|---|---|---|---|---|
| `auto-window` | 1,479 | 848 | 595 | 36 | 0 |
| `manual` | 1,797 | 958 | 839 | 0 | 0 |
| Schedule `convAmt` | 493 | 300 | 181 | 12 | 0 |

Every "short with money left" year is planB at 53–64, before retirement. That plan is single, and its rows are
labelled "Survivor" because it has no person B. `auto-window` and optimizer-scheduled conversions only run once
someone is retired, so this is by design. Fixed amounts are `min(amount × IF, maxConv)` (`conversion.ts:21,28`,
`projection.ts:832`) and never depend on an estimate. **Only bracket-fill is affected.**

## 6. Proposed design

### 6.1 Size the conversion inside the gross-up loop

Remove step-1 sizing for bracket-fill. On each pass k of the gross-up loop, after the draws `w_k` are computed:

1. Ordinary income without the conversion, `O_k(c)`: taxable SS at conversion `c` plus wages, pension, RMD, `wdTrd`,
   inherited-IRA distributions, ordinary dividends and TIPS income. Subtract the deductions, including the senior
   bonus computed from MAGI at `c`.
2. Solve `c + O_k(c) = top × IF` for `c`. The left side increases with `c`, piecewise linear with slope between 1 and
   1.85 (the SS 50%/85% bands) and with a kink where the senior bonus phases out. Solve it exactly piece by piece, or
   bisect to the cent. Clamp to `[0, maxConv]`.
3. Use `c_k` for this pass's tax, state tax, ACA premium, IRMAA and NIIT, then continue the loop.

Convergence: a larger `c` means more tax, more cash to draw, and therefore a larger `wdTrd` when pre-tax money is
drawn, which makes the next pass's `c` smaller. That is negative feedback with gain ≈ marginal rate × pre-tax share of
the marginal draw, which is below 1. Add a convergence test on `|c_k − c_{k−1}| < $1`. Keep the 16-pass cap, and fall
back to damping (`c_k ← (c_k + c_{k−1})/2`) if the value oscillates. Record a pass count for the existing
`stats.grossUpIters` hook.

### 6.2 Enforce the cap after the top-up pass

Even when the loop is exact, step 3 can add pre-tax draws. After top-up:

- If taxable ordinary income is above the bracket top and `conv > 0`, lower `conv` by the excess divided by the local
  slope, re-run `resolveYearTaxes()` and the residual sweep, and repeat (two or three rounds in practice).
- **Lowering `conv` is always feasible:** it only lowers tax, so the cash residual turns into a surplus that is swept
  to taxable at full basis. It can never force more draws or a shortfall.

§6.1 gives an exact fill and §6.2 guarantees the cap. Together they make §2 hold by construction rather than by
estimate.

### 6.3 Survivor bracket mapping (E3)

`effectiveBracketCeiling(stored, fs, basis)`: when the year's filing status differs from the status the ceiling was
entered under (`basis` = MFJ if the plan has person B, otherwise Single), map **by bracket index** (MFJ 12% top →
Single 12% top). A value that isn't a bracket top uses the bracket containing it. Apply this to both
`conversion.bracketCeiling` and `withdrawalBracketCeiling`. `rateAtBracketCeiling` uses the same mapping.

### 6.4 When the cap can't be met

If `O(0) > top × IF`, the conversion is 0 and the cap is still exceeded by required income. Add a row flag
`convCapExceeded: boolean` (rows aren't persisted, so no migration) and an `overrideEvents`-style note, mirroring
`bracketOverridden` for withdrawals: "12% ceiling exceeded without conversion: spending and taxes require $X of
pre-tax income". Explain / Why notes cite it.

### 6.5 The round-trip rule

Today's estimate subtracts same-year Roth draws from the headroom (`_wdRthEst`, :751-765). The reasoning: converting
$X and drawing $X back out of Roth is the same as drawing $X from pre-tax. In the loop: `c_k ← max(0, c_k − wdRth_k)`.
Keep it, but measured from the actual draw (open decision D4).

### 6.6 Code removed

`_wdTrdEst`, `_wdRthEst`, `gainsEstFor` (conversion use only), passes 1–3, `convBracketRate`, the two-pass senior-bonus
estimate and `piWithFullConv`/`ssGain`: about 80 lines of `projection.ts:715-852`. The bracket-fill branch of
`rothConversion()` either goes away or becomes the pure solve in §6.1 step 2. Manual, auto-window and `convAmt` paths
are unchanged and stay before the loop.

## 7. Optimizer impact

| Component | Today | After |
|---|---|---|
| Engine as black box (v1 competitors 9–11, v2 seeds `convfill-*`, canonicalize, v2 polish/jump) | Runs the engine; inherits the overshoot. v1's comment at `optimizer.ts:1147` already states the intended design ("computed from actual income"). | Correct with no change. |
| **v2 LP mode-owned sizing (P3.5)**, `optimizer2/propose/lp/convSizing.ts` plus `model.ts:688` and trust-region indicator `cvz` | **Models the estimate's dependence on the schedule's shares** (`∂H/∂pctTraditional`, `∂H/∂pctRoth`) and walks shares to "open" a clamped conversion. The LP treats E2 as a lever. | Must be rewritten. H now depends on the actual pre-tax and Roth **dollar** draws: `cv = clamp(top·IF + ded − O(wTr, wR, …))`, linear in the draw variables within an SS/senior-bonus piece. This is simpler than today's slopes in share space, but it is a real P3.5 change. |
| canonicalize "unreachable" move (v1 `optimizer.ts:955`, v2 `canonicalize.ts:282`) | Rejected on mode-owned plans because rewording changes the score. | Score-neutral by §2, so it goes through and saved schedules read honestly ("pre-tax from 65"). |
| Scorecard / optimizer snapshots | — | All mode-owned bracket-fill fixtures move. Re-baseline deliberately. |

Ordering against P7.3 (delete v1): **do this first.** v1 treats the engine as a black box and needs no change, so it
remains an independent check on v2 while P3.5 is rewritten. Deleting v1 first would remove that check.

## 8. Compatibility

- **Bit-identical gate:** plans with `conversion.mode !== 'bracket-fill'` (or `optimize: true`) and no survivor year
  using a bracket ceiling must stay bit-identical. Gate the new path on a hoisted flag (`convFillOn`), like
  `qcdOn`/`hasHSA`.
- **Golden CSVs that will change:** C and G (see §8.1; F expected unchanged, verify). CLAUDE.md forbids regenerating existing CSVs, so this needs an
  explicit exception (D1). `__regression__` needs `UPDATE_BITEXACT=1` for the same plans only.
- **Saved plans:** no schema change, no store-version bump, no migration.
- **Saved optimizer results** for mode-owned bracket-fill plans will project differently (D2).

### 8.1 C0 inventory

Measured by projecting every golden plan, bit-exact case and captured export fixture, and listing the years the plan's
bracket-fill mode sizes (`bracketFillYears`).

| Fixture | Bracket-fill years | C1 effect | C2 effect | D2 key |
|---|---|---|---|---|
| Golden planC (CSV + bit-exact) | 9 | **changes** | — | — |
| Golden planG (CSV + bit-exact) | 9 | **changes** | — | — |
| bit-exact `caPayTaxFromBrokerage` (planG) | 9 | **changes** | — | — |
| bit-exact `mcTrialParametric` (planG) | under MC returns | **changes** | — | — |
| Golden planF (CSV + bit-exact) | 0 (estimate already fills the bracket with draws; actual income ≥ estimate, so stays 0) | expected none; verify | — | — |
| bit-exact `runMonteCarlo*5`, `runHistoricalSweepPlanF` (planF) | possible in some trials | verify | — | — |
| All other goldens and bit-exact cases | 0 (mode off) | none (gated) | none: no golden uses bracket-fill withdrawals | — |
| v35/v36/v37 baselines planC, F, G (9 entries) | 0: these legacy results carry `convAmt` on every window, so the mode never sizes | none | none | **would change** under a plain input-key term |
| Other captured exports | 0 | none | none | — |

Correction to §8's first draft: planF golden is **not** expected to change; planC and planG are.

**D2 refinement found in C0.** Results that predate v2 store `convAmt` even when the slot is mode-owned, so C1 doesn't
move their projection. A key term based on inputs alone (`mode === 'bracket-fill' && !optimize`) would still mark those
9 baselines stale, and the v35–v39 freshness tests would fail on them. Proposed rule for C4: the term also requires
the stored result to have at least one decision-year window without `convAmt`. That is exactly the set of results
whose projection C1 changes. Because this reads the result, it belongs in `resultStatus` (a check beside the key
comparison), not in `optimizerKey`. To decide at C4.

## 9. Tests

- **Invariant** (`__invariants__`, fast tier): in every bracket-fill conversion year, taxable ordinary income ≤
  top × IF + $1, unless `convCapExceeded`; and if conv < maxConv and the year isn't flagged, it's ≥ top × IF − $1.
- **Wording independence** (fast): rewriting a dead bucket's share to the bucket that receives the overflow gives
  identical rows.
- **Sweep regression** (fast): the §5 matrix as a test, expecting zero breaches.
- **Fuzz** (`__fuzz__`): random plans × presets × random schedules under the invariant; include survivor transitions
  and the SS 50%/85% bands.
- **Convergence:** maximum passes per year across golden plans stays ≤ 16; record the distribution through `stats`.
- **Performance:** benchmark `runProjection` on samplePlan and planF; the optimizer budget assumes ~1–5 ms.
- **Optimizer tier** on both engines (`pnpm test:opt:engines`) after C3.

## 10. Phases

| Phase | Scope | Exit |
|---|---|---|
| C0 ✅ | List the affected goldens and fixtures (§8.1); add the invariant and sweep tests marked `.fails` to record today's breaches (§5) | Done 2026-12-12: 5 `.fails` cases, 4 guards; fast tier green |
| C1 ✅ | In-loop sizing (§6.1) + post-top-up enforcement (§6.2) + round-trip rule (§6.5); delete the step-1 estimate | Done 2026-12-12, C3 folded in. Bit-exact regenerated (D1). See §10.1 |
| C2 ✅ | Survivor bracket mapping (§6.3) for conversions and withdrawals; `convCapExceeded` flag and note (§6.4) | Done 2026-12-12. See §10.2 |
| C3 ✅ | v2 LP P3.5 rewrite (§7); re-baseline the scorecard and optimizer snapshots | Folded into C1: LP sizing in dollar space from the engine's `convFillProbe`. See §10.1 |
| C4 ✅ | Saved-result staleness (D2); release notes; Explain/Why text that claims "fills to the top of the bracket" | Done 2026-12-13. See §10.3 |

### 10.1 C1 + C3 outcomes (2026-12-12)

Opt tier on both engines; every move was traced to the cap:

| Test | Move | Cause |
|---|---|---|
| optimizerSnapshot planF (v1 + v2) | Score −$157k; 0 conversions | All pre-tax: required draws alone are $38–51k over the 12% top, so the mode converts 0 (§6.4 territory). C0's conversions were the overshoot, $180–290k past the top. v1 and v2 now give bit-identical scores. |
| optimizerSnapshot planG | v2 +$689; v2 $6.138M ≥ v1 $6.121M | Mode-owned bracket-fill golden (§8.1); compacted policy has fewer windows (§7 canonicalize). |
| optimizerSnapshot planP (v2) | Evaluation count only | Owned plan: the `convfill-*` seeds run the engine under bracket-fill. |
| coreRatchet.mix B-owned | Metric −$144; gap 732 → 671 | Same `convfill-*` seed effect. Re-recorded. |
| conversionGate "follow the mode" | `lifetimeConversion > 0` no longer holds | samplePlan's optimum draws more from Roth than the bracket holds (SS 1.85 slope: fill $100.9k vs Roth draw $106.6k at 70), so §6.5 nets every conversion to 0. Not a timeout: the v2 limit is 2.5 × 150 s. The test now asserts `capViolations` is empty, plus conversions on the no-policy baseline. |
| goals "floor restart" (P4.6) | The restart's next guard fails | The mode-owned CA scenario's search path moved. A sweep of all 89 full-set scenarios found 5 with a productive restart; the test now uses `M-single-tradHeavy-rretired-…-pension-L25pct-owned` (G2: $115,677 vs v1 $115,852). |

### 10.2 C2 outcomes (2026-12-12)

- `effectiveBracketCeiling(stored, fs, basis)` maps by bracket index; `basis` is hoisted once per run
  (`ceilBasis`). Same status returns the stored value, so every golden CSV and bit-exact hash is unchanged:
  no fixture has a bracket-fill conversion or withdrawal in a survivor year (§8.1).
- `convCapExceeded` row flag (optional field; not in the bit-exact row whitelist) and a binding
  `conv-cap-exceeded` Why note (caution), pushed after the top-up and trim so it cites final income.
  planF flags all 10 conversion years.
- Opt tier: v1 green unchanged. v2: only planG's evaluation count moved (82,646 → 92,412); score and
  policy are identical. The `bracketfill-*` seeds run through planG's Single survivor years.
- Not done, for C4/D3: no page-level banner (D3). Why notes are still built before the top-up/trim, so a
  year the trim lowers can show the pre-trim conversion in its sizing note.

### 10.3 C4 outcomes (2026-12-13)

- **D2.** Store v40, no-op migration. New results carry `strategy.result.capSized: true` (`applyResult`).
  `resultStatus` marks a result without the marker stale when its settings are mode-owned bracket-fill
  and a window overlapping `[startAge, endAge]` lacks `convAmt` (`preCapBracketFill`, savedPlan.ts). Keys
  are untouched. A marker is needed because the §8.1 rule alone would also match every post-C1 result,
  so those would read stale forever. planMigrationV40.test.ts: all v37/v38 baselines stay fresh, plus the
  four rule cases. planMigrationV35's constructed inherited-IRA plan is such a result and now reads stale.
- **Why/Explain copy.** "The conversion is sized first" (yearDecisions `conv-with-trad-wd`,
  optimizerRationale) now describes the actual order: withdrawals first, then the conversion. settingsImpact
  no longer cites the deleted payTaxFromBrokerage pre-estimate, and its ceiling text says what is filled.
- **Post-trim notes.** When the §6.2 trim lowers a conversion by more than $1, the year's `conv-*` notes
  are replaced by `convTrimmedNote` from the final numbers. The golden sweep's largest trim is $0.11, so
  this is a safety net. Guard: every bracket-fill year's binding note cites the row's conversion (±$1).
- UAT pack re-exported (planVersion 40 only). RELEASE_NOTES.md: Unreleased section. E2E 26/26.

## 11. Open decisions

- **D1. Decided 2026-12-12: approved.** Regenerate the golden CSVs and bit-exact entries C1/C2 move: per §8.1, planC,
  planG, `caPayTaxFromBrokerage` and `mcTrialParametric`, plus planF and its MC hashes only if they actually move.
- **D2. Decided 2026-12-12: option (a).** Mark affected saved results out of date; other plans' keys are untouched.
  Exact rule: see the §8.1 refinement (only results with a window lacking `convAmt`).
- **D3. Decided 2026-12-13: flag and Why note only, no plan warning or banner.**
- **D4.** Keep the round-trip netting (§6.5) or drop it and let the optimizer and canonicalize handle round-trips?
- **D5.** Should the survivor mapping (§6.3) apply to withdrawal bracket-fill in the same change? Recommend yes:
  same root cause and the same function.

## Appendix: other observations (out of scope)

- The conversion window is keyed on `ageA` even after A's death.
- goGators draws a $0-basis brokerage account at 60–64 while paying a full ACA premium (MAGI about 256k). Worth a
  separate look once the cap holds.
