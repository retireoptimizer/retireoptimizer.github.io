# P4.3 — canonicalize, Max End baseline and adoption guard

Scratch studies (deleted after the run, as the session rules require), Node, date pinned, run 2026-11-23 on the code
committed with this file.

## Design (your calls 2026-11-23)

- `optimizer2/canonicalize.ts(plan, windows, { legacy?, lockAge? })`, the engine as judge:
  1. **Normalize** (idempotent by construction): integer `convAmt`; round-trip removal a year at a time; v1's
     unreachable-split rewrite; compact → expand (v1's `sameWindow` tolerances, copied: `optimizer.ts` is frozen).
  2. **D2 moves**, in order: fewer conversion years (merge into the nearest earlier conversion year, else the nearest
     later, else drop) → earlier conversions (one year earlier) → smoother pre-tax share (a spike year takes a
     neighbour's split) → taxable before Roth. A move is kept only when it strictly lowers the D2 key, loses ≤ τ =
     B / 16 against the current policy, keeps the constraints and a normal form, and keeps the total loss ≤ B =
     min($250, 0.01% of the input metric). Sweeps repeat until one accepts nothing.
  - Acceptance depends only on the current policy, so canonicalize twice = once unless the cumulative cap bound a
    move (`capBound`; never in the sample).
  - Constraints never get worse than the input's: not running out, the legacy floor (Max Spending), no pre-59
    pre-tax draw and no pre-tax share in a locked year (Earliest Retire). Mode-owned `convAmt` is never written.
- **Round-trips:** an exact per-year rewrite (the conversion falls by the realized round-trip; the Roth share moved
  to pre-tax is solved by regula falsi so the Roth draw falls by the same amount), then v1's one-shot rewrite, then
  "keep the conversion, stop the Roth draw". **Contract wins (your call):** when no fix within τ / B clears a year,
  the cheapest rewrite that clears it is taken anyway and its loss is reported apart as `roundTripCost`
  (`loss − roundTripCost ≤ B`).
- **`goals/maxEnd.ts`:** solve → no-conversion baseline when lifetime conversion > $1,000 (v1's rule): a light solve
  with conversions off (`BASELINE_SOLVE` = Earliest Retire's light budgets) + an 8K improve of the with-conversion
  ordering stripped of conversions, the better one → canonicalize both → v1's guard (`CONVERSION_MIN_GAIN`,
  depletion first) on the canonical forms when the optimizer owns conversions. **Max End only, as in v1.**
- Max Spending and Earliest Retire canonicalize their shipped policy at the solved level / age. `v2.ts` ships
  `policy` compacted and `perYearPolicy` per year for all three goals.

## Canonicalize on v2 Max End outputs (17 full-set plans, raw `solve` best → canonical)

| Plan | loss / B ($) | rtCost | projections | conv. years | contracts before → after | fixed point |
|---|---|---|---|---|---|---|
| C-owned | 0 / 250 | 0 | 171 | 25 → 25 | clean → clean | ✓ |
| M-couple-rothHeavy-r65-…-tips | 7 / 250 | 0 | 184 | 21 → 5 | round-trip → clean | ✓ |
| I-owned | 2 / 240 | 0 | 86 | 19 → 18 | round-trip → clean | ✓ |
| O-owned | 0 / 250 | 0 | 70 | 18 → 18 | clean → clean | ✓ |
| H-owned | −10 / 250 | 0 | 135 | 14 → 13 | round-trip → clean | ✓ |
| K-owned | 52 / 172 | 0 | 193 | 27 → 16 | round-trip → clean | ✓ |
| Z58 | 4 / 60 | 0 | 97 | 13 → 4 | round-trip → clean | ✓ |
| M-single-rothHeavy-rretired | 7 / 85 | 0 | 204 | 12 → 4 | round-trip → clean | ✓ |
| T-owned | −22 / 115 | 0 | 90 | 19 → 13 | round-trip → clean | ✓ |
| R-owned | −73 / 215 | 0 | 375 | 32 → 22 | round-trip → clean | ✓ |
| F-owned | 0 / 250 | 0 | 191 | 26 → 26 | round-trip → clean | ✓ |
| G | 0 / 250 | 0 | 34 | 4 → 4 | clean → clean | ✓ |
| M-couple-balanced-r60-…-lumpSum | 4,863 / 115 | **4,854** | 324 | 32 → 26 | round-trip → clean | ✓ |
| M-wideGap-tradHeavy-r55-…-modeOwned | 0 / 7 | 0 | 171 | 19 → 19 | clean → clean | ✓ |
| M-single-rothHeavy-r65-…-lumpSum | 19 / 102 | 0 | 251 | 19 → 2 | round-trip → clean | ✓ |
| A | 0 / 229 | 0 | 17 | 0 → 0 | clean → clean | ✓ |
| S-owned | 68 / 250 | 0 | 404 | 31 → 25 | round-trip → clean | ✓ |

- Budget (net of `roundTripCost`) 17/17, fixed point 17/17, `capBound` 0, contracts clean 17/17 (13 had
  `round-trip-conversion`). Cost ≤ 404 projections, ≤ 0.16 s.
- M-couple-balanced-r60: the conversion's tax is paid from the brokerage account, so the round-trip is not
  value-neutral in the engine (v1's comment assumes it is); the cheapest round-trip-free form costs $4,854.
- Conversion-year counts fall on 11/17 (D2 merges), but total variation of the pre-tax share rises on some (K-owned
  1.06 → 2.63, R-owned 3.19 → 6.32): the unreachable rewrite and conversion merges come first in D2's order.

## Baseline shape: paired sample (16 full-set plans, v1 on the scorecard's app options)

v1 = `optimizeStrategy(plan, 'max-end-balance', APP_OPTIONS)`; v2 = `maxEndParallel` on a 4-worker pool, light and full
baseline in turn. A first v1 pass without `APP_OPTIONS` ran 2–2.4× faster and was discarded.

| Plan | v1 s | v2 light s | v2 full s | light / v1 | Δ metric vs v1 | v1 / v2 disabled | v2 base − v1 base |
|---|---|---|---|---|---|---|---|
| C-owned | 27.6 | 28.1 | 41.5 | 1.02 | +46,952 | 1 / 0 | +3,483 |
| I-owned | 28.6 | 31.0 | 46.5 | 1.08 | +10,544 | 1 / 0 | +1,419 |
| O-owned | 31.6 | 22.0 | 26.2 | 0.70 | +19,288 | 1 / 0 | +1,853 |
| H-owned | 18.2 | 18.4 | 39.6 | 1.01 | +19,330 | 1 / 0 | +5,248 |
| K-owned | 19.9 | 18.7 | 22.5 | 0.94 | +333,370 | 0 / 0 | +591 |
| Z58 | 13.3 | 3.1 | 3.6 | 0.23 | +1,637 | 1 / 1 | +1,637 |
| T-owned | 23.5 | 15.9 | 19.7 | 0.68 | +3,852 | 0 / 0 | +3,914 |
| R-owned | 52.7 | 37.3 | 46.1 | 0.71 | +39,096 | 0 / 0 | +3,034 |
| F-owned | 21.0 | 17.3 | 19.9 | 0.82 | +54,157 | 0 / 0 | 0 |
| G-owned | 20.2 | 21.5 | 32.2 | 1.07 | +2,592 | 1 / 1 | +2,592 |
| D-owned | 30.2 | 40.0 | 47.0 | 1.33 | +38,699 | 0 / 0 | +137 |
| A | 2.5 | 19.7 | 19.9 | 7.89 | +2,672 | 0 / 0 | (no baseline) |
| M-couple-rothHeavy-r65 | 17.1 | 2.9 | 3.2 | 0.17 | −38 | 1 / 1 | −38 |
| M-single-rothHeavy-rretired | 9.1 | 1.3 | 1.3 | 0.15 | 0 | 1 / 1 | 0 |
| X-retirement-optimizer-2026-07-31 | 81.5 | 40.3 | 67.1 | 0.49 | +28,151 | 1 / 0 | +9,192 |
| M-wideGap-tradHeavy-r55-…-modeOwned | 9.7 | 45.4 | 60.8 | 4.67 | −16,767 | 0 / 0 | +161,432 |

- **Runtime:** per-run v2 / v1 median: solve + canonicalize only 0.70×, **light baseline 0.88×** (0 per-case
  breaches of max(1.2× v1, 60 s), total 363 s vs v1 407 s), full baseline 1.04× (1 breach: M-wideGap-tradHeavy-r55
  60.8 s). Light chosen (`BASELINE_SOLVE`); its baseline equals the full one within $53 on every plan.
- **Baseline quality:** v2's baseline ≥ v1's on 14/15 runs that compute one; M-couple-rothHeavy-r65 −$38 (inside
  that plan's canonicalize budget, $250: a class B tie if the full scorecard repeats it).
- **Guard:** v2 ships conversions on 5 of the 9 runs where v1 adopted its baseline: each beats v2's own baseline by
  more than `CONVERSION_MIN_GAIN` ($1.4K–$9.2K over v1's baseline, $10.5K–$47K over v1's result). Those keep v2's
  conversion-year count above v1's 0, so G12 (median conversion years ≤ v1 per goal) is at risk in P4.6.
- G1 on the sample: v2 ≥ v1 − $1 on 14/16; −$38 above; M-wideGap-tradHeavy-r55 −$16.8K is run 6's known loss
  (mode-owned; the baseline only feeds the metric there).
