# Scorecard — v2, full set

Generated 2026-12-17 04:16 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 58.5s, p95 232.9s, total 20341s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 244 | 28 |  |
| G5 Floor | ❌ | 152 | 3 |  |
| G6 Start independence | ❌ | 244 | 41 |  |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- A · min-retirement-age: gap $4.0K (9.208%) > $0.1K
- A-owned · min-retirement-age: gap $3.2K (6.961%) > $0.1K
- C-owned · min-retirement-age: gap $3.2K (7.774%) > $0.1K
- D-owned · min-retirement-age: gap $5.3K (0.207%) > $0.3K
- G-owned · min-retirement-age: gap $0.4K (0.065%) > $0.1K
- H · min-retirement-age: gap $0.4K (0.190%) > $0.1K
- K-owned · max-end-balance: gap $0.2K (0.012%) > $0.2K
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: gap $62.8K (1.063%) > $0.6K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: gap $84.9K (1.091%) > $0.8K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: gap $0.3K (0.029%) > $0.1K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: gap $0.6K (0.061%) > $0.1K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age: gap $0.3K (0.217%) > $0.1K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: gap $0.1K (0.081%) > $0.1K
- M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance: gap $0.2K (1.219%) > $0.1K
- M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age: gap $0.2K (1.219%) > $0.1K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance: gap $0.5K (0.086%) > $0.1K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: gap $3.3K (0.098%) > $0.3K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: gap $2.0K (3.399%) > $0.1K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age: gap $2.5K (4.462%) > $0.1K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: gap $8.2K (0.123%) > $0.7K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age: gap $0.4K (0.011%) > $0.4K
- N · max-end-balance: gap $0.1K (0.010%) > $0.1K
- R · max-end-balance: gap $0.2K (0.011%) > $0.2K
- R-owned · max-end-balance: gap $3.3K (0.154%) > $0.2K
- T · max-end-balance: gap $0.1K (0.013%) > $0.1K
- X-fireopt-2026-05-29 · min-retirement-age: gap $0.1K (0.022%) > $0.1K
- X-fireopt-optimized · min-retirement-age: gap $1.6K (0.059%) > $0.3K
- Z58 · max-end-balance: gap $0.3K (0.058%) > $0.1K

**G5 Floor**

- F · max-end-balance: floor beats result by $0.0K
- F · max-sustainable-spending: floor beats result by $0.0K
- F · min-retirement-age: floor beats result by $0.0K

**G6 Start independence**

