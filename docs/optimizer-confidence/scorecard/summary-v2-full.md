# Scorecard — v2, full set

Generated 2026-12-10 05:15 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 23.9s, p95 94.0s, total 8107s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 244 | 31 |  |
| G5 Floor | ❌ | 154 | 2 |  |
| G6 Start independence | ❌ | 244 | 49 |  |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- A · min-retirement-age: gap $0.8K (1.472%) > $0.1K
- B-owned · min-retirement-age: gap $0.7K (0.028%) > $0.3K
- C-owned · min-retirement-age: gap $0.9K (2.257%) > $0.1K
- D-owned · min-retirement-age: gap $5.3K (0.207%) > $0.3K
- F-owned · max-end-balance: gap $2.7K (0.038%) > $0.7K
- G-owned · min-retirement-age: gap $0.4K (0.065%) > $0.1K
- H · min-retirement-age: gap $0.3K (0.138%) > $0.1K
- J-owned · max-end-balance: gap $2.3K (0.020%) > $1.2K
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: gap $62.8K (1.063%) > $0.6K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: gap $84.9K (1.091%) > $0.8K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: gap $0.3K (0.029%) > $0.1K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: gap $0.6K (0.061%) > $0.1K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: gap $0.2K (0.011%) > $0.1K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: gap $1.4K (1.240%) > $0.1K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: gap $0.3K (0.014%) > $0.2K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: gap $0.2K (0.015%) > $0.1K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: gap $1.5K (0.799%) > $0.1K
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age: gap $0.1K (0.091%) > $0.1K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: gap $0.2K (0.226%) > $0.1K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: gap $7.1K (0.206%) > $0.3K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: gap $2.1K (0.056%) > $0.4K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: gap $2.0K (4.332%) > $0.1K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age: gap $1.9K (4.299%) > $0.1K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: gap $10.9K (0.161%) > $0.7K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age: gap $0.7K (0.020%) > $0.4K
- R-owned · max-end-balance: gap $2.6K (0.123%) > $0.2K
- S-owned · max-end-balance: gap $0.5K (0.016%) > $0.3K
- T · max-end-balance: gap $0.1K (0.013%) > $0.1K
- T-owned · max-end-balance: gap $0.5K (0.039%) > $0.1K
- X-fireopt-2026-05-29 · min-retirement-age: gap $0.3K (0.062%) > $0.1K
- Z58 · max-end-balance: gap $0.3K (0.058%) > $0.1K

**G5 Floor**

- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: floor beats result by $0.2K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: floor beats result by $121.9K

**G6 Start independence**

