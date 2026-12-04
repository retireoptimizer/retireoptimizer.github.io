# Scorecard — v1, full set

Generated 2026-12-03 03:18 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 17.3s, p95 132.1s, total 8555s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 244 | 75 |  |
| G5 Floor | ❌ | 149 | 7 |  |
| G6 Start independence | — | 0 | 0 |  |
| G7 Stability | ❌ | 244 | 158 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ❌ | 244 | 92 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- A · max-end-balance: gap $1.8K (0.077%) > $0.2K
- A · min-retirement-age: gap $5.9K (13.640%) > $0.1K
- A-owned · max-end-balance: gap $5.9K (0.257%) > $0.2K
- B-owned · max-end-balance: gap $36.9K (0.653%) > $0.6K
- C · min-retirement-age: gap $29.0K (4.524%) > $0.1K
- C-owned · max-end-balance: gap $2.9K (0.052%) > $0.5K
- D · min-retirement-age: gap $36.0K (1.641%) > $0.2K
- D-owned · max-end-balance: gap $120.1K (2.015%) > $0.6K
- F · max-end-balance: gap $15.1K (0.219%) > $0.7K
- F-owned · max-end-balance: gap $43.2K (0.620%) > $0.7K
- G · max-end-balance: gap $13.6K (0.222%) > $0.6K
- G · min-retirement-age: gap $58.1K (10.856%) > $0.1K
- G-owned · max-end-balance: gap $2.1K (0.034%) > $0.6K
- H · max-end-balance: gap $1.0K (0.036%) > $0.3K
- H · min-retirement-age: gap $3.6K (1.564%) > $0.1K
- H-owned · max-end-balance: gap $1.0K (0.036%) > $0.3K
- I · max-end-balance: gap $0.9K (0.036%) > $0.2K
- I · min-retirement-age: gap $2.6K (1.668%) > $0.1K
- I-owned · max-end-balance: gap $0.9K (0.036%) > $0.2K
- J · max-end-balance: gap $3.8K (0.034%) > $1.1K
- J · min-retirement-age: gap $3.9K (0.054%) > $0.7K
- K · max-end-balance: gap $0.6K (0.047%) > $0.1K
- K · min-retirement-age: gap $1.0K (0.107%) > $0.1K
- K-owned · max-end-balance: gap $4.9K (0.354%) > $0.1K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: gap $5.4K (0.476%) > $0.1K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: gap $15.6K (0.766%) > $0.2K
- M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance: gap $0.7K (0.038%) > $0.2K
- M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance: gap $2.1K (0.128%) > $0.2K
- M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: gap $2.0K (0.350%) > $0.1K
- M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance: gap $0.7K (0.031%) > $0.2K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance: gap $2.9K (0.121%) > $0.2K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: gap $3.1K (0.217%) > $0.1K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance: gap $1.0K (0.111%) > $0.1K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age: gap $0.6K (0.495%) > $0.1K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance: gap $1.5K (0.249%) > $0.1K
- M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance: gap $0.2K (0.039%) > $0.1K
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age: gap $0.5K (0.078%) > $0.1K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: gap $5.8K (0.111%) > $0.5K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending: spend $144.4K is feasible
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: gap $1.7K (0.072%) > $0.2K
- … 35 more

**G5 Floor**

- F · max-end-balance: floor beats result by $1.6K
- G · max-end-balance: floor beats result by $3.0K
- M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending: floor beats result by $0.5K
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending: floor beats result by $0.1K
- M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age: floor beats result by $0.0K
- M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending: floor beats result by $0.2K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending: floor beats result by $92.1K

**G7 Stability**