- A · min-retirement-age: start beats shipped: v1 +$8.4K, even +$3.3K
- A-owned · max-end-balance: start beats shipped: v1 +$0.3K, even +$0.6K
- A-owned · min-retirement-age: start beats shipped: v1 +$9.4K
- C · max-sustainable-spending: start beats shipped: v1 spend +$0.8K, even spend +$0.6K
- C-owned · min-retirement-age: start beats shipped: even +$3.9K, pretax +$1.4K
- D-owned · min-retirement-age: start beats shipped: v1 +$5.1K, even +$1.5K, pretax +$1.5K
- F-owned · max-end-balance: start beats shipped: v1 +$1.6K, even +$4.8K
- G-owned · min-retirement-age: start beats shipped: v1 +$2.9K, even +$2.9K, pretax +$0.7K
- H · min-retirement-age: start beats shipped: v1 +$0.4K
- H-owned · max-end-balance: start beats shipped: v1 +$3.6K, pretax +$3.6K
- H-owned · min-retirement-age: start beats shipped: v1 +$0.7K, pretax +$1.5K
- J · min-retirement-age: start beats shipped: v1 +$0.8K, even +$0.9K, pretax +$1.0K
- K-owned · max-end-balance: start beats shipped: v1 +$0.8K, even +$0.4K, pretax +$1.5K
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: start beats shipped: v1 +$7.8K, pretax +$7.6K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: start beats shipped: v1 +$14.2K, even +$14.2K, pretax +$14.2K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: start beats shipped: v1 +$4.9K, even +$0.2K, pretax +$4.9K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: start beats shipped: v1 spend +$0.9K, even spend +$1.1K, pretax spend +$0.8K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: start beats shipped: even +$1.4K, pretax +$1.5K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$0.3K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age: start beats shipped: pretax +$0.9K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$6.5K, even +$1.0K
- M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending: start beats shipped: v1 spend +$0.6K
- M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: start beats shipped: v1 spend +$0.6K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance: start beats shipped: even +$0.6K, pretax +$1.5K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$52.1K, even +$31.3K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: start beats shipped: v1 spend +$2.1K, even spend +$1.1K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: start beats shipped: v1 +$0.1K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: start beats shipped: v1 +$7.3K, pretax +$5.1K
- N · max-end-balance: start beats shipped: v1 +$0.4K
- N-owned · max-end-balance: start beats shipped: v1 +$0.4K, even +$0.2K, pretax +$0.5K
- O · min-retirement-age: start beats shipped: even +$0.2K
- O-owned · min-retirement-age: start beats shipped: v1 +$2.8K, even +$2.2K
- R-owned · max-end-balance: start beats shipped: v1 +$1.2K
- S-owned · max-end-balance: start beats shipped: v1 +$0.3K
- S-owned · max-sustainable-spending: start beats shipped: v1 spend +$0.7K, even spend +$0.6K
- T · max-end-balance: start beats shipped: v1 +$0.3K
- X-fireopt-2026-05-29 · max-sustainable-spending: start beats shipped: even spend +$0.6K, pretax spend +$0.6K
- X-fireopt-2026-05-29 · min-retirement-age: start beats shipped: v1 +$2.5K, pretax +$2.2K
- X-fireopt-optimized · min-retirement-age: start beats shipped: v1 +$21.8K, even +$13.9K
- X-retirement-optimizer-2026-07-31 · max-end-balance: start beats shipped: v1 +$1.3K, even +$1.7K, pretax +$1.4K
- … 1 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2290.2K | $2290.2K | $0.0K | 0.000% | -$37.4K | — | 15 → 15 | — | ok | 212.2 | 316756 |
| A · max-sustainable-spending | $178.1K/yr | $3.8K | $1.3K | 34.615% | — | $178.6K: infeasible | 21 → 24 | — | ok | 95.2 | 165874 |
| A · min-retirement-age | age 61 | $43.2K | $4.0K | 9.208% | — | age 60: infeasible | 32 → 32 | — | ok | 103.4 | 192393 |
| A-owned · max-end-balance | $2300.9K | $2300.9K | $0.0K | 0.000% | -$48.1K | — | 15 → 16 | — | ok | 183.7 | 317919 |
| A-owned · max-sustainable-spending | $178.2K/yr | $0.9K | $0.0K | 3.107% | — | $178.7K: infeasible | 23 → 17 | — | ok | 56.0 | 103815 |
| A-owned · min-retirement-age | age 61 | $46.1K | $3.2K | 6.961% | — | age 60: infeasible | 10 → 10 | — | ok | 35.3 | 76282 |
| B · max-end-balance | $5518.2K | $5518.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 196.6 | 294348 |
| B · max-sustainable-spending | $171.1K/yr | $7.9K | $3.3K | 41.864% | — | $171.6K: infeasible | 28 → 28 | — | ok | 115.4 | 103941 |
| B · min-retirement-age | age 55 | $2434.0K | $0.0K | 0.000% | -$17.8K | age 54: infeasible | 16 → 16 | — | ok | 94.4 | 151567 |
| B-owned · max-end-balance | $5687.2K | $5687.2K | $0.0K | 0.001% | -$169.0K | — | 19 → 19 | — | ok | 214.4 | 295923 |
| B-owned · max-sustainable-spending | $171.6K/yr | $0.1K | $0.0K | 0.000% | — | $172.1K: infeasible | 28 → 28 | — | ok | 61.2 | 66724 |
| B-owned · min-retirement-age | age 55 | $2617.3K | $0.0K | 0.000% | -$201.0K | age 54: infeasible | 38 → 38 | — | ok | 62.6 | 114410 |
| C · max-end-balance | $5431.5K | $5431.5K | $0.0K | 0.000% | -$12.5K | — | 14 → 14 | — | ok | 171.8 | 154620 |
| C · max-sustainable-spending | $227.6K/yr | $20.7K | $18.8K | 90.880% | — | $228.1K: infeasible | 27 → 27 | — | ok | 74.4 | 99880 |
| C · min-retirement-age | age 57 | $674.5K | $0.0K | 0.000% | -$117.2K | age 56: infeasible | 27 → 27 | — | ok | 61.9 | 93354 |
| C-owned · max-end-balance | $5477.5K | $5477.5K | $0.0K | 0.000% | -$58.4K | — | 19 → 19 | — | ok | 212.4 | 271956 |
| C-owned · max-sustainable-spending | $228.9K/yr | $1.0K | $0.0K | 0.181% | — | $229.5K: infeasible | 27 → 27 | — | ok | 52.9 | 79348 |
| C-owned · min-retirement-age | age 56 | $41.3K | $3.2K | 7.774% | — | age 55: infeasible | 36 → 5 | — | ok | 106.6 | 190171 |
| D · max-end-balance | $5564.0K | $5564.0K | $0.0K | 0.000% | -$80.2K | — | 11 → 11 | — | ok | 152.5 | 276029 |
| D · max-sustainable-spending | $93.9K/yr | $0.0K | $0.0K | 0.000% | — | $94.4K: infeasible | 33 → 33 | — | ok | 67.5 | 110567 |
| D · min-retirement-age | age 41 | $2231.8K | $0.0K | 0.000% | -$42.6K | — | 11 → 11 | — | ok | 43.4 | 140526 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | $0.0K | 0.000% | -$619.0K | — | 35 → 35 | — | ok | 149.8 | 277408 |
| D-owned · max-sustainable-spending | $94.1K/yr | $24.4K | $3.5K | 14.205% | — | $94.6K: infeasible | 37 → 36 | — | ok | 68.2 | 79961 |
| D-owned · min-retirement-age | age 41 | $2556.7K | $5.3K | 0.207% | -$367.5K | — | 2 → 2 | — | ok | 30.3 | 102009 |
| E · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 3.7 | 8799 |
| E · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | — | ok | 2.6 | 11268 |
| E · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | — | ok | 1.9 | 8501 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 1.2 | 8799 |
| E-owned · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | — | ok | 2.4 | 11267 |
| E-owned · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | — | ok | 1.8 | 8500 |
| F · max-end-balance | $6740.3K | $6740.3K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 24.4 | 9966 |
| F · max-sustainable-spending | $251.5K/yr | $16.9K | $0.0K | 0.000% | $0.0K | $252.2K: infeasible | 0 → 0 | — | ok | 33.7 | 9847 |
| F · min-retirement-age | age 59 | $3679.4K | $0.0K | 0.000% | $0.0K | age 58: infeasible | 0 → 0 | — | ok | 11.0 | 7808 |
| F-owned · max-end-balance | $7016.8K | $7016.8K | $0.0K | 0.000% | -$276.5K | — | 13 → 13 | — | ok | 152.3 | 216228 |
| F-owned · max-sustainable-spending | $253.4K/yr | $6.0K | $0.0K | 0.000% | — | $254.0K: infeasible | 29 → 29 | — | ok | 36.9 | 52673 |
| F-owned · min-retirement-age | age 59 | $3890.4K | $0.0K | 0.000% | -$211.0K | age 58: infeasible | 31 → 31 | — | ok | 32.0 | 77103 |
| G · max-end-balance | $6138.5K | $6138.5K | $0.0K | 0.000% | -$25.8K | — | 0 → 0 | — | ok | 113.6 | 92412 |
| G · max-sustainable-spending | $235.0K/yr | $31.0K | $0.0K | 0.004% | — | $235.5K: infeasible | 23 → 23 | — | ok | 60.2 | 40580 |
| G · min-retirement-age | age 56 | $598.5K | $0.0K | 0.000% | -$151.5K | age 55: infeasible | 33 → 33 | — | ok | 59.7 | 90558 |
| G-owned · max-end-balance | $6140.1K | $6140.1K | $0.0K | 0.000% | -$23.8K | — | 10 → 10 | — | ok | 155.2 | 217619 |
| G-owned · max-sustainable-spending | $235.9K/yr | $23.6K | $0.0K | 0.185% | — | $236.5K: infeasible | 25 → 24 | — | ok | 55.1 | 68768 |
| G-owned · min-retirement-age | age 56 | $687.0K | $0.4K | 0.065% | -$240.0K | age 55: infeasible | 0 → 0 | — | ok | 76.7 | 118076 |
| H · max-end-balance | $2830.5K | $2830.5K | $0.0K | 0.000% | -$32.8K | — | 19 → 19 | — | ok | 213.2 | 350269 |
| H · max-sustainable-spending | $192.0K/yr | $2.9K | $0.0K | 0.327% | — | $192.5K: infeasible | 23 → 23 | — | ok | 44.9 | 111294 |
| H · min-retirement-age | age 60 | $235.2K | $0.4K | 0.190% | -$65.3K | age 59: infeasible | 19 → 19 | — | ok | 111.6 | 175564 |
| H-owned · max-end-balance | $2844.5K | $2844.5K | $0.0K | 0.000% | -$46.8K | — | 9 → 9 | — | ok | 210.3 | 351317 |
| H-owned · max-sustainable-spending | $192.3K/yr | $0.0K | $0.0K | 0.000% | — | $192.8K: infeasible | 25 → 25 | — | ok | 29.0 | 56961 |
| H-owned · min-retirement-age | age 60 | $246.2K | $0.0K | 0.006% | -$76.3K | age 59: infeasible | 8 → 8 | — | ok | 56.0 | 106409 |
| I · max-end-balance | $2393.3K | $2393.3K | $0.0K | 0.000% | -$27.3K | — | 16 → 16 | — | ok | 265.6 | 278668 |
| I · max-sustainable-spending | $179.6K/yr | $11.9K | $1.2K | 10.007% | — | $180.1K: infeasible | 23 → 23 | — | ok | 63.3 | 100975 |
| I · min-retirement-age | age 61 | $162.5K | $0.0K | 0.000% | -$66.4K | age 60: infeasible | 0 → 0 | — | ok | 105.6 | 162371 |
| I-owned · max-end-balance | $2402.3K | $2402.3K | $0.0K | 0.000% | -$36.3K | — | 0 → 0 | — | ok | 122.2 | 279526 |
| I-owned · max-sustainable-spending | $179.8K/yr | $0.7K | $0.0K | 0.531% | — | $180.3K: infeasible | 23 → 23 | — | ok | 37.9 | 65986 |
| I-owned · min-retirement-age | age 61 | $168.7K | $0.0K | 0.000% | -$72.6K | age 60: infeasible | 32 → 32 | — | ok | 61.9 | 99264 |
| J · max-end-balance | $11408.9K | $11408.9K | $0.0K | 0.000% | -$58.1K | — | 23 → 23 | — | ok | 240.5 | 484566 |
| J · max-sustainable-spending | $254.3K/yr | $0.0K | $0.0K | 0.000% | — | $254.9K: infeasible | 31 → 31 | — | ok | 131.8 | 156201 |
| J · min-retirement-age | age 52 | $7240.5K | $0.0K | 0.000% | -$21.5K | — | 19 → 19 | — | ok | 117.8 | 188534 |
| J-owned · max-end-balance | $11629.8K | $11629.8K | $0.0K | 0.000% | -$278.9K | — | 20 → 20 | — | ok | 370.1 | 485502 |
| J-owned · max-sustainable-spending | $255.1K/yr | $1.9K | $1.3K | 68.520% | — | $255.7K: infeasible | 37 → 30 | — | ok | 77.6 | 107292 |
| J-owned · min-retirement-age | age 52 | $8017.8K | $0.0K | 0.000% | -$798.8K | — | 22 → 21 | — | ok | 25.1 | 109676 |
| K · max-end-balance | $1313.7K | $1313.7K | $0.0K | 0.001% | -$23.9K | — | 0 → 0 | — | ok | 218.2 | 446235 |
| K · max-sustainable-spending | $168.5K/yr | $0.6K | $0.0K | 2.092% | — | $169.0K: infeasible | 6 → 6 | — | ok | 116.2 | 102216 |
| K · min-retirement-age | age 58 | $915.9K | $0.0K | 0.000% | -$23.6K | — | 0 → 0 | — | ok | 43.7 | 151764 |
| K-owned · max-end-balance | $1727.7K | $1727.7K | $0.2K | 0.012% | -$437.9K | — | 32 → 32 | — | ok | 207.3 | 447599 |
| K-owned · max-sustainable-spending | $177.2K/yr | $15.9K | $4.4K | 27.988% | — | $177.7K: infeasible | 31 → 30 | — | ok | 74.1 | 75886 |
| K-owned · min-retirement-age | age 58 | $1319.1K | $0.0K | 0.002% | -$426.8K | — | 32 → 32 | — | ok | 43.7 | 107569 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 10.1 | 27808 |
| L · max-sustainable-spending | $127.9K/yr | $0.4K | $2.9K | 686.932% | — | $128.4K: infeasible | 9 → 9 | — | ok | 24.6 | 63198 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 17 → 17 | — | ok | 14.6 | 31453 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 10.0 | 27808 |
| L-owned · max-sustainable-spending | $130.3K/yr | $0.0K | $0.0K | 0.000% | — | $130.8K: infeasible | 24 → 24 | — | ok | 11.1 | 40266 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | — | ok | 7.8 | 22073 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | — | ok | 10.5 | 28830 |
| M · max-sustainable-spending | $121.5K/yr | $0.7K | $0.1K | 14.413% | — | $122.0K: infeasible | 15 → 15 | — | ok | 64.9 | 77380 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 12.7 | 25036 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.2K/yr | $18.5K | $0.0K | 0.000% | -$1.1K | $65.7K: infeasible | 33 → 33 | — | ok | 10.4 | 28275 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 0 → 0 | — | ok | 6.7 | 13910 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $5910.1K | $5910.1K | $62.8K | 1.063% | -$40.6K | — | 6 → 0 | — | ok | 232.4 | 326254 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $164.5K/yr | $523.3K | $0.2K | 0.035% | -$194.2K | $165.0K: infeasible | 27 → 14 | — | ok | 263.8 | 458600 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3011.9K | $0.0K | 0.001% | -$206.6K | — | 9 → 0 | — | ok | 58.9 | 115246 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7777.3K | $7777.3K | $84.9K | 1.091% | -$59.8K | — | 14 → 15 | — | ok | 104.1 | 179536 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.3K/yr | $508.3K | $3.8K | 0.755% | -$180.8K | $163.8K: infeasible | 20 → 20 | — | ok | 38.3 | 73580 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4917.8K | $0.0K | 0.000% | -$203.3K | — | 19 → 19 | — | ok | 31.8 | 124893 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1146.3K | $1146.3K | $0.3K | 0.029% | -$14.6K | — | 11 → 11 | — | ok | 83.8 | 292149 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.6K/yr | $0.5K | $0.0K | 8.945% | — | $118.1K: infeasible | 17 → 16 | — | ok | 220.3 | 413219 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $531.1K | $0.0K | 0.001% | -$24.5K | — | 0 → 0 | — | ok | 16.4 | 101910 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2049.8K | $2049.8K | $0.1K | 0.005% | -$59.2K | — | 11 → 5 | — | ok | 119.8 | 249039 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $127.8K/yr | $18.8K | $2.5K | 13.065% | — | $128.3K: infeasible | 30 → 22 | — | ok | 32.3 | 95310 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $1007.7K | $0.6K | 0.061% | -$60.7K | — | 14 → 16 | — | ok | 35.3 | 114611 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1984.1K | $1984.1K | $0.0K | 0.001% | -$7.0K | — | 5 → 5 | — | ok | 120.6 | 186229 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.6K/yr | $507.4K | $0.0K | 0.003% | -$36.5K | $131.1K: infeasible | 10 → 10 | — | ok | 95.4 | 190576 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $949.3K | $0.0K | 0.000% | -$21.6K | — | 0 → 0 | — | ok | 24.5 | 69884 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1643.9K | $1643.9K | $0.0K | 0.000% | -$3.4K | — | 10 → 10 | — | ok | 43.4 | 163735 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $500.0K | $0.0K | 0.000% | -$18.4K | $127.9K: infeasible | 0 → 0 | — | ok | 34.3 | 95095 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $592.7K | $0.0K | 0.000% | -$7.6K | — | 11 → 11 | — | ok | 5.8 | 45222 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | $0.0K | 0.001% | -$15.9K | — | 28 → 27 | — | ok | 29.5 | 168635 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.3K/yr | $500.0K | $0.0K | 0.000% | -$5.4K | $142.8K: infeasible | 17 → 17 | — | ok | 43.1 | 228667 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1569.0K | $0.0K | 0.000% | -$6.9K | — | 0 → 0 | — | ok | 7.0 | 75871 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2244.3K | $2244.3K | $0.0K | 0.001% | -$17.3K | — | 6 → 5 | — | ok | 51.2 | 131566 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $119.1K/yr | $500.1K | $0.0K | 0.009% | -$27.5K | $119.6K: infeasible | 17 → 17 | — | ok | 41.6 | 105375 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.2K | $2443.2K | $0.2K | 0.006% | -$3.8K | — | 16 → 12 | — | ok | 103.1 | 127929 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.5K/yr | $507.8K | $0.2K | 0.033% | -$27.2K | $128.0K: infeasible | 14 → 14 | — | ok | 130.5 | 197892 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1410.6K | $0.1K | 0.004% | -$39.8K | — | 12 → 12 | — | ok | 42.2 | 64608 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 1 → 1 | — | ok | 4.8 | 21600 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.9K/yr | $298.1K | $0.0K | 0.000% | -$0.0K | $55.4K: infeasible | 0 → 0 | — | ok | 8.5 | 32535 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 1 → 1 | — | ok | 4.8 | 13345 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | $0.0K | 0.000% | -$13.6K | — | 4 → 4 | — | ok | 87.8 | 192565 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.7K/yr | $13.6K | $1.4K | 10.533% | — | $109.2K: infeasible | 13 → 13 | — | ok | 15.1 | 51093 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $128.6K | $0.3K | 0.217% | -$10.0K | age 60: infeasible | 8 → 8 | — | ok | 36.2 | 89707 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $606.6K | $606.6K | $0.0K | 0.000% | -$19.7K | — | 14 → 14 | — | ok | 160.4 | 228489 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $102.3K/yr | $0.2K | $0.0K | 0.000% | — | $102.8K: infeasible | 31 → 31 | — | ok | 40.0 | 94399 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $118.5K | $0.0K | 0.000% | -$15.9K | age 55: infeasible | 12 → 12 | — | ok | 73.7 | 125870 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | $0.0K | 0.000% | -$27.5K | — | 26 → 26 | — | ok | 120.1 | 248693 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.7K/yr | $500.0K | $0.0K | 0.000% | -$26.6K | $86.2K: infeasible | 7 → 7 | — | ok | 52.4 | 182828 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 6 → 6 | — | ok | 13.5 | 29777 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $64.5K/yr | $501.1K | $0.0K | 0.000% | -$70.3K | $65.0K: infeasible | 0 → 0 | — | ok | 25.4 | 89543 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 6 → 6 | — | ok | 7.6 | 15912 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | $0.0K | 0.001% | -$0.7K | — | 3 → 3 | — | ok | 60.3 | 77207 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.4K/yr | $501.4K | $0.0K | 0.000% | -$0.7K | $109.9K: infeasible | 3 → 3 | — | ok | 46.1 | 72842 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $695.4K | $0.0K | 0.000% | -$0.6K | — | 5 → 5 | — | ok | 19.8 | 50169 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 41.4 | 67146 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $81.1K/yr | $5.0K | $0.0K | 0.442% | — | $81.6K: infeasible | 7 → 7 | — | ok | 159.2 | 404494 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 10 → 10 | — | ok | 26.5 | 54872 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5215.5K | $5215.5K | $0.2K | 0.003% | -$108.9K | — | 0 → 0 | — | ok | 187.9 | 191728 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.8K/yr | $500.4K | $0.4K | 0.077% | -$97.0K | $145.3K: infeasible | 13 → 8 | — | ok | 45.6 | 80100 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2314.0K | $0.1K | 0.006% | -$176.5K | — | 3 → 3 | — | ok | 52.0 | 84378 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1219.9K | $1219.9K | $0.0K | 0.002% | -$44.0K | — | 11 → 11 | — | ok | 198.8 | 250301 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $95.6K/yr | $301.5K | $0.0K | 0.000% | -$46.5K | $96.1K: infeasible | 6 → 6 | — | ok | 28.9 | 59071 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $142.3K | $0.1K | 0.081% | -$48.0K | age 52: infeasible | 12 → 12 | — | ok | 29.3 | 51805 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 15 → 15 | — | ok | 12.9 | 48317 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $60.1K/yr | $500.0K | $0.0K | 0.000% | -$10.0K | $60.6K: infeasible | 27 → 27 | — | ok | 19.9 | 111334 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 15 → 15 | — | ok | 5.7 | 40337 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | — | ok | 9.9 | 28830 |
| M-owned · max-sustainable-spending | $123.0K/yr | $0.0K | $0.0K | 0.000% | — | $123.5K: infeasible | 24 → 24 | — | ok | 18.8 | 48368 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5105.7K | $5105.7K | $0.0K | 0.000% | -$14.3K | — | 0 → 0 | — | ok | 60.1 | 113480 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $102.1K/yr | $6.6K | $0.7K | 10.044% | — | $102.6K: infeasible | 14 → 16 | — | ok | 58.2 | 49079 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2910.6K | $0.0K | 0.000% | -$6.3K | — | 0 → 0 | — | ok | 13.8 | 39268 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.2K | $1024.2K | $0.0K | 0.002% | -$1.1K | — | 24 → 23 | — | ok | 81.4 | 176750 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $79.1K/yr | $350.2K | $0.0K | 0.012% | -$5.6K | $79.6K: infeasible | 23 → 23 | — | ok | 71.0 | 221813 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $634.4K | $0.0K | 0.000% | -$2.0K | — | 0 → 0 | — | ok | 27.1 | 93149 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | $0.0K | 0.000% | -$1.5K | — | 0 → 0 | — | ok | 12.8 | 120533 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.6K/yr | $350.1K | $0.0K | 0.000% | -$2.5K | $74.1K: infeasible | 0 → 0 | — | ok | 17.1 | 144397 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $213.6K | $213.6K | $0.0K | 0.021% | -$8.7K | — | 16 → 16 | — | ok | 58.0 | 167464 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.9K/yr | $350.5K | $0.1K | 0.026% | -$7.7K | $51.4K: infeasible | 9 → 8 | — | ok | 20.4 | 91215 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 8 → 8 | — | ok | 15.8 | 38325 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $42.9K/yr | $6.8K | $0.0K | 0.000% | — | $43.4K: infeasible | 34 → 34 | — | ok | 50.0 | 71573 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 8 → 8 | — | ok | 12.5 | 29363 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 23.5 | 62363 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $57.2K/yr | $192.5K | $0.0K | 0.000% | -$10.1K | $57.7K: infeasible | 32 → 32 | — | ok | 87.9 | 237869 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | $0.0K | 0.000% | — | age 59: infeasible | 14 → 14 | — | ok | 9.5 | 49613 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | $0.0K | 0.000% | -$14.7K | — | 0 → 0 | — | ok | 82.6 | 100411 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.6K/yr | $4.9K | $0.3K | 5.286% | -$4.6K | $90.1K: infeasible | 13 → 13 | — | ok | 47.6 | 37309 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 11 → 11 | — | ok | 9.6 | 30918 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.5K/yr | $0.0K | $0.0K | 0.000% | — | $36.0K: infeasible | 0 → 0 | — | ok | 12.6 | 90894 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4354.1K | $4354.1K | $0.0K | 0.001% | -$11.7K | — | 16 → 16 | — | ok | 58.5 | 90612 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.0K/yr | $410.8K | $0.9K | 0.219% | -$20.2K | $102.5K: infeasible | 12 → 11 | — | ok | 81.5 | 46787 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 51 | $3045.1K | $0.0K | 0.000% | -$46.9K | age 50: infeasible | 16 → 16 | — | ok | 27.6 | 44737 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | $0.0K | 0.000% | -$2.1K | — | 0 → 0 | — | ok | 63.4 | 73936 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.4K/yr | $9.4K | $0.0K | 0.015% | -$8.5K | $104.9K: infeasible | 25 → 25 | — | ok | 32.6 | 35324 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $548.7K | $0.1K | 0.009% | -$32.7K | — | 8 → 8 | — | ok | 21.6 | 53519 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.7K | $3225.7K | $0.1K | 0.002% | -$18.5K | — | 0 → 0 | — | ok | 54.8 | 93841 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.3K/yr | $375.0K | $1.5K | 0.410% | -$7.1K | $115.8K: infeasible | 7 → 7 | — | ok | 53.2 | 61619 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $16.1K | $16.1K | $0.2K | 1.219% | -$14.0K | — | 36 → 36 | — | ok | 67.0 | 72569 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $85.3K/yr | $0.3K | $0.0K | 0.000% | — | $85.8K: infeasible | 4 → 4 | — | ok | 44.6 | 42787 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $16.1K | $0.2K | 1.219% | -$14.0K | age 49: infeasible | 36 → 36 | — | ok | 21.3 | 34582 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 32 → 32 | — | ok | 29.4 | 86526 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $76.9K/yr | $0.3K | $0.0K | 0.000% | — | $77.4K: infeasible | 52 → 52 | — | ok | 84.5 | 138943 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 14 → 14 | — | ok | 47.8 | 71519 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $593.5K | $593.5K | $0.0K | 0.000% | -$12.2K | — | 8 → 8 | — | ok | 151.8 | 257587 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.6K/yr | $510.5K | $0.0K | 0.000% | -$19.8K | $87.1K: infeasible | 27 → 26 | — | ok | 102.6 | 213287 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $158.2K | $0.0K | 0.000% | -$40.5K | age 62: infeasible | 0 → 0 | — | ok | 29.6 | 86661 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $626.2K | $626.2K | $0.5K | 0.086% | -$11.0K | — | 0 → 0 | — | ok | 67.8 | 164274 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $102.0K/yr | $500.0K | $0.0K | 0.000% | -$26.9K | $102.5K: infeasible | 0 → 0 | — | ok | 56.7 | 92592 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $116.4K | $0.1K | 0.077% | -$25.7K | age 52: infeasible | 1 → 1 | — | ok | 24.4 | 80239 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4581.2K | $4581.2K | $0.0K | 0.000% | -$13.5K | — | 5 → 5 | — | ok | 103.8 | 170630 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.1K/yr | $523.1K | $0.8K | 0.146% | -$89.0K | $137.6K: infeasible | 4 → 1 | — | ok | 105.4 | 197841 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | $0.0K | 0.001% | -$38.6K | — | 1 → 1 | — | ok | 183.0 | 393841 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $117.1K/yr | $0.2K | $0.0K | 0.000% | — | $117.6K: infeasible | 36 → 36 | — | ok | 15.6 | 69558 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 5 → 5 | — | ok | 21.6 | 49936 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.3K/yr | $500.2K | $0.0K | 0.000% | -$4.4K | $33.8K: infeasible | 18 → 18 | — | ok | 107.2 | 265135 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 5 → 5 | — | ok | 14.7 | 37375 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6296.6K | $6296.6K | $0.0K | 0.000% | -$102.3K | — | 3 → 3 | — | ok | 120.9 | 168607 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $150.7K/yr | $502.6K | $14.2K | 2.822% | -$150.6K | $151.2K: infeasible | 14 → 4 | — | ok | 106.9 | 53943 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3431.5K | $3.3K | 0.098% | -$135.2K | — | 24 → 24 | — | ok | 71.0 | 83211 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 5 → 5 | — | ok | 13.3 | 60557 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.3K/yr | $0.0K | $0.0K | 0.000% | — | $99.8K: infeasible | 13 → 13 | — | ok | 69.1 | 159619 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 30.1 | 77043 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.3K/yr | $297.7K | $0.1K | 0.036% | -$78.6K | $76.8K: infeasible | 38 → 34 | — | ok | 287.5 | 433342 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 17 → 17 | — | ok | 15.5 | 66775 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6433.7K | $6433.7K | $0.0K | 0.000% | -$11.3K | — | 26 → 26 | — | ok | 80.2 | 94396 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $121.2K/yr | $1419.7K | $0.0K | 0.000% | — | $121.7K: infeasible | 37 → 37 | — | ok | 152.4 | 88058 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 47 | $3674.3K | $0.0K | 0.000% | -$16.6K | age 46: infeasible | 29 → 29 | — | ok | 49.7 | 54297 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $59.5K | $59.5K | $2.0K | 3.399% | — | — | 28 → 36 | — | ok | 98.4 | 63969 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $78.0K/yr | $516.1K | $1.4K | 0.280% | -$87.6K | $78.5K: infeasible | 40 → 40 | — | ok | 99.1 | 85045 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $56.8K | $2.5K | 4.462% | — | age 54: infeasible | 19 → 30 | — | ok | 35.6 | 40864 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6630.1K | $6630.1K | $8.2K | 0.123% | -$283.6K | — | 8 → 0 | — | ok | 126.0 | 196241 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $142.4K/yr | $511.3K | $0.1K | 0.024% | -$81.1K | $142.9K: infeasible | 13 → 11 | — | ok | 115.4 | 77336 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3524.2K | $0.4K | 0.011% | -$354.4K | — | 46 → 46 | — | ok | 85.9 | 117352 |
| N · max-end-balance | $1271.0K | $1271.0K | $0.1K | 0.010% | -$58.0K | — | 18 → 17 | — | ok | 337.1 | 520433 |
| N · max-sustainable-spending | $119.5K/yr | $10.2K | $0.1K | 0.951% | — | $120.0K: infeasible | 23 → 23 | — | ok | 97.1 | 126506 |
| N-owned · max-end-balance | $1381.6K | $1381.6K | $0.0K | 0.001% | -$168.5K | — | 16 → 16 | — | ok | 152.6 | 521586 |
| N-owned · max-sustainable-spending | $121.2K/yr | $0.2K | $0.0K | 0.000% | — | $121.7K: infeasible | 30 → 30 | — | ok | 53.2 | 82443 |
| O · max-end-balance | $4398.5K | $4398.5K | $0.0K | 0.000% | -$34.3K | — | 13 → 13 | — | ok | 158.8 | 253721 |
| O · max-sustainable-spending | $211.9K/yr | $3.2K | $1.7K | 52.970% | — | $212.4K: infeasible | 21 → 21 | — | ok | 42.1 | 67191 |
| O · min-retirement-age | age 58 | $296.4K | $0.0K | 0.000% | -$94.5K | age 57: infeasible | 35 → 35 | — | ok | 116.7 | 205861 |
| O-owned · max-end-balance | $4415.5K | $4415.5K | $0.0K | 0.000% | -$51.3K | — | 16 → 16 | — | ok | 93.3 | 255168 |
| O-owned · max-sustainable-spending | $211.9K/yr | $3.2K | $0.1K | 3.017% | — | $212.4K: infeasible | 21 → 21 | — | ok | 43.6 | 67190 |
| O-owned · min-retirement-age | age 58 | $333.8K | $0.0K | 0.008% | -$131.9K | age 57: infeasible | 36 → 36 | — | ok | 65.0 | 120999 |
| P · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 7.4 | 41621 |
| P · max-sustainable-spending | $98.4K/yr | $1.9K | $0.1K | 6.791% | — | $98.9K: infeasible | 27 → 27 | — | ok | 84.9 | 137972 |
| P · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 14 → 14 | — | ok | 16.5 | 45804 |
| P-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 14.3 | 41621 |
| P-owned · max-sustainable-spending | $99.2K/yr | $1.2K | $0.0K | 0.000% | — | $99.7K: infeasible | 27 → 27 | — | ok | 47.6 | 90630 |
| P-owned · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 10 → 10 | — | ok | 6.8 | 30956 |
| Q · max-end-balance | $3099.7K | $3099.7K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 93.8 | 68315 |
| Q · max-sustainable-spending | $221.1K/yr | $0.3K | $0.1K | 27.331% | — | $221.6K: infeasible | 21 → 21 | — | ok | 106.5 | 245510 |
| Q-owned · max-end-balance | $3184.9K | $3184.9K | $0.0K | 0.000% | -$85.2K | — | 3 → 3 | — | ok | 46.2 | 69268 |
| Q-owned · max-sustainable-spending | $221.2K/yr | $7.7K | $0.0K | 0.145% | — | $221.7K: infeasible | 21 → 21 | — | ok | 53.2 | 124505 |
| R · max-end-balance | $1939.9K | $1939.9K | $0.2K | 0.011% | -$61.0K | — | 11 → 10 | — | ok | 515.8 | 500489 |
| R · max-sustainable-spending | $107.3K/yr | $67.9K | $1.7K | 2.526% | — | $107.8K: infeasible | 7 → 7 | — | ok | 96.0 | 93882 |
| R-owned · max-end-balance | $2146.7K | $2146.7K | $3.3K | 0.154% | -$267.9K | — | 29 → 25 | — | ok | 501.6 | 501799 |
| R-owned · max-sustainable-spending | $108.6K/yr | $58.2K | $2.0K | 3.381% | — | $109.1K: infeasible | 36 → 36 | — | ok | 33.9 | 64495 |
| S · max-end-balance | $3023.3K | $3023.3K | $0.0K | 0.000% | -$14.8K | — | 13 → 13 | — | ok | 272.0 | 377496 |
| S · max-sustainable-spending | $122.9K/yr | $84.6K | $1.4K | 1.609% | — | $123.4K: infeasible | 35 → 34 | — | ok | 142.2 | 148180 |
| S-owned · max-end-balance | $3257.3K | $3257.3K | $0.2K | 0.007% | -$248.8K | — | 37 → 37 | — | ok | 173.9 | 378843 |
| S-owned · max-sustainable-spending | $122.9K/yr | $138.0K | $4.4K | 3.184% | — | $123.4K: infeasible | 35 → 35 | — | ok | 78.6 | 100227 |
| T · max-end-balance | $1062.3K | $1062.3K | $0.1K | 0.013% | -$78.6K | — | 18 → 18 | — | ok | 194.5 | 346736 |
| T · max-sustainable-spending | $265.2K/yr | $17.5K | $0.3K | 1.820% | — | $265.9K: infeasible | 20 → 17 | — | ok | 256.1 | 521238 |
| T-owned · max-end-balance | $1155.0K | $1155.0K | $0.0K | 0.000% | -$171.3K | — | 0 → 0 | — | ok | 197.1 | 347263 |
| T-owned · max-sustainable-spending | $269.3K/yr | $5.0K | $0.0K | 0.279% | — | $270.0K: infeasible | 24 → 24 | — | ok | 113.4 | 383658 |
| X-fireopt-2026-05-29 · max-end-balance | $5059.0K | $5059.0K | $0.0K | 0.000% | -$93.0K | — | 6 → 6 | — | ok | 460.1 | 563606 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $193.6K/yr | $386.7K | $2.7K | 0.691% | — | $194.1K: infeasible | 23 → 25 | — | ok | 133.3 | 129196 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $551.5K | $0.1K | 0.022% | -$29.9K | age 54: infeasible | 37 → 37 | — | ok | 52.2 | 101878 |
| X-fireopt-optimized · max-end-balance | $12808.8K | $12808.8K | $0.0K | 0.000% | -$59.4K | — | 9 → 9 | — | ok | 232.9 | 379176 |
| X-fireopt-optimized · max-sustainable-spending | $227.9K/yr | $191.3K | $0.1K | 0.073% | — | $228.5K: infeasible | 12 → 12 | — | ok | 200.0 | 180600 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2701.2K | $1.6K | 0.059% | -$77.2K | age 53: infeasible | 41 → 41 | — | ok | 87.8 | 138754 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2849.8K | $2849.8K | $0.1K | 0.003% | -$86.0K | — | 0 → 0 | — | ok | 306.6 | 401634 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $181.1K/yr | $1.6K | $0.0K | 1.802% | — | $181.6K: infeasible | 44 → 44 | — | ok | 73.7 | 106355 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $407.9K | $0.0K | 0.001% | -$208.2K | age 55: infeasible | 3 → 3 | — | ok | 70.9 | 125683 |
| Z58 · max-end-balance | $598.2K | $598.2K | $0.3K | 0.058% | -$10.3K | — | 9 → 6 | — | ok | 39.6 | 161870 |
| Z58 · max-sustainable-spending | $122.4K/yr | $0.7K | $0.0K | 2.565% | — | $122.9K: infeasible | 29 → 29 | — | ok | 66.4 | 233355 |
| Z65 · max-end-balance | $1134.7K | $1134.7K | $0.0K | 0.000% | -$11.5K | — | 11 → 11 | — | ok | 54.6 | 139528 |
| Z65 · max-sustainable-spending | $150.6K/yr | $1.0K | $0.0K | 2.660% | — | $151.1K: infeasible | 23 → 23 | — | ok | 87.2 | 226167 |
| Z65 · min-retirement-age | age 58 | $598.5K | $0.0K | 0.003% | -$10.7K | — | 7 → 7 | — | ok | 23.1 | 101458 |