- A · min-retirement-age: start beats shipped: v1 +$2.2K, even +$0.6K
- A-owned · min-retirement-age: start beats shipped: v1 +$10.9K
- C · max-end-balance: start beats shipped: v1 +$0.9K
- C · max-sustainable-spending: start beats shipped: even spend +$0.7K
- C · min-retirement-age: start beats shipped: v1 +$0.4K, even +$0.8K
- C-owned · min-retirement-age: start beats shipped: v1 +$4.3K, pretax +$6.1K
- D-owned · min-retirement-age: start beats shipped: v1 +$5.1K, even +$1.5K, pretax +$1.5K
- F-owned · max-end-balance: start beats shipped: even +$4.0K, pretax +$4.1K
- G-owned · min-retirement-age: start beats shipped: v1 +$2.9K, even +$2.9K, pretax +$0.7K
- H · min-retirement-age: start beats shipped: v1 +$1.2K
- H-owned · max-end-balance: start beats shipped: v1 +$4.5K, even +$2.5K, pretax +$4.3K
- H-owned · min-retirement-age: start beats shipped: v1 +$0.8K, pretax +$1.6K
- I · min-retirement-age: start beats shipped: v1 +$0.5K, pretax +$0.7K
- I-owned · min-retirement-age: start beats shipped: v1 +$0.3K
- J · max-end-balance: start beats shipped: v1 +$2.3K, even +$1.5K
- J · min-retirement-age: start beats shipped: v1 +$1.5K, even +$1.3K, pretax +$0.7K
- J-owned · max-end-balance: start beats shipped: v1 +$17.3K, even +$14.9K, pretax +$13.8K
- K-owned · min-retirement-age: start beats shipped: v1 +$1.4K
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: start beats shipped: v1 +$7.8K, pretax +$7.6K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: start beats shipped: v1 +$14.2K, even +$14.2K, pretax +$14.2K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: start beats shipped: v1 +$4.9K, even +$0.2K, pretax +$4.9K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: start beats shipped: v1 spend +$0.9K, even spend +$1.0K, pretax spend +$0.9K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: start beats shipped: even +$1.4K, pretax +$1.5K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: start beats shipped: v1 +$3.8K, even +$10.5K, pretax +$10.5K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: start beats shipped: pretax +$1.8K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$2.8K, even +$1.5K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: start beats shipped: even +$0.2K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: start beats shipped: even +$3.8K
- M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: start beats shipped: v1 spend +$0.6K
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance: start beats shipped: v1 +$2.3K, even +$2.3K, pretax +$2.1K
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$0.9K, pretax +$0.5K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance: start beats shipped: even +$1.2K, pretax +$1.2K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$1.8K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$43.7K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: start beats shipped: v1 +$30.1K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$6.0K, even +$15.0K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: start beats shipped: v1 +$7.2K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: start beats shipped: v1 +$10.8K, pretax +$10.9K
- N · max-end-balance: start beats shipped: pretax +$0.4K
- N-owned · max-end-balance: start beats shipped: v1 +$0.2K
- … 9 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2291.1K | $2291.1K | $0.0K | 0.000% | -$37.5K | — | 15 → 15 | — | ok | 77.2 | 344211 |
| A · max-sustainable-spending | $178.2K/yr | $1.0K | $0.6K | 53.451% | — | $178.7K: infeasible | 25 → 25 | — | ok | 24.9 | 147163 |
| A · min-retirement-age | age 61 | $51.3K | $0.8K | 1.472% | — | age 60: infeasible | 32 → 32 | — | ok | 33.2 | 195154 |
| A-owned · max-end-balance | $2302.4K | $2302.4K | $0.1K | 0.006% | -$48.8K | — | 14 → 14 | — | ok | 72.8 | 345372 |
| A-owned · max-sustainable-spending | $178.1K/yr | $1.5K | $0.6K | 42.587% | — | $178.6K: infeasible | 25 → 26 | — | ok | 13.3 | 92956 |
| A-owned · min-retirement-age | age 61 | $47.0K | $0.0K | 0.003% | — | age 60: infeasible | 32 → 32 | — | ok | 10.1 | 76619 |
| B · max-end-balance | $5518.2K | $5518.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 92.4 | 281987 |
| B · max-sustainable-spending | $171.1K/yr | $0.1K | $4.3K | 3407.329% | — | $171.6K: infeasible | 15 → 15 | — | ok | 35.3 | 111913 |
| B · min-retirement-age | age 55 | $2434.0K | $0.0K | 0.000% | -$17.8K | age 54: infeasible | 16 → 16 | — | ok | 23.6 | 148180 |
| B-owned · max-end-balance | $5687.6K | $5687.6K | $0.0K | 0.000% | -$169.4K | — | 20 → 20 | — | ok | 97.0 | 283453 |
| B-owned · max-sustainable-spending | $171.6K/yr | $0.0K | $0.0K | 0.000% | — | $172.1K: infeasible | 28 → 28 | — | ok | 18.0 | 70118 |
| B-owned · min-retirement-age | age 55 | $2616.5K | $0.7K | 0.028% | -$200.3K | age 54: infeasible | 40 → 40 | — | ok | 16.6 | 111023 |
| C · max-end-balance | $5430.6K | $5430.6K | $0.0K | 0.001% | -$24.4K | — | 20 → 20 | — | ok | 41.7 | 108449 |
| C · max-sustainable-spending | $227.5K/yr | $24.7K | $1.8K | 7.273% | — | $228.0K: infeasible | 26 → 26 | — | ok | 19.8 | 37419 |
| C · min-retirement-age | age 57 | $674.4K | $0.1K | 0.014% | -$110.4K | age 56: infeasible | 27 → 27 | — | ok | 18.4 | 91365 |
| C-owned · max-end-balance | $5477.8K | $5477.8K | $0.2K | 0.003% | -$66.9K | — | 18 → 19 | — | ok | 76.0 | 250562 |
| C-owned · max-sustainable-spending | $228.9K/yr | $0.0K | $0.0K | 0.000% | — | $229.5K: infeasible | 26 → 26 | — | ok | 14.5 | 67692 |
| C-owned · min-retirement-age | age 56 | $40.9K | $0.9K | 2.257% | — | age 55: infeasible | 0 → 38 | — | ok | 29.5 | 185488 |
| D · max-end-balance | $5564.0K | $5564.0K | $0.0K | 0.000% | -$80.2K | — | 11 → 11 | — | ok | 63.0 | 276029 |
| D · max-sustainable-spending | $93.9K/yr | $0.0K | $0.0K | 0.000% | — | $94.4K: infeasible | 33 → 33 | — | ok | 40.1 | 113386 |
| D · min-retirement-age | age 41 | $2231.8K | $0.0K | 0.000% | -$42.6K | — | 11 → 11 | — | ok | 17.3 | 140526 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | $0.0K | 0.000% | -$619.0K | — | 35 → 35 | — | ok | 59.0 | 277408 |
| D-owned · max-sustainable-spending | $94.1K/yr | $24.4K | $3.5K | 14.205% | — | $94.6K: infeasible | 37 → 36 | — | ok | 30.8 | 82780 |
| D-owned · min-retirement-age | age 41 | $2556.7K | $5.3K | 0.207% | -$367.5K | — | 2 → 2 | — | ok | 9.6 | 102009 |
| E · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 0.7 | 8799 |
| E · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | — | ok | 0.8 | 11268 |
| E · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | — | ok | 0.8 | 8501 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 0.7 | 8799 |
| E-owned · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | — | ok | 0.8 | 11267 |
| E-owned · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | — | ok | 0.7 | 8500 |
| F · max-end-balance | $6897.9K | $6897.9K | $0.0K | 0.000% | -$14.5K | — | 2 → 2 | — | ok | 15.1 | 28027 |
| F · max-sustainable-spending | $252.6K/yr | $19.5K | $3.0K | 15.421% | — | $253.3K: infeasible | 27 → 26 | — | ok | 13.4 | 36791 |
| F · min-retirement-age | age 59 | $3799.9K | $0.4K | 0.010% | -$22.5K | age 58: infeasible | 18 → 18 | — | ok | 7.1 | 43044 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | $2.7K | 0.038% | -$277.4K | — | 12 → 12 | — | ok | 38.8 | 203546 |
| F-owned · max-sustainable-spending | $253.4K/yr | $6.0K | $0.0K | 0.000% | — | $254.0K: infeasible | 29 → 29 | — | ok | 10.9 | 55185 |
| F-owned · min-retirement-age | age 59 | $3890.4K | $0.0K | 0.000% | -$211.0K | age 58: infeasible | 32 → 32 | — | ok | 14.7 | 77933 |
| G · max-end-balance | $6137.8K | $6137.8K | $0.0K | 0.000% | -$12.6K | — | 0 → 0 | — | ok | 32.5 | 89998 |
| G · max-sustainable-spending | $235.0K/yr | $7.3K | $1.3K | 18.020% | — | $235.6K: infeasible | 27 → 27 | — | ok | 26.9 | 62312 |
| G · min-retirement-age | age 56 | $598.5K | $0.0K | 0.000% | -$190.2K | age 55: infeasible | 32 → 32 | — | ok | 20.5 | 89833 |
| G-owned · max-end-balance | $6140.1K | $6140.1K | $0.0K | 0.000% | -$23.8K | — | 10 → 10 | — | ok | 50.1 | 182570 |
| G-owned · max-sustainable-spending | $235.9K/yr | $23.6K | $0.0K | 0.185% | — | $236.5K: infeasible | 25 → 24 | — | ok | 16.6 | 68613 |
| G-owned · min-retirement-age | age 56 | $687.0K | $0.4K | 0.065% | -$240.0K | age 55: infeasible | 0 → 0 | — | ok | 21.5 | 118076 |
| H · max-end-balance | $2830.9K | $2830.9K | $0.0K | 0.000% | -$57.3K | — | 19 → 19 | — | ok | 67.9 | 329013 |
| H · max-sustainable-spending | $192.1K/yr | $0.0K | $0.0K | 0.000% | — | $192.6K: infeasible | 23 → 23 | — | ok | 19.9 | 86389 |
| H · min-retirement-age | age 60 | $234.9K | $0.3K | 0.138% | -$64.6K | age 59: infeasible | 21 → 21 | — | ok | 28.6 | 168437 |
| H-owned · max-end-balance | $2845.0K | $2845.0K | $0.0K | 0.000% | -$71.4K | — | 7 → 7 | — | ok | 64.7 | 330066 |
| H-owned · max-sustainable-spending | $192.3K/yr | $0.0K | $0.0K | 0.000% | — | $192.8K: infeasible | 24 → 24 | — | ok | 11.2 | 56843 |
| H-owned · min-retirement-age | age 60 | $246.3K | $0.0K | 0.002% | -$76.1K | age 59: infeasible | 8 → 8 | — | ok | 17.2 | 106141 |
| I · max-end-balance | $2394.6K | $2394.6K | $0.0K | 0.000% | -$27.3K | — | 16 → 16 | — | ok | 82.3 | 286233 |
| I · max-sustainable-spending | $179.8K/yr | $0.0K | $0.0K | 0.000% | — | $180.3K: infeasible | 24 → 24 | — | ok | 19.5 | 93170 |
| I · min-retirement-age | age 61 | $163.1K | $0.0K | 0.000% | -$65.7K | age 60: infeasible | 0 → 0 | — | ok | 29.9 | 161185 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | $0.0K | 0.000% | -$36.4K | — | 0 → 0 | — | ok | 80.0 | 287097 |
| I-owned · max-sustainable-spending | $179.8K/yr | $0.7K | $0.0K | 0.353% | — | $180.3K: infeasible | 23 → 23 | — | ok | 11.0 | 65135 |
| I-owned · min-retirement-age | age 61 | $169.9K | $0.0K | 0.000% | -$72.5K | age 60: infeasible | 32 → 32 | — | ok | 18.2 | 98024 |
| J · max-end-balance | $11406.7K | $11406.7K | $0.0K | 0.000% | -$54.4K | — | 23 → 23 | — | ok | 79.1 | 424495 |
| J · max-sustainable-spending | $254.2K/yr | $6.0K | $0.0K | 0.136% | — | $254.9K: infeasible | 33 → 33 | — | ok | 43.1 | 190129 |
| J · min-retirement-age | age 52 | $7240.5K | $0.2K | 0.003% | -$20.0K | — | 22 → 21 | — | ok | 39.3 | 195191 |
| J-owned · max-end-balance | $11613.8K | $11613.8K | $2.3K | 0.020% | -$261.4K | — | 25 → 24 | — | ok | 79.9 | 425316 |
| J-owned · max-sustainable-spending | $255.1K/yr | $5.9K | $0.3K | 5.694% | — | $255.8K: infeasible | 36 → 36 | — | ok | 24.4 | 122646 |
| J-owned · min-retirement-age | age 52 | $8018.2K | $0.0K | 0.000% | -$797.8K | — | 22 → 21 | — | ok | 16.9 | 109662 |
| K · max-end-balance | $1315.4K | $1315.4K | $0.0K | 0.001% | -$21.6K | — | 10 → 5 | — | ok | 108.7 | 366420 |
| K · max-sustainable-spending | $168.5K/yr | $1.0K | $0.2K | 21.152% | — | $169.0K: infeasible | 6 → 6 | — | ok | 43.5 | 117395 |
| K · min-retirement-age | age 58 | $917.6K | $0.0K | 0.000% | -$22.0K | — | 3 → 2 | — | ok | 25.8 | 149188 |
| K-owned · max-end-balance | $1730.0K | $1730.0K | $0.0K | 0.001% | -$436.2K | — | 32 → 32 | — | ok | 106.6 | 367761 |
| K-owned · max-sustainable-spending | $177.5K/yr | $3.4K | $2.9K | 85.840% | — | $178.0K: infeasible | 28 → 29 | — | ok | 26.2 | 91899 |
| K-owned · min-retirement-age | age 58 | $1318.6K | $0.1K | 0.009% | -$423.1K | — | 31 → 31 | — | ok | 15.2 | 102315 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 3.0 | 27659 |
| L · max-sustainable-spending | $127.9K/yr | $0.4K | $0.0K | 0.813% | — | $128.4K: infeasible | 7 → 7 | — | ok | 20.3 | 63231 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 17 → 17 | — | ok | 3.5 | 33016 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 2.7 | 27659 |
| L-owned · max-sustainable-spending | $130.2K/yr | $2.7K | $0.0K | 0.000% | — | $130.7K: infeasible | 3 → 3 | — | ok | 8.1 | 41452 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | — | ok | 2.4 | 23634 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | — | ok | 2.9 | 28848 |
| M · max-sustainable-spending | $121.4K/yr | $4.6K | $0.0K | 0.074% | — | $121.9K: infeasible | 11 → 11 | — | ok | 20.9 | 72873 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | — | ok | 4.1 | 23468 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.4K/yr | $4.3K | $0.0K | 0.000% | -$0.0K | $65.9K: infeasible | 27 → 27 | — | ok | 6.7 | 25190 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 16 → 16 | — | ok | 2.1 | 12646 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $5910.1K | $5910.1K | $62.8K | 1.063% | -$40.6K | — | 6 → 0 | — | ok | 107.3 | 314307 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $164.5K/yr | $523.3K | $0.2K | 0.035% | -$194.2K | $165.0K: infeasible | 27 → 14 | — | ok | 181.3 | 469632 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3011.9K | $0.0K | 0.001% | -$206.6K | — | 9 → 0 | — | ok | 25.1 | 115246 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7777.3K | $7777.3K | $84.9K | 1.091% | -$59.8K | — | 14 → 15 | — | ok | 43.8 | 160067 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.3K/yr | $508.3K | $3.8K | 0.755% | -$180.8K | $163.8K: infeasible | 20 → 20 | — | ok | 28.0 | 73590 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4917.8K | $0.0K | 0.000% | -$203.3K | — | 19 → 19 | — | ok | 22.2 | 124893 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1146.3K | $1146.3K | $0.3K | 0.029% | -$14.6K | — | 11 → 11 | — | ok | 31.3 | 284757 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.6K/yr | $0.3K | $0.0K | 2.849% | — | $118.1K: infeasible | 14 → 14 | — | ok | 81.8 | 380131 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $531.1K | $0.0K | 0.000% | -$24.5K | — | 0 → 0 | — | ok | 10.3 | 104253 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2049.8K | $2049.8K | $0.1K | 0.005% | -$59.2K | — | 11 → 5 | — | ok | 60.5 | 256570 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $127.8K/yr | $18.8K | $2.5K | 13.065% | — | $128.3K: infeasible | 30 → 22 | — | ok | 25.7 | 95271 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $1007.7K | $0.6K | 0.061% | -$60.7K | — | 14 → 16 | — | ok | 13.9 | 114611 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | $0.0K | 0.001% | -$6.4K | — | 9 → 9 | — | ok | 58.5 | 172442 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $505.9K | $0.0K | 0.005% | -$30.2K | $131.3K: infeasible | 12 → 12 | — | ok | 31.1 | 174939 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $954.6K | $0.0K | 0.000% | -$21.4K | — | 0 → 0 | — | ok | 10.4 | 68349 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | $0.0K | 0.001% | -$3.2K | — | 12 → 12 | — | ok | 18.5 | 147700 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $500.0K | $0.0K | 0.000% | -$18.3K | $127.9K: infeasible | 0 → 0 | — | ok | 14.0 | 91790 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $586.9K | $0.0K | 0.000% | -$7.2K | — | 7 → 7 | — | ok | 3.9 | 41688 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | $0.0K | 0.001% | -$15.9K | — | 28 → 27 | — | ok | 13.5 | 168223 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.3K/yr | $500.8K | $0.0K | 0.000% | -$5.4K | $142.8K: infeasible | 29 → 29 | — | ok | 19.4 | 211437 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1569.0K | $0.0K | 0.000% | -$6.9K | — | 0 → 0 | — | ok | 5.4 | 77408 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | $0.0K | 0.000% | -$16.4K | — | 1 → 1 | — | ok | 34.5 | 120353 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $119.1K/yr | $500.0K | $0.0K | 0.000% | -$25.6K | $119.6K: infeasible | 5 → 5 | — | ok | 10.0 | 96725 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | $0.0K | 0.000% | -$4.1K | — | 4 → 4 | — | ok | 32.0 | 98724 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.5K/yr | $509.4K | $0.8K | 0.153% | -$27.2K | $128.0K: infeasible | 10 → 15 | — | ok | 36.6 | 201381 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1412.3K | $0.2K | 0.011% | -$32.4K | — | 6 → 5 | — | ok | 13.6 | 56117 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 2.6 | 20549 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.8K/yr | $297.8K | $0.0K | 0.000% | $0.0K | $55.3K: infeasible | 0 → 0 | — | ok | 2.9 | 28002 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 0 → 0 | — | ok | 1.3 | 10997 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | $0.0K | 0.000% | -$13.6K | — | 4 → 4 | — | ok | 36.9 | 190970 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.7K/yr | $11.9K | $2.9K | 23.998% | — | $109.2K: infeasible | 4 → 4 | — | ok | 9.5 | 45163 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $124.9K | $0.1K | 0.057% | -$8.0K | age 60: infeasible | 7 → 7 | — | ok | 10.5 | 87735 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | $0.0K | 0.000% | -$17.5K | — | 14 → 14 | — | ok | 69.6 | 239965 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $102.1K/yr | $4.9K | $0.0K | 0.000% | — | $102.6K: infeasible | 28 → 28 | — | ok | 28.5 | 91216 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $113.4K | $1.4K | 1.240% | -$9.3K | age 55: infeasible | 34 → 34 | — | ok | 22.7 | 138627 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | $0.0K | 0.000% | -$27.5K | — | 26 → 26 | — | ok | 55.7 | 253574 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.7K/yr | $500.0K | $0.0K | 0.000% | -$26.6K | $86.2K: infeasible | 7 → 7 | — | ok | 23.9 | 182642 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 4.1 | 28813 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $64.2K/yr | $500.2K | $0.0K | 0.000% | -$1.5K | $64.7K: infeasible | 0 → 0 | — | ok | 10.1 | 91851 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 0 → 0 | — | ok | 1.7 | 13166 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | $0.0K | 0.000% | -$0.6K | — | 7 → 7 | — | ok | 25.4 | 74574 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.4K/yr | $500.0K | $0.0K | 0.000% | $0.0K | $109.9K: infeasible | 7 → 7 | — | ok | 15.0 | 63813 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $695.4K | $0.0K | 0.000% | -$1.1K | — | 4 → 4 | — | ok | 4.3 | 27044 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 10.6 | 64417 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $81.1K/yr | $5.0K | $0.0K | 0.442% | — | $81.6K: infeasible | 7 → 7 | — | ok | 50.7 | 363573 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 10 → 10 | — | ok | 9.0 | 52143 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5210.2K | $5210.2K | $0.4K | 0.008% | -$110.2K | — | 7 → 5 | — | ok | 75.9 | 170586 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.5K/yr | $518.4K | $1.4K | 0.268% | -$99.2K | $145.0K: infeasible | 3 → 4 | — | ok | 23.8 | 73078 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2314.1K | $0.3K | 0.014% | -$163.3K | — | 5 → 5 | — | ok | 21.5 | 79595 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.2K | $1266.2K | $0.2K | 0.015% | -$27.8K | — | 11 → 11 | — | ok | 50.5 | 235301 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $96.1K/yr | $300.3K | $2.0K | 0.662% | -$34.4K | $96.6K: infeasible | 9 → 7 | — | ok | 11.2 | 58554 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $185.2K | $1.5K | 0.799% | -$23.8K | age 52: infeasible | 13 → 13 | — | ok | 10.9 | 66937 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 15 → 15 | — | ok | 4.2 | 43934 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $60.1K/yr | $500.0K | $0.0K | 0.000% | -$10.0K | $60.6K: infeasible | 27 → 27 | — | ok | 8.1 | 112953 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 15 → 15 | — | ok | 3.4 | 37440 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | — | ok | 3.0 | 28848 |
| M-owned · max-sustainable-spending | $122.9K/yr | $2.9K | $0.0K | 0.060% | — | $123.4K: infeasible | 3 → 24 | — | ok | 7.6 | 48192 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | $0.0K | 0.000% | -$0.0K | — | 0 → 0 | — | ok | 20.7 | 104553 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $102.0K/yr | $13.7K | $0.3K | 1.971% | — | $102.5K: infeasible | 15 → 12 | — | ok | 20.3 | 43187 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2895.1K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 5.0 | 25575 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | $0.0K | 0.000% | -$1.2K | — | 16 → 16 | — | ok | 33.7 | 182743 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $79.1K/yr | $350.1K | $0.0K | 0.002% | -$5.8K | $79.6K: infeasible | 20 → 20 | — | ok | 26.9 | 230747 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $634.4K | $0.0K | 0.000% | -$2.0K | — | 0 → 0 | — | ok | 10.1 | 96556 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | $0.0K | 0.000% | -$1.5K | — | 0 → 0 | — | ok | 6.5 | 120462 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.6K/yr | $350.1K | $0.0K | 0.000% | -$2.5K | $74.1K: infeasible | 0 → 0 | — | ok | 8.3 | 143650 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.9K | $207.9K | $0.0K | 0.014% | -$4.1K | — | 22 → 22 | — | ok | 10.3 | 112888 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.7K/yr | $350.0K | $0.0K | 0.009% | -$4.0K | $51.2K: infeasible | 0 → 0 | — | ok | 6.1 | 37880 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 8 → 8 | — | ok | 4.8 | 38112 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $42.9K/yr | $6.8K | $0.0K | 0.000% | — | $43.4K: infeasible | 33 → 33 | — | ok | 32.1 | 69779 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 8 → 8 | — | ok | 3.6 | 29150 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 8.1 | 61279 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $57.1K/yr | $197.5K | $0.0K | 0.004% | -$10.3K | $57.6K: infeasible | 32 → 32 | — | ok | 32.7 | 236026 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | $0.0K | 0.000% | — | age 59: infeasible | 14 → 14 | — | ok | 6.4 | 48529 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | $0.0K | 0.000% | -$14.7K | — | 0 → 0 | — | ok | 45.3 | 100411 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.6K/yr | $4.9K | $0.3K | 5.286% | -$4.6K | $90.1K: infeasible | 13 → 13 | — | ok | 27.2 | 37201 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 11 → 11 | — | ok | 2.3 | 30336 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.6K/yr | $0.0K | $0.0K | 0.000% | — | $36.1K: infeasible | 0 → 0 | — | ok | 6.3 | 94020 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.5K | $4347.5K | $0.0K | 0.000% | -$26.7K | — | 3 → 3 | — | ok | 43.9 | 102505 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.5K/yr | $368.3K | $0.0K | 0.000% | -$26.6K | $103.0K: infeasible | 13 → 13 | — | ok | 28.4 | 73449 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2667.6K | $0.0K | 0.000% | -$20.8K | — | 2 → 2 | — | ok | 4.8 | 33590 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | $0.0K | 0.000% | -$2.1K | — | 0 → 0 | — | ok | 27.8 | 82891 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.3K/yr | $1.5K | $0.1K | 9.324% | — | $104.8K: infeasible | 16 → 16 | — | ok | 16.9 | 42566 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $543.7K | $0.0K | 0.000% | -$30.2K | — | 8 → 8 | — | ok | 9.7 | 66414 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | $0.0K | 0.000% | -$18.6K | — | 0 → 0 | — | ok | 29.0 | 95512 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.3K/yr | $375.0K | $1.5K | 0.410% | -$7.1K | $115.8K: infeasible | 7 → 7 | — | ok | 26.0 | 60934 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $9.3K | $9.3K | $0.0K | 0.343% | -$4.5K | — | 0 → 0 | — | ok | 27.0 | 63846 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K/yr | $17.2K | $0.8K | 4.606% | -$1.4K | $85.4K: infeasible | 14 → 15 | — | ok | 11.8 | 35651 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $9.1K | $0.0K | 0.153% | -$4.2K | age 49: infeasible | 0 → 0 | — | ok | 8.3 | 28400 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 34 → 34 | — | ok | 16.2 | 87265 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $77.5K/yr | $34.7K | $0.2K | 0.587% | — | $78.0K: infeasible | 44 → 47 | — | ok | 49.1 | 110454 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 14 → 14 | — | ok | 13.2 | 71081 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $591.1K | $591.1K | $0.1K | 0.016% | -$9.9K | — | 23 → 21 | — | ok | 54.2 | 236399 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.6K/yr | $510.1K | $0.0K | 0.005% | -$19.6K | $87.1K: infeasible | 26 → 25 | — | ok | 36.5 | 213981 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $157.1K | $0.1K | 0.091% | -$39.4K | age 62: infeasible | 23 → 23 | — | ok | 15.3 | 90437 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | $0.0K | 0.000% | -$18.0K | — | 1 → 1 | — | ok | 33.9 | 173322 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.9K/yr | $500.1K | $0.0K | 0.000% | -$11.4K | $102.4K: infeasible | 0 → 0 | — | ok | 14.1 | 98232 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $108.5K | $0.2K | 0.226% | -$12.2K | age 52: infeasible | 12 → 13 | — | ok | 13.8 | 84825 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | $0.0K | 0.000% | -$5.4K | — | 3 → 3 | — | ok | 48.3 | 126731 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.1K/yr | $528.3K | $0.3K | 0.055% | -$92.7K | $137.6K: infeasible | 30 → 1 | — | ok | 35.2 | 216050 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | $0.0K | 0.001% | -$38.6K | — | 1 → 1 | — | ok | 76.5 | 391884 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $117.1K/yr | $0.2K | $0.0K | 0.000% | — | $117.6K: infeasible | 36 → 36 | — | ok | 11.0 | 69627 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 5 → 5 | — | ok | 7.1 | 50036 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.3K/yr | $500.2K | $0.0K | 0.000% | -$4.4K | $33.8K: infeasible | 18 → 18 | — | ok | 36.4 | 265135 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 5 → 5 | — | ok | 5.5 | 37475 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6296.6K | $6296.6K | $0.0K | 0.000% | -$102.3K | — | 3 → 3 | — | ok | 91.6 | 168697 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $150.8K/yr | $500.9K | $6.0K | 1.192% | -$110.3K | $151.3K: infeasible | 19 → 19 | — | ok | 46.9 | 73456 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3432.5K | $7.1K | 0.206% | -$148.1K | — | 33 → 35 | — | ok | 29.1 | 82900 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 5 → 5 | — | ok | 7.8 | 59890 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.3K/yr | $0.1K | $0.0K | 0.000% | — | $99.8K: infeasible | 10 → 10 | — | ok | 18.8 | 142751 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 12.3 | 76851 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.3K/yr | $298.1K | $2.4K | 0.818% | -$79.0K | $76.8K: infeasible | 39 → 24 | — | ok | 136.5 | 431117 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 17 → 17 | — | ok | 10.7 | 66583 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6439.9K | $6439.9K | $0.2K | 0.004% | $0.2K | — | 22 → 21 | — | ok | 66.3 | 118803 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $123.8K/yr | $946.5K | $0.0K | 0.001% | $121.9K | $124.3K: infeasible | 8 → 8 | — | ok | 65.4 | 120350 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 47 | $3683.8K | $2.1K | 0.056% | -$41.4K | age 46: infeasible | 19 → 19 | — | ok | 29.2 | 76715 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $45.1K | $45.1K | $2.0K | 4.332% | — | — | 35 → 35 | — | ok | 36.8 | 73787 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $76.6K/yr | $500.5K | $0.0K | 0.001% | -$45.8K | $77.1K: infeasible | 31 → 31 | — | ok | 37.9 | 70796 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $45.1K | $1.9K | 4.299% | — | age 54: infeasible | 35 → 35 | — | ok | 22.2 | 57011 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6787.0K | $6787.0K | $10.9K | 0.161% | -$296.1K | — | 26 → 0 | — | ok | 87.8 | 168580 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.9K/yr | $500.4K | $0.2K | 0.035% | -$94.1K | $144.4K: infeasible | 38 → 19 | — | ok | 52.4 | 96394 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3643.4K | $0.7K | 0.020% | -$349.3K | — | 36 → 36 | — | ok | 36.7 | 117326 |
| N · max-end-balance | $1271.3K | $1271.3K | $0.1K | 0.007% | -$58.1K | — | 18 → 17 | — | ok | 100.1 | 473320 |
| N · max-sustainable-spending | $119.5K/yr | $16.3K | $0.0K | 0.238% | — | $120.0K: infeasible | 26 → 25 | — | ok | 36.4 | 144018 |
| N-owned · max-end-balance | $1382.3K | $1382.3K | $0.0K | 0.000% | -$169.1K | — | 14 → 14 | — | ok | 103.2 | 474476 |
| N-owned · max-sustainable-spending | $121.2K/yr | $4.0K | $0.0K | 0.025% | — | $121.7K: infeasible | 26 → 26 | — | ok | 16.5 | 99782 |
| O · max-end-balance | $4398.8K | $4398.8K | $0.0K | 0.000% | -$36.1K | — | 13 → 13 | — | ok | 49.8 | 276837 |
| O · max-sustainable-spending | $212.0K/yr | $3.2K | $0.0K | 0.113% | — | $212.6K: infeasible | 21 → 21 | — | ok | 15.1 | 67716 |
| O · min-retirement-age | age 58 | $296.7K | $0.0K | 0.000% | -$94.6K | age 57: infeasible | 33 → 33 | — | ok | 41.9 | 210936 |
| O-owned · max-end-balance | $4416.5K | $4416.5K | $0.0K | 0.000% | -$53.8K | — | 16 → 16 | — | ok | 50.2 | 278284 |
| O-owned · max-sustainable-spending | $212.0K/yr | $3.2K | $0.0K | 0.113% | — | $212.6K: infeasible | 21 → 21 | — | ok | 15.1 | 67715 |
| O-owned · min-retirement-age | age 58 | $333.9K | $0.0K | 0.000% | -$131.8K | age 57: infeasible | 36 → 36 | — | ok | 20.3 | 126156 |
| P · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 4.5 | 41426 |
| P · max-sustainable-spending | $98.4K/yr | $0.4K | $0.3K | 96.735% | — | $98.9K: infeasible | 32 → 30 | — | ok | 31.8 | 142808 |
| P · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 14 → 14 | — | ok | 4.9 | 45608 |
| P-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 4.7 | 41426 |
| P-owned · max-sustainable-spending | $99.2K/yr | $1.2K | $0.0K | 0.177% | — | $99.7K: infeasible | 27 → 27 | — | ok | 15.8 | 89885 |
| P-owned · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 10 → 10 | — | ok | 3.4 | 30757 |
| Q · max-end-balance | $3114.8K | $3114.8K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 56.3 | 72669 |
| Q · max-sustainable-spending | $221.3K/yr | $7.3K | $0.0K | 0.073% | — | $221.9K: infeasible | 21 → 21 | — | ok | 35.8 | 220226 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | $0.0K | 0.000% | -$83.8K | — | 2 → 2 | — | ok | 54.1 | 73702 |
| Q-owned · max-sustainable-spending | $221.8K/yr | $0.8K | $0.0K | 0.406% | — | $222.4K: infeasible | 20 → 20 | — | ok | 19.7 | 115748 |
| R · max-end-balance | $1941.2K | $1941.2K | $0.0K | 0.001% | -$61.8K | — | 10 → 10 | — | ok | 179.1 | 502189 |
| R · max-sustainable-spending | $107.4K/yr | $44.7K | $0.9K | 1.917% | — | $107.9K: infeasible | 6 → 6 | — | ok | 38.7 | 107228 |
| R-owned · max-end-balance | $2150.2K | $2150.2K | $2.6K | 0.123% | -$270.8K | — | 30 → 29 | — | ok | 186.3 | 503502 |
| R-owned · max-sustainable-spending | $108.6K/yr | $76.5K | $1.7K | 2.171% | — | $109.1K: infeasible | 28 → 24 | — | ok | 21.3 | 79781 |
| S · max-end-balance | $3023.3K | $3023.3K | $0.0K | 0.002% | -$14.3K | — | 13 → 13 | — | ok | 92.2 | 409006 |
| S · max-sustainable-spending | $122.4K/yr | $100.4K | $0.1K | 0.114% | -$26.3K | $122.9K: infeasible | 24 → 24 | — | ok | 54.0 | 195555 |
| S-owned · max-end-balance | $3259.2K | $3259.2K | $0.5K | 0.016% | -$250.2K | — | 37 → 37 | — | ok | 94.0 | 410343 |
| S-owned · max-sustainable-spending | $123.4K/yr | $101.7K | $3.2K | 3.183% | — | $123.9K: infeasible | 34 → 35 | — | ok | 33.3 | 148863 |
| T · max-end-balance | $1062.3K | $1062.3K | $0.1K | 0.013% | -$78.6K | — | 18 → 18 | — | ok | 56.6 | 359479 |
| T · max-sustainable-spending | $265.2K/yr | $17.5K | $0.3K | 1.820% | — | $265.9K: infeasible | 20 → 17 | — | ok | 79.5 | 497147 |
| T-owned · max-end-balance | $1153.4K | $1153.4K | $0.5K | 0.039% | -$169.7K | — | 0 → 0 | — | ok | 58.2 | 359948 |
| T-owned · max-sustainable-spending | $269.3K/yr | $5.0K | $0.0K | 0.279% | — | $270.0K: infeasible | 24 → 24 | — | ok | 55.7 | 359131 |
| X-fireopt-2026-05-29 · max-end-balance | $5062.9K | $5062.9K | $0.0K | 0.000% | -$88.9K | — | 6 → 6 | — | ok | 165.6 | 558983 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $193.7K/yr | $393.3K | $18.9K | 4.816% | — | $194.2K: infeasible | 6 → 3 | — | ok | 78.8 | 246343 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $555.3K | $0.3K | 0.062% | -$29.6K | age 54: infeasible | 37 → 37 | — | ok | 26.4 | 101757 |
| X-fireopt-optimized · max-end-balance | $12801.5K | $12801.5K | $0.1K | 0.001% | -$52.1K | — | 11 → 10 | — | ok | 91.7 | 373660 |
| X-fireopt-optimized · max-sustainable-spending | $227.1K/yr | $256.7K | $17.4K | 6.771% | -$83.7K | $227.6K: infeasible | 12 → 12 | — | ok | 62.2 | 173996 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2729.4K | $0.1K | 0.003% | -$99.3K | age 53: infeasible | 40 → 40 | — | ok | 39.3 | 127078 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2851.4K | $2851.4K | $0.0K | 0.002% | -$87.6K | — | 0 → 0 | — | ok | 114.7 | 388785 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $181.1K/yr | $1.6K | $0.0K | 1.802% | — | $181.6K: infeasible | 44 → 44 | — | ok | 27.7 | 105537 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $407.7K | $0.0K | 0.008% | -$208.0K | age 55: infeasible | 1 → 1 | — | ok | 28.8 | 115317 |
| Z58 · max-end-balance | $598.2K | $598.2K | $0.3K | 0.058% | -$10.3K | — | 9 → 6 | — | ok | 16.5 | 171557 |
| Z58 · max-sustainable-spending | $122.5K/yr | $0.3K | $0.0K | 0.000% | — | $123.0K: infeasible | 29 → 29 | — | ok | 52.9 | 239766 |
| Z65 · max-end-balance | $1134.7K | $1134.7K | $0.0K | 0.000% | -$11.5K | — | 11 → 11 | — | ok | 39.0 | 131462 |
| Z65 · max-sustainable-spending | $150.6K/yr | $2.6K | $0.0K | 0.000% | — | $151.1K: infeasible | 25 → 25 | — | ok | 31.5 | 219795 |
| Z65 · min-retirement-age | age 58 | $598.5K | $0.0K | 0.003% | -$10.7K | — | 7 → 7 | — | ok | 8.5 | 102381 |