- A · max-end-balance: spend×0.995 dist 0.126
- A · min-retirement-age: spend×0.995 dist 0.144; spend×1.005 dist 0.145; ret−0.25pt dist 0.186; ret+0.25pt dist 0.108
- A-owned · max-end-balance: spend×0.995 dist 0.351; ret−0.25pt dist 0.228; ret+0.25pt dist 0.454
- A-owned · max-sustainable-spending: ret−0.25pt dist 0.658; ret+0.25pt dist 0.810
- A-owned · min-retirement-age: spend×0.995 dist 0.567; spend×1.005 dist 0.454; ret−0.25pt dist 0.698; ret+0.25pt dist 0.396
- B · max-sustainable-spending: ret−0.25pt dist 0.258; ret+0.25pt dist 0.219
- B-owned · max-end-balance: spend×0.995 dist 0.520; spend×1.005 dist 0.556; ret−0.25pt dist 0.278; ret+0.25pt dist 0.160; spend×0.995/spend×1.005 asymmetric $37.4K / -$6.5K
- B-owned · max-sustainable-spending: ret−0.25pt dist 0.674; ret+0.25pt dist 0.742
- B-owned · min-retirement-age: spend×0.995 dist 0.446; spend×1.005 dist 0.336; ret−0.25pt dist 0.358; ret+0.25pt dist 0.415
- C · max-end-balance: spend×1.005 dist 0.107
- C · max-sustainable-spending: spend×0.995 dist 0.322; spend×1.005 dist 0.315; ret−0.25pt dist 0.341; ret+0.25pt dist 0.375
- C · min-retirement-age: spend×0.995 dist 0.413; spend×1.005 dist 0.297; ret−0.25pt dist 0.359; ret+0.25pt dist 0.244
- C-owned · max-end-balance: spend×0.995 dist 0.750; spend×1.005 dist 0.725; ret−0.25pt dist 0.466; ret+0.25pt dist 0.677; spend×0.995/spend×1.005 asymmetric $68.7K / -$14.7K
- C-owned · max-sustainable-spending: ret−0.25pt dist 0.946; ret+0.25pt dist 0.793
- C-owned · min-retirement-age: spend×0.995 dist 0.730; spend×1.005 dist 0.779; ret−0.25pt dist 0.849; ret+0.25pt dist 0.810
- D · max-sustainable-spending: ret−0.25pt dist 0.172; ret+0.25pt dist 0.118
- D-owned · max-end-balance: spend×0.995 dist 0.231; spend×1.005 dist 0.162; ret−0.25pt dist 0.159; ret+0.25pt dist 0.169; spend×0.995/spend×1.005 asymmetric $176.9K / $57.6K
- D-owned · max-sustainable-spending: ret−0.25pt dist 0.211; ret+0.25pt dist 0.197
- D-owned · min-retirement-age: spend×0.995 dist 0.135; spend×1.005 dist 0.112; ret−0.25pt dist 0.223; ret+0.25pt dist 0.181
- F · max-end-balance: spend×0.995 dist 0.670; spend×0.995/spend×1.005 asymmetric $49.7K / -$26.2K
- F · max-sustainable-spending: ret−0.25pt dist 0.184; ret+0.25pt dist 0.606
- F · min-retirement-age: spend×1.005 dist 0.243; ret−0.25pt dist 0.262; ret+0.25pt dist 0.359
- F-owned · max-end-balance: spend×0.995 dist 0.729; spend×1.005 dist 1.001; ret−0.25pt dist 0.961; ret+0.25pt dist 0.689; spend×0.995/spend×1.005 asymmetric $54.0K / -$43.5K
- F-owned · max-sustainable-spending: spend×0.995 dist 1.492; spend×1.005 dist 0.309; ret−0.25pt dist 1.920; ret+0.25pt dist 1.568
- F-owned · min-retirement-age: spend×0.995 dist 0.702; spend×1.005 dist 0.637; ret−0.25pt dist 0.521; ret+0.25pt dist 0.629
- G · max-end-balance: spend×1.005 dist 0.535; ret−0.25pt dist 0.114; ret+0.25pt dist 0.133; spend×0.995/spend×1.005 asymmetric $43.0K / -$35.3K
- G · max-sustainable-spending: ret−0.25pt dist 0.106; ret+0.25pt dist 0.161
- G · min-retirement-age: ret−0.25pt dist 0.116; ret+0.25pt dist 0.177
- G-owned · max-end-balance: spend×0.995 dist 0.567; spend×1.005 dist 0.561; ret−0.25pt dist 0.236; ret+0.25pt dist 0.116; spend×0.995/spend×1.005 asymmetric $33.0K / -$48.9K
- G-owned · max-sustainable-spending: spend×0.995 dist 0.193; spend×1.005 dist 0.193; ret−0.25pt dist 1.034; ret+0.25pt dist 1.132
- G-owned · min-retirement-age: spend×0.995 dist 0.357; spend×1.005 dist 0.467; ret−0.25pt dist 0.567; ret+0.25pt dist 0.554
- H · max-end-balance: ret−0.25pt dist 0.100; ret+0.25pt dist 0.107
- H · min-retirement-age: ret−0.25pt dist 0.191
- H-owned · max-end-balance: ret−0.25pt dist 0.100; ret+0.25pt dist 0.107
- H-owned · max-sustainable-spending: spend×1.005 dist 0.272; ret−0.25pt dist 0.508; ret+0.25pt dist 0.718
- H-owned · min-retirement-age: spend×0.995 dist 0.373; spend×1.005 dist 0.476; ret−0.25pt dist 0.319; ret+0.25pt dist 0.348
- I · max-end-balance: ret−0.25pt dist 0.136
- I · max-sustainable-spending: ret−0.25pt dist 0.125
- I · min-retirement-age: spend×0.995 dist 0.113
- I-owned · max-end-balance: ret−0.25pt dist 0.125
- … 118 more

**G-C Contracts**

- A-owned · max-sustainable-spending: round-trip-conversion
- A-owned · min-retirement-age: round-trip-conversion
- B · min-retirement-age: pre-59-pre-tax
- B-owned · max-sustainable-spending: round-trip-conversion
- B-owned · min-retirement-age: round-trip-conversion
- C-owned · max-sustainable-spending: round-trip-conversion
- C-owned · min-retirement-age: round-trip-conversion
- D · max-end-balance: pre-59-pre-tax
- D · max-sustainable-spending: pre-59-pre-tax
- D-owned · max-sustainable-spending: round-trip-conversion, pre-59-pre-tax
- D-owned · min-retirement-age: round-trip-conversion
- F · min-retirement-age: pre-59-pre-tax
- F-owned · max-sustainable-spending: round-trip-conversion
- F-owned · min-retirement-age: round-trip-conversion
- G-owned · max-sustainable-spending: round-trip-conversion
- G-owned · min-retirement-age: round-trip-conversion
- H-owned · max-sustainable-spending: round-trip-conversion
- H-owned · min-retirement-age: round-trip-conversion
- I-owned · max-sustainable-spending: round-trip-conversion
- I-owned · min-retirement-age: round-trip-conversion
- J-owned · max-end-balance: pre-59-pre-tax
- J-owned · max-sustainable-spending: round-trip, round-trip-conversion
- J-owned · min-retirement-age: round-trip-conversion, pre-59-pre-tax
- K-owned · max-sustainable-spending: round-trip-conversion
- K-owned · min-retirement-age: round-trip-conversion
- L-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance: pre-59-pre-tax
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: pre-59-pre-tax
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: pre-59-pre-tax
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: round-trip-conversion, pre-59-pre-tax
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: round-trip-conversion
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance: pre-59-pre-tax
- … 52 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2288.4K | $2288.4K | $1.8K | 0.077% | -$35.1K | — | 24 → 17 | 0.126 | ok | 3.2 | 17238 |
| A · max-sustainable-spending | $177.9K/yr | $21.6K | $3.7K | 17.153% | — | $178.4K: infeasible | 24 → 23 | 0.090 | ok | 5.5 | 30507 |
| A · min-retirement-age | age 61 | $43.2K | $5.9K | 13.640% | — | age 60: infeasible | 33 → 20 | 0.186 | ok | 10.0 | 46218 |
| A-owned · max-end-balance | $2293.6K | $2293.6K | $5.9K | 0.257% | -$40.3K | — | 20 → 14 | 0.454 | ok | 43.4 | 226997 |
| A-owned · max-sustainable-spending | $177.9K/yr | $19.8K | $0.0K | 0.000% | — | $178.4K: infeasible | 24 → 24 | 0.810 | round-trip-conversion | 39.4 | 218244 |
| A-owned · min-retirement-age | age 61 | $42.3K | $0.0K | 0.000% | — | age 60: infeasible | 20 → 20 | 0.698 | round-trip-conversion | 72.9 | 302714 |
| B · max-end-balance | $5518.2K | $5518.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 2.3 | 13667 |
| B · max-sustainable-spending | $171.1K/yr | $12.0K | $1.0K | 8.422% | — | $171.6K: infeasible | 20 → 20 | 0.258 | ok | 6.3 | 34173 |
| B · min-retirement-age | age 53 | $1596.0K | $0.0K | 0.000% | — | — | 17 → 17 | 0.000 | pre-59-pre-tax | 11.4 | 72161 |
| B-owned · max-end-balance | $5643.4K | $5643.4K | $36.9K | 0.653% | -$125.2K | — | 21 → 21 | 0.556 | ok | 29.3 | 205510 |
| B-owned · max-sustainable-spending | $171.1K/yr | $20.2K | $0.0K | 0.000% | — | $171.6K: infeasible | 22 → 22 | 0.742 | round-trip-conversion | 48.1 | 230590 |
| B-owned · min-retirement-age | age 53 | $1837.6K | $0.0K | 0.000% | — | — | 37 → 37 | 0.446 | round-trip-conversion | 166.8 | 818572 |
| C · max-end-balance | $5430.3K | $5430.3K | $0.1K | 0.002% | -$24.0K | — | 20 → 20 | 0.107 | ok | 6.6 | 36376 |
| C · max-sustainable-spending | $227.7K/yr | $14.3K | $8.2K | 57.475% | — | $228.3K: infeasible | 20 → 22 | 0.375 | ok | 11.3 | 42244 |
| C · min-retirement-age | age 57 | $642.0K | $29.0K | 4.524% | -$78.0K | age 56: infeasible | 36 → 36 | 0.413 | ok | 20.4 | 85825 |
| C-owned · max-end-balance | $5430.6K | $5430.6K | $2.9K | 0.052% | -$19.7K | — | 18 → 13 | 0.750 | ok | 41.9 | 232827 |
| C-owned · max-sustainable-spending | $228.3K/yr | $15.3K | $0.0K | 0.000% | — | $228.9K: infeasible | 23 → 23 | 0.946 | round-trip-conversion | 42.8 | 219877 |
| C-owned · min-retirement-age | age 57 | $713.6K | $0.0K | 0.000% | -$96.7K | age 56: infeasible | 37 → 37 | 0.849 | round-trip-conversion | 120.5 | 608656 |
| D · max-end-balance | $5573.1K | $5573.1K | $0.0K | 0.000% | -$90.3K | — | 16 → 16 | 0.058 | pre-59-pre-tax | 6.8 | 28355 |
| D · max-sustainable-spending | $93.7K/yr | $21.0K | $0.0K | 0.000% | — | $94.2K: infeasible | 32 → 32 | 0.172 | pre-59-pre-tax | 18.2 | 65877 |
| D · min-retirement-age | age 41 | $2195.7K | $36.0K | 1.641% | -$6.6K | — | 14 → 11 | 0.059 | ok | 8.9 | 49392 |
| D-owned · max-end-balance | $5960.9K | $5960.9K | $120.1K | 2.015% | -$478.0K | — | 25 → 27 | 0.231 | ok | 43.7 | 168759 |
| D-owned · max-sustainable-spending | $94.5K/yr | $29.1K | $0.0K | 0.000% | — | $95.0K: infeasible | 30 → 30 | 0.211 | round-trip-conversion, pre-59-pre-tax | 77.3 | 358399 |
| D-owned · min-retirement-age | age 41 | $2545.1K | $0.0K | 0.000% | -$356.0K | — | 13 → 13 | 0.223 | round-trip-conversion | 40.0 | 241643 |
| E · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 1.1 | 12065 |
| E · max-sustainable-spending | $241.3K/yr | $21.0K | $0.0K | 0.000% | $0.0K | $241.9K: infeasible | 0 → 0 | 0.000 | ok | 3.2 | 27735 |
| E · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 4.7 | 43901 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 3.1 | 25752 |
| E-owned · max-sustainable-spending | $241.3K/yr | $21.0K | $0.0K | 0.000% | $0.0K | $241.9K: infeasible | 0 → 0 | 0.000 | ok | 2.6 | 27735 |
| E-owned · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 5.6 | 43901 |
| F · max-end-balance | $6881.7K | $6881.7K | $15.1K | 0.219% | $1.6K | — | 2 → 3 | 0.670 | ok | 5.0 | 31234 |
| F · max-sustainable-spending | $252.7K/yr | $15.8K | $7.0K | 44.488% | — | $253.3K: infeasible | 29 → 29 | 0.606 | ok | 7.4 | 31819 |
| F · min-retirement-age | age 54 | $108.1K | $0.0K | 0.000% | — | age 53: infeasible | 29 → 29 | 0.359 | pre-59-pre-tax | 15.2 | 76129 |
| F-owned · max-end-balance | $6963.5K | $6963.5K | $43.2K | 0.620% | -$223.2K | — | 28 → 16 | 1.001 | ok | 33.5 | 191862 |
| F-owned · max-sustainable-spending | $252.7K/yr | $28.5K | $0.0K | 0.000% | — | $253.3K: infeasible | 28 → 28 | 1.920 | round-trip-conversion | 65.5 | 305556 |
| F-owned · min-retirement-age | age 54 | $503.5K | $0.0K | 0.000% | — | age 53: infeasible | 37 → 37 | 0.702 | round-trip-conversion | 167.3 | 715488 |
| G · max-end-balance | $6122.1K | $6122.1K | $13.6K | 0.222% | $3.0K | — | 7 → 1 | 0.535 | ok | 7.1 | 44033 |
| G · max-sustainable-spending | $234.8K/yr | $10.3K | $12.6K | 121.517% | — | $235.4K: infeasible | 22 → 22 | 0.161 | ok | 13.5 | 44178 |
| G · min-retirement-age | age 56 | $535.1K | $58.1K | 10.856% | -$139.4K | age 55: infeasible | 26 → 31 | 0.177 | ok | 19.0 | 92983 |
| G-owned · max-end-balance | $6137.5K | $6137.5K | $2.1K | 0.034% | -$21.2K | — | 12 → 14 | 0.567 | ok | 34.0 | 184547 |
| G-owned · max-sustainable-spending | $235.4K/yr | $23.7K | $0.0K | 0.000% | — | $236.0K: infeasible | 18 → 18 | 1.132 | round-trip-conversion | 58.2 | 286910 |
| G-owned · min-retirement-age | age 56 | $661.7K | $0.0K | 0.000% | -$214.7K | age 55: infeasible | 23 → 23 | 0.567 | round-trip-conversion | 103.5 | 491863 |
| H · max-end-balance | $2825.6K | $2825.6K | $1.0K | 0.036% | -$52.1K | — | 24 → 19 | 0.107 | ok | 2.6 | 14816 |
| H · max-sustainable-spending | $191.8K/yr | $1.1K | $11.1K | 1035.596% | — | $192.3K: infeasible | 22 → 23 | 0.090 | ok | 8.6 | 35181 |
| H · min-retirement-age | age 60 | $231.1K | $3.6K | 1.564% | -$60.8K | age 59: infeasible | 25 → 12 | 0.191 | ok | 7.9 | 42420 |
| H-owned · max-end-balance | $2825.6K | $2825.6K | $1.0K | 0.036% | -$52.1K | — | 24 → 19 | 0.107 | ok | 39.4 | 169714 |
| H-owned · max-sustainable-spending | $191.8K/yr | $11.1K | $0.0K | 0.000% | — | $192.3K: infeasible | 15 → 15 | 0.718 | round-trip-conversion | 48.1 | 247884 |
| H-owned · min-retirement-age | age 60 | $244.1K | $0.0K | 0.000% | -$73.9K | age 59: infeasible | 13 → 13 | 0.476 | round-trip-conversion | 57.2 | 315326 |
| I · max-end-balance | $2393.2K | $2393.2K | $0.9K | 0.036% | -$25.8K | — | 22 → 18 | 0.136 | ok | 4.1 | 17130 |
| I · max-sustainable-spending | $179.7K/yr | $6.1K | $2.5K | 40.257% | — | $180.2K: infeasible | 22 → 22 | 0.125 | ok | 9.4 | 31748 |
| I · min-retirement-age | age 61 | $157.5K | $2.6K | 1.668% | -$60.0K | age 60: infeasible | 33 → 33 | 0.113 | ok | 11.1 | 45312 |
| I-owned · max-end-balance | $2393.2K | $2393.2K | $0.9K | 0.036% | -$25.8K | — | 22 → 18 | 0.125 | ok | 59.4 | 208630 |
| I-owned · max-sustainable-spending | $179.7K/yr | $6.5K | $0.0K | 0.000% | — | $180.2K: infeasible | 20 → 20 | 0.319 | round-trip-conversion | 46.5 | 219765 |
| I-owned · min-retirement-age | age 61 | $159.3K | $0.0K | 0.000% | -$61.9K | age 60: infeasible | 32 → 32 | 0.334 | round-trip-conversion | 90.0 | 312930 |
| J · max-end-balance | $11404.1K | $11404.1K | $3.8K | 0.034% | -$51.8K | — | 30 → 26 | 0.024 | ok | 6.4 | 24179 |
| J · max-sustainable-spending | $253.7K/yr | $48.4K | $4.9K | 10.045% | — | $254.4K: infeasible | 32 → 23 | 0.126 | ok | 11.1 | 41213 |
| J · min-retirement-age | age 52 | $7236.7K | $3.9K | 0.054% | -$16.2K | — | 28 → 21 | 0.074 | ok | 15.9 | 62923 |
| J-owned · max-end-balance | $11592.1K | $11592.1K | $0.0K | 0.000% | -$239.7K | — | 29 → 29 | 0.388 | pre-59-pre-tax | 79.3 | 303483 |
| J-owned · max-sustainable-spending | $254.8K/yr | $55.9K | $0.0K | 0.000% | — | $255.4K: infeasible | 33 → 33 | 0.933 | round-trip, round-trip-conversion | 67.1 | 292930 |
| J-owned · min-retirement-age | age 52 | $7985.0K | $0.0K | 0.000% | -$764.6K | — | 29 → 29 | 0.308 | round-trip-conversion, pre-59-pre-tax | 132.1 | 526143 |
| K · max-end-balance | $1314.8K | $1314.8K | $0.6K | 0.047% | -$21.0K | — | 13 → 3 | 0.066 | ok | 3.0 | 14906 |
| K · max-sustainable-spending | $168.3K/yr | $13.5K | $1.7K | 12.812% | -$12.7K | $168.8K: infeasible | 9 → 9 | 0.118 | ok | 6.9 | 27673 |
| K · min-retirement-age | age 58 | $916.6K | $1.0K | 0.107% | -$21.0K | — | 12 → 1 | 0.050 | ok | 12.2 | 54012 |
| K-owned · max-end-balance | $1390.7K | $1390.7K | $4.9K | 0.354% | -$96.9K | — | 14 → 7 | 0.593 | ok | 37.1 | 182865 |
| K-owned · max-sustainable-spending | $169.5K/yr | $14.0K | $0.0K | 0.000% | — | $170.0K: infeasible | 15 → 15 | 0.922 | round-trip-conversion | 34.8 | 186389 |
| K-owned · min-retirement-age | age 58 | $1315.3K | $0.0K | 0.000% | -$419.7K | — | 23 → 23 | 0.226 | round-trip-conversion | 67.1 | 336096 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 1.5 | 9653 |
| L · max-sustainable-spending | $127.9K/yr | $0.2K | $0.2K | 106.310% | — | $128.4K: infeasible | 7 → 7 | 0.046 | ok | 4.3 | 22957 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 17 → 17 | 0.000 | ok | 0.9 | 5474 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 13.1 | 83214 |
| L-owned · max-sustainable-spending | $129.0K/yr | $1.0K | $0.0K | 0.000% | — | $129.5K: infeasible | 23 → 23 | 0.475 | round-trip-conversion | 25.0 | 197417 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | 0.000 | ok | 5.6 | 35228 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 1.7 | 10457 |
| M · max-sustainable-spending | $121.5K/yr | $0.5K | $0.2K | 45.138% | — | $122.0K: infeasible | 11 → 11 | 0.132 | ok | 4.4 | 25095 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | pre-59-pre-tax | 12.8 | 41321 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.5K/yr | $0.7K | $0.5K | 70.162% | $0.5K | $66.0K: infeasible | 20 → 25 | 0.204 | ok | 15.0 | 42498 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 19 → 19 | 0.000 | ok | 2.2 | 10262 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $5921.8K | $5921.8K | $0.0K | 0.000% | -$52.4K | — | 22 → 22 | 0.150 | pre-59-pre-tax | 85.3 | 345106 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $163.6K/yr | $509.2K | $0.0K | 0.000% | -$97.3K | $164.1K: infeasible | 16 → 16 | 0.455 | round-trip-conversion | 119.1 | 361364 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3058.6K | $0.0K | 0.000% | -$253.3K | — | 44 → 44 | 0.173 | round-trip-conversion | 145.4 | 460128 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7760.6K | $7760.6K | $0.0K | 0.000% | -$43.1K | — | 23 → 23 | 0.350 | pre-59-pre-tax | 55.1 | 161763 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.4K/yr | $523.9K | $0.0K | 0.000% | -$208.1K | $163.9K: infeasible | 0 → 0 | 0.456 | round-trip-conversion, pre-59-pre-tax | 76.0 | 294630 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4990.0K | $0.0K | 0.000% | -$275.4K | — | 20 → 20 | 0.219 | round-trip-conversion | 49.0 | 166571 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1145.5K | $1145.5K | $5.4K | 0.476% | -$13.9K | — | 21 → 14 | 0.095 | ok | 68.9 | 298110 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.2K/yr | $10.5K | $0.0K | 0.000% | -$7.8K | $117.7K: infeasible | 22 → 22 | 0.259 | round-trip-conversion | 52.9 | 280852 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $533.2K | $0.0K | 0.000% | -$26.5K | — | 11 → 11 | 0.258 | round-trip-conversion | 80.7 | 400904 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2034.7K | $2034.7K | $15.6K | 0.766% | -$43.1K | — | 35 → 14 | 0.176 | ok | 66.3 | 240311 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.5K/yr | $3.4K | $0.0K | 0.000% | — | $129.0K: infeasible | 32 → 32 | 0.225 | round-trip-conversion | 55.8 | 261732 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $1017.1K | $0.0K | 0.000% | -$69.0K | — | 23 → 23 | 0.259 | round-trip-conversion | 80.5 | 421340 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1990.5K | $1990.5K | $0.7K | 0.038% | -$5.5K | — | 20 → 10 | 0.078 | ok | 9.2 | 42283 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $503.7K | $3.6K | 0.711% | -$25.5K | $131.3K: infeasible | 7 → 6 | 0.085 | ok | 8.2 | 37661 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $954.6K | $0.0K | 0.000% | -$21.4K | — | 0 → 0 | 0.070 | ok | 9.0 | 40367 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1636.1K | $1636.1K | $2.1K | 0.128% | -$1.1K | — | 1 → 10 | 0.067 | ok | 8.7 | 48679 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.2K/yr | $506.9K | $0.0K | 0.000% | -$18.5K | $127.7K: infeasible | 0 → 0 | 0.037 | ok | 6.8 | 34109 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $583.4K | $2.0K | 0.350% | -$3.6K | — | 8 → 6 | 0.113 | ok | 10.9 | 60248 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | $0.0K | 0.000% | -$15.9K | — | 29 → 29 | 0.076 | ok | 33.4 | 243885 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.1K/yr | $513.3K | $0.0K | 0.000% | -$5.6K | $142.6K: infeasible | 22 → 22 | 0.114 | round-trip-conversion | 44.4 | 214212 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1568.6K | $0.0K | 0.000% | -$6.5K | — | 2 → 2 | 0.128 | round-trip-conversion | 41.9 | 324811 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2245.5K | $2245.5K | $0.7K | 0.031% | -$15.7K | — | 7 → 0 | 0.015 | ok | 8.7 | 47940 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $118.8K/yr | $511.4K | $3.2K | 0.632% | -$20.3K | $119.3K: infeasible | 16 → 18 | 0.037 | ok | 4.7 | 31443 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2440.6K | $2440.6K | $2.9K | 0.121% | -$0.8K | — | 4 → 5 | 0.011 | ok | 11.0 | 44693 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $509.0K | $2.4K | 0.480% | -$22.5K | $127.9K: infeasible | 17 → 17 | 0.115 | ok | 15.6 | 58284 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1408.9K | $3.1K | 0.217% | -$29.0K | — | 3 → 4 | 0.014 | ok | 13.7 | 52202 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | pre-59-pre-tax | 16.9 | 41321 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.6K/yr | $308.1K | $0.0K | 0.000% | -$0.0K | $55.1K: infeasible | 0 → 0 | 0.175 | ok | 7.9 | 37637 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 13 → 13 | 0.000 | pre-59-pre-tax | 1.9 | 10262 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $911.8K | $911.8K | $1.0K | 0.111% | -$12.4K | — | 5 → 4 | 0.050 | ok | 10.5 | 42318 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.8K/yr | $8.6K | $3.6K | 41.542% | — | $109.3K: infeasible | 11 → 3 | 0.029 | ok | 6.2 | 31684 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $123.4K | $0.6K | 0.495% | -$6.6K | age 60: infeasible | 0 → 0 | 0.092 | ok | 5.4 | 45379 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $602.1K | $602.1K | $1.5K | 0.249% | -$14.6K | — | 34 → 34 | 0.191 | ok | 59.1 | 290560 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $101.8K/yr | $7.1K | $0.0K | 0.000% | -$6.4K | $102.3K: infeasible | 34 → 34 | 0.357 | round-trip-conversion | 68.0 | 301149 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 55 | $19.7K | $0.0K | 0.000% | — | — | 39 → 39 | 0.279 | round-trip-conversion | 100.9 | 420210 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $516.0K | $516.0K | $0.2K | 0.039% | -$24.3K | — | 26 → 26 | 0.107 | ok | 27.2 | 208230 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.3K/yr | $506.0K | $0.0K | 0.000% | -$22.3K | $85.8K: infeasible | 26 → 26 | 0.091 | round-trip-conversion | 29.7 | 216723 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | pre-59-pre-tax | 6.8 | 39535 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $63.9K/yr | $501.5K | $0.2K | 0.036% | -$46.9K | $64.4K: infeasible | 8 → 9 | 0.364 | ok | 13.1 | 41344 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 29 → 29 | 0.000 | pre-59-pre-tax | 1.9 | 9814 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | $0.0K | 0.000% | -$0.6K | — | 1 → 1 | 0.794 | ok | 8.3 | 36671 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.1K/yr | $511.4K | $0.1K | 0.028% | $0.1K | $109.6K: infeasible | 1 → 1 | 0.103 | ok | 4.7 | 29756 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $694.8K | $0.5K | 0.078% | -$0.5K | — | 5 → 6 | 0.074 | ok | 7.7 | 40688 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 10 → 10 | 0.000 | pre-59-pre-tax | 28.3 | 111582 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $80.9K/yr | $8.2K | $0.0K | 0.000% | — | $81.4K: infeasible | 29 → 29 | 0.110 | round-trip-conversion | 97.3 | 352647 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 10 → 10 | 0.023 | ok | 19.5 | 58352 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5198.3K | $5198.3K | $5.8K | 0.111% | -$98.3K | — | 18 → 18 | 0.095 | ok | 17.9 | 65309 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $143.9K/yr | $519.5K | $40.7K | 7.832% | -$48.2K | $144.4K: **feasible** | 22 → 5 | 0.149 | ok | 20.2 | 57802 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2314.8K | $1.7K | 0.072% | -$164.0K | — | 3 → 0 | 0.122 | ok | 21.3 | 69021 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1239.2K | $1239.2K | $11.2K | 0.904% | -$0.7K | — | 19 → 14 | 0.079 | ok | 17.8 | 67303 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $95.6K/yr | $331.1K | $2.9K | 0.888% | -$23.4K | $96.1K: infeasible | 10 → 13 | 0.280 | ok | 12.7 | 55807 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $166.9K | $14.7K | 8.800% | -$5.4K | age 52: infeasible | 15 → 18 | 0.177 | ok | 7.5 | 38190 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | 0.000 | ok | 11.2 | 93081 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $59.7K/yr | $510.3K | $0.0K | 0.000% | -$10.4K | $60.2K: infeasible | 27 → 27 | 0.480 | round-trip-conversion | 27.7 | 233266 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 15 → 15 | 0.000 | ok | 7.4 | 37706 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 6 → 6 | 0.000 | ok | 10.2 | 79335 |
| M-owned · max-sustainable-spending | $122.7K/yr | $5.6K | $0.0K | 0.000% | — | $123.2K: infeasible | 24 → 24 | 0.331 | round-trip-conversion | 36.1 | 243388 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | $0.0K | 0.000% | -$0.0K | — | 0 → 0 | 0.360 | ok | 11.9 | 60560 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.6K/yr | $17.1K | $10.9K | 63.935% | — | $102.1K: infeasible | 18 → 25 | 0.085 | ok | 11.4 | 54847 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2895.1K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.083 | ok | 6.4 | 48933 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.0K | $1024.0K | $0.3K | 0.030% | -$0.9K | — | 17 → 16 | 0.173 | ok | 40.9 | 227972 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $79.0K/yr | $353.0K | $0.0K | 0.000% | -$4.8K | $79.5K: infeasible | 17 → 17 | 0.161 | round-trip-conversion | 33.8 | 225161 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $632.3K | $0.0K | 0.000% | $0.0K | — | 8 → 8 | 0.078 | round-trip-conversion | 53.9 | 337336 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | $0.0K | 0.000% | -$1.5K | — | 0 → 0 | 0.124 | ok | 18.2 | 208806 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.4K/yr | $353.1K | $0.0K | 0.000% | -$2.0K | $73.9K: infeasible | 4 → 4 | 0.148 | round-trip-conversion | 20.2 | 209714 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.3K | $207.3K | $0.2K | 0.112% | -$5.3K | — | 18 → 20 | 0.372 | ok | 5.4 | 40836 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.6K/yr | $351.4K | $0.0K | 0.007% | -$4.1K | $51.1K: infeasible | 0 → 0 | 0.041 | ok | 4.4 | 24555 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 9 → 9 | 0.000 | pre-59-pre-tax | 13.2 | 78146 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $43.0K/yr | $1.2K | $0.0K | 0.000% | — | $43.5K: infeasible | 31 → 31 | 0.155 | round-trip-conversion | 55.9 | 280084 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 8 → 8 | 0.000 | ok | 5.4 | 30600 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 12 → 12 | 0.000 | ok | 15.1 | 88395 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $56.9K/yr | $207.8K | $0.0K | 0.000% | -$3.8K | $57.4K: infeasible | 32 → 32 | 0.167 | round-trip-conversion | 46.3 | 241268 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | $0.0K | 0.000% | — | age 59: infeasible | 14 → 14 | 0.000 | ok | 8.4 | 38846 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $952.0K | $952.0K | $3.4K | 0.355% | -$10.9K | — | 7 → 0 | 1.108 | ok | 31.5 | 213649 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.8K/yr | $0.6K | $0.0K | 0.000% | — | $90.3K: infeasible | 18 → 18 | 0.387 | round-trip-conversion | 28.5 | 199601 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 7 → 7 | 0.000 | ok | 9.9 | 60219 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.3K/yr | $8.1K | $0.0K | 0.000% | -$1.6K | $35.8K: infeasible | 5 → 5 | 0.070 | round-trip-conversion | 17.5 | 161207 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4345.5K | $4345.5K | $2.1K | 0.049% | -$24.7K | — | 6 → 9 | 0.512 | ok | 11.4 | 43963 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.1K/yr | $397.5K | $0.1K | 0.036% | -$3.4K | $102.6K: **feasible** | 2 → 2 | 0.342 | ok | 11.1 | 37920 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2652.5K | $13.9K | 0.525% | -$5.8K | — | 6 → 9 | 0.064 | ok | 9.4 | 48786 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | $0.0K | 0.000% | -$2.1K | — | 0 → 0 | 0.001 | ok | 5.3 | 29667 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.3K/yr | $2.1K | $1.7K | 82.629% | — | $104.8K: infeasible | 15 → 14 | 0.162 | ok | 10.2 | 27680 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $542.7K | $0.9K | 0.165% | -$29.2K | — | 5 → 8 | 0.122 | ok | 6.1 | 35556 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3223.3K | $3223.3K | $2.5K | 0.077% | -$16.1K | — | 2 → 0 | 0.891 | ok | 19.0 | 146467 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.9K/yr | $352.4K | $0.0K | 0.000% | -$11.8K | $116.4K: infeasible | 17 → 17 | 0.439 | round-trip-conversion | 47.5 | 247957 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | $4.9K | — | 0 → 0 | 0.808 | pre-59-pre-tax | 13.5 | 48665 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K/yr | $13.6K | $0.2K | 1.127% | -$4.8K | $85.4K: infeasible | 8 → 8 | 0.146 | ok | 14.5 | 54294 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | $4.9K | age 49: infeasible | 43 → 43 | 0.227 | ok | 7.2 | 12086 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 13 → 13 | 0.000 | pre-59-pre-tax | 48.2 | 117507 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $77.9K/yr | $22.4K | $0.0K | 0.000% | — | $78.4K: infeasible | 50 → 50 | 0.056 | round-trip-conversion, pre-59-pre-tax | 143.7 | 527507 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 14 → 14 | 0.019 | ok | 13.9 | 52802 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $591.1K | $591.1K | $1.0K | 0.167% | -$10.8K | — | 25 → 27 | 0.028 | ok | 18.6 | 72723 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.5K/yr | $506.8K | $2.4K | 0.479% | -$15.7K | $87.0K: infeasible | 24 → 25 | 0.047 | ok | 13.4 | 46562 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $142.1K | $4.9K | 3.469% | -$24.3K | age 62: infeasible | 29 → 24 | 0.045 | ok | 9.1 | 38826 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.2K | $621.2K | $0.1K | 0.016% | -$17.9K | — | 1 → 1 | 0.060 | ok | 16.6 | 76956 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.8K/yr | $501.1K | $5.1K | 1.015% | -$3.7K | $102.3K: infeasible | 0 → 0 | 0.047 | ok | 15.6 | 59711 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $99.9K | $1.0K | 0.997% | -$3.5K | age 52: infeasible | 9 → 6 | 0.268 | ok | 9.8 | 44929 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.3K | $4573.3K | $0.1K | 0.002% | -$5.2K | — | 0 → 6 | 0.021 | ok | 13.3 | 57561 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $136.8K/yr | $508.9K | $7.1K | 1.401% | -$50.0K | $137.3K: infeasible | 2 → 0 | 0.040 | ok | 12.0 | 57149 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1217.6K | $1217.6K | $6.9K | 0.563% | -$31.6K | — | 24 → 1 | 0.038 | ok | 50.3 | 232607 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $116.6K/yr | $11.8K | $0.0K | 0.000% | — | $117.1K: infeasible | 34 → 34 | 0.096 | round-trip-conversion | 78.5 | 279516 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 7 → 7 | 0.000 | pre-59-pre-tax | 20.0 | 94047 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.0K/yr | $508.2K | $4.5K | 0.878% | $0.2K | $33.5K: infeasible | 21 → 19 | 0.280 | ok | 79.5 | 277424 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 5 → 5 | 0.021 | ok | 16.6 | 45398 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6290.6K | $6290.6K | $7.5K | 0.119% | -$96.3K | — | 18 → 2 | 0.061 | ok | 19.9 | 57479 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $149.8K/yr | $514.4K | $5.3K | 1.040% | -$47.9K | $150.3K: infeasible | 15 → 3 | 0.154 | ok | 14.0 | 41262 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3463.4K | $9.4K | 0.270% | -$154.4K | — | 19 → 23 | 0.201 | ok | 20.2 | 67469 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 8 → 8 | 0.956 | ok | 22.7 | 106071 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.1K/yr | $5.9K | $0.1K | 0.932% | -$0.3K | $99.6K: infeasible | 9 → 9 | 0.186 | round-trip-conversion | 36.6 | 218423 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 13 → 13 | 0.000 | pre-59-pre-tax | 28.6 | 115872 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.2K/yr | $297.8K | $0.0K | 0.000% | -$75.1K | $76.7K: infeasible | 28 → 28 | 0.217 | round-trip-conversion, pre-59-pre-tax | 96.7 | 365580 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 17 → 17 | 0.000 | ok | 12.4 | 50096 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6456.8K | $6456.8K | $0.0K | 0.000% | -$16.7K | — | 35 → 35 | 0.266 | pre-59-pre-tax | 43.1 | 76332 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $127.2K/yr | $506.7K | $0.0K | 0.000% | -$83.7K | $127.7K: infeasible | 31 → 31 | 0.314 | round-trip, pre-59-pre-tax | 33.6 | 69867 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 45 | $1640.5K | $0.0K | 0.000% | — | — | 42 → 42 | 0.157 | pre-59-pre-tax | 42.5 | 96560 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $78.9K | $78.9K | $4.9K | 6.213% | — | — | 17 → 21 | 0.733 | ok | 25.6 | 54208 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $74.5K/yr | $509.4K | $2.8K | 0.547% | $92.1K | $75.0K: infeasible | 9 → 14 | 0.041 | ok | 12.7 | 45608 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 37 → 37 | 0.021 | pre-59-pre-tax | 3.1 | 10962 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6784.7K | $6784.7K | $13.1K | 0.193% | -$293.8K | — | 36 → 0 | 0.442 | ok | 58.9 | 242707 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.7K/yr | $506.3K | $0.0K | 0.000% | -$88.4K | $144.2K: infeasible | 25 → 25 | 1.035 | round-trip-conversion | 129.7 | 345380 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3713.7K | $0.0K | 0.000% | -$419.6K | — | 47 → 47 | 0.309 | round-trip-conversion | 135.8 | 509057 |
| N · max-end-balance | $1268.7K | $1268.7K | $2.6K | 0.208% | -$55.5K | — | 17 → 17 | 0.194 | ok | 4.1 | 22642 |
| N · max-sustainable-spending | $119.5K/yr | $9.5K | $9.0K | 94.269% | — | $120.0K: infeasible | 17 → 17 | 0.140 | ok | 8.7 | 37540 |
| N-owned · max-end-balance | $1372.6K | $1372.6K | $3.4K | 0.251% | -$159.4K | — | 29 → 19 | 0.326 | ok | 53.7 | 293867 |
| N-owned · max-sustainable-spending | $120.8K/yr | $14.4K | $0.0K | 0.000% | — | $121.3K: infeasible | 26 → 26 | 0.586 | round-trip-conversion | 47.7 | 261671 |
| O · max-end-balance | $4397.0K | $4397.0K | $0.7K | 0.016% | -$34.3K | — | 14 → 14 | 0.349 | ok | 3.4 | 15624 |
| O · max-sustainable-spending | $211.5K/yr | $25.8K | $0.4K | 1.404% | — | $212.1K: infeasible | 21 → 21 | 0.124 | ok | 7.5 | 30164 |
| O · min-retirement-age | age 58 | $281.1K | $13.6K | 4.831% | -$79.0K | age 57: infeasible | 32 → 32 | 0.130 | ok | 17.3 | 71703 |
| O-owned · max-end-balance | $4397.0K | $4397.0K | $0.7K | 0.016% | -$34.3K | — | 14 → 14 | 0.350 | ok | 72.4 | 228736 |
| O-owned · max-sustainable-spending | $211.5K/yr | $24.1K | $0.0K | 0.000% | — | $212.1K: infeasible | 19 → 19 | 0.975 | round-trip-conversion | 42.0 | 203653 |
| O-owned · min-retirement-age | age 58 | $318.2K | $0.0K | 0.000% | -$116.1K | age 57: infeasible | 34 → 34 | 0.280 | round-trip-conversion | 144.6 | 542323 |
| P · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 2.1 | 13673 |
| P · max-sustainable-spending | $98.4K/yr | $2.2K | $2.4K | 111.819% | — | $98.9K: infeasible | 32 → 29 | 0.179 | ok | 8.3 | 36641 |
| P · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 14 → 14 | 0.000 | ok | 1.6 | 7754 |
| P-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 7 → 7 | 0.000 | ok | 10.9 | 69051 |
| P-owned · max-sustainable-spending | $98.8K/yr | $7.8K | $0.0K | 0.000% | — | $99.3K: infeasible | 26 → 26 | 0.628 | round-trip-conversion | 45.0 | 267523 |
| P-owned · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 10 → 10 | 0.000 | ok | 6.6 | 29678 |
| Q · max-end-balance | $3114.8K | $3114.8K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 1.1 | 12587 |
| Q · max-sustainable-spending | $221.2K/yr | $10.4K | $1.9K | 18.339% | — | $221.7K: infeasible | 19 → 21 | 0.049 | ok | 6.9 | 31517 |
| Q-owned · max-end-balance | $3185.6K | $3185.6K | $5.5K | 0.172% | -$70.8K | — | 16 → 0 | 0.489 | ok | 13.6 | 131351 |
| Q-owned · max-sustainable-spending | $221.6K/yr | $2.9K | $0.0K | 0.000% | — | $222.1K: infeasible | 21 → 21 | 0.245 | round-trip-conversion | 36.6 | 197946 |
| R · max-end-balance | $1933.9K | $1933.9K | $5.4K | 0.277% | -$49.7K | — | 11 → 12 | 0.381 | ok | 6.1 | 24559 |
| R · max-sustainable-spending | $107.3K/yr | $63.6K | $2.6K | 4.109% | — | $107.8K: **feasible** | 7 → 7 | 0.080 | ok | 16.9 | 46349 |
| R-owned · max-end-balance | $2040.5K | $2040.5K | $0.0K | 0.000% | -$156.3K | — | 32 → 32 | 0.715 | pre-59-pre-tax | 81.4 | 333332 |
| R-owned · max-sustainable-spending | $107.3K/yr | $109.0K | $0.0K | 0.000% | — | $107.8K: infeasible | 34 → 34 | 0.484 | round-trip-conversion | 86.3 | 272480 |
| S · max-end-balance | $3023.6K | $3023.6K | $1.4K | 0.047% | -$12.6K | — | 12 → 13 | 0.645 | ok | 3.5 | 18534 |
| S · max-sustainable-spending | $123.0K/yr | $75.3K | $2.7K | 3.570% | — | $123.5K: infeasible | 35 → 27 | 0.094 | ok | 12.5 | 47295 |
| S-owned · max-end-balance | $3245.3K | $3245.3K | $13.0K | 0.402% | -$234.3K | — | 30 → 36 | 0.515 | ok | 77.4 | 317549 |
| S-owned · max-sustainable-spending | $123.5K/yr | $93.1K | $0.0K | 0.000% | — | $124.0K: infeasible | 36 → 36 | 0.202 | round-trip-conversion | 72.3 | 303387 |
| T · max-end-balance | $1059.0K | $1059.0K | $2.0K | 0.185% | -$75.3K | — | 17 → 17 | 0.245 | ok | 4.9 | 22668 |
| T · max-sustainable-spending | $265.4K/yr | $1.9K | $4.9K | 262.372% | — | $266.1K: infeasible | 17 → 17 | 0.251 | ok | 8.1 | 32378 |
| T-owned · max-end-balance | $1149.6K | $1149.6K | $2.1K | 0.179% | -$165.9K | — | 13 → 0 | 0.340 | ok | 37.8 | 211943 |
| T-owned · max-sustainable-spending | $268.9K/yr | $18.7K | $0.0K | 0.000% | — | $269.5K: infeasible | 24 → 24 | 0.197 | round-trip-conversion | 58.2 | 269362 |
| X-fireopt-2026-05-29 · max-end-balance | $5036.7K | $5036.7K | $13.5K | 0.268% | -$62.7K | — | 39 → 36 | 0.268 | ok | 144.0 | 452519 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $194.2K/yr | $383.4K | $0.0K | 0.000% | — | $194.7K: infeasible | 23 → 23 | 0.566 | round-trip-conversion | 116.3 | 371597 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $580.2K | $0.0K | 0.000% | -$54.5K | age 54: infeasible | 37 → 37 | 0.279 | round-trip-conversion | 204.5 | 460066 |
| X-fireopt-optimized · max-end-balance | $12749.4K | $12749.4K | $52.7K | 0.414% | $0.0K | — | 10 → 10 | 0.049 | ok | 56.2 | 268813 |
| X-fireopt-optimized · max-sustainable-spending | $227.9K/yr | $219.4K | $0.0K | 0.000% | — | $228.5K: infeasible | 32 → 32 | 0.959 | round-trip-conversion | 135.9 | 376588 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2764.1K | $0.0K | 0.000% | -$133.9K | age 53: infeasible | 41 → 41 | 0.457 | round-trip-conversion | 178.7 | 552272 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2826.6K | $2826.6K | $12.3K | 0.433% | -$62.7K | — | 24 → 0 | 0.251 | ok | 140.9 | 407826 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $180.9K/yr | $29.8K | $0.0K | 0.000% | — | $181.4K: infeasible | 41 → 41 | 0.471 | round-trip-conversion | 116.5 | 367500 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $378.6K | $0.0K | 0.000% | -$178.9K | age 55: infeasible | 34 → 34 | 0.413 | round-trip-conversion | 154.2 | 399394 |
| Z58 · max-end-balance | $595.6K | $595.6K | $2.9K | 0.481% | -$7.8K | — | 16 → 16 | 0.568 | pre-59-pre-tax | 23.4 | 198406 |
| Z58 · max-sustainable-spending | $122.2K/yr | $7.1K | $0.0K | 0.000% | — | $122.7K: infeasible | 20 → 20 | 0.552 | round-trip-conversion | 48.7 | 273634 |
| Z65 · max-end-balance | $1132.7K | $1132.7K | $2.0K | 0.174% | -$9.4K | — | 8 → 7 | 0.348 | ok | 17.1 | 149648 |
| Z65 · max-sustainable-spending | $150.1K/yr | $8.4K | $0.0K | 0.000% | — | $150.6K: infeasible | 23 → 23 | 0.790 | round-trip-conversion | 44.1 | 208779 |
| Z65 · min-retirement-age | age 58 | $596.0K | $0.0K | 0.000% | -$8.1K | — | 16 → 16 | 0.523 | round-trip-conversion | 43.4 | 371758 |
