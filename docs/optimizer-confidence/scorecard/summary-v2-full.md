# Scorecard — v2, full set

Generated 2026-12-03 03:18 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 25.6s, p95 116.6s, total 9771s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 244 | 26 |  |
| G5 Floor | ❌ | 152 | 2 |  |
| G6 Start independence | ❌ | 244 | 50 |  |
| G7 Stability | ❌ | 244 | 145 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- A · min-retirement-age: gap $0.7K (1.472%) > $0.1K
- A-owned · max-end-balance: gap $0.3K (0.013%) > $0.2K
- B-owned · min-retirement-age: gap $0.7K (0.028%) > $0.3K
- C · min-retirement-age: gap $0.1K (0.018%) > $0.1K
- C-owned · min-retirement-age: gap $4.8K (13.982%) > $0.1K
- F-owned · max-end-balance: gap $2.7K (0.038%) > $0.7K
- G-owned · min-retirement-age: gap $0.3K (0.039%) > $0.1K
- H · min-retirement-age: gap $1.1K (0.467%) > $0.1K
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: gap $62.8K (1.063%) > $0.6K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: gap $84.9K (1.091%) > $0.8K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: gap $0.3K (0.029%) > $0.1K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: gap $0.2K (0.011%) > $0.1K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: gap $1.4K (1.240%) > $0.1K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: gap $0.3K (0.014%) > $0.2K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: gap $0.2K (0.015%) > $0.1K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: gap $1.5K (0.799%) > $0.1K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: gap $0.2K (0.226%) > $0.1K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: gap $3.6K (0.103%) > $0.3K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: gap $2.1K (0.056%) > $0.4K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: gap $10.9K (0.161%) > $0.7K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age: gap $0.7K (0.020%) > $0.4K
- R-owned · max-end-balance: gap $3.7K (0.174%) > $0.2K
- S-owned · max-sustainable-spending: spend $123.0K is feasible
- T-owned · max-end-balance: gap $0.5K (0.039%) > $0.1K
- X-fireopt-optimized · min-retirement-age: gap $5.2K (0.192%) > $0.3K
- Z58 · max-end-balance: gap $0.3K (0.058%) > $0.1K

**G5 Floor**

- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: floor beats result by $0.2K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: floor beats result by $38.5K

**G6 Start independence**

- A · min-retirement-age: start beats shipped: v1 +$6.4K, even +$4.7K
- A-owned · max-end-balance: start beats shipped: v1 +$0.5K, pretax +$0.5K
- A-owned · min-retirement-age: start beats shipped: v1 +$9.8K
- C · max-end-balance: start beats shipped: v1 +$1.0K
- C · max-sustainable-spending: start beats shipped: v1 spend +$0.6K, even spend +$0.8K
- C · min-retirement-age: start beats shipped: v1 +$0.4K, even +$0.8K
- C-owned · min-retirement-age: start beats shipped: v1 +$11.2K, even +$9.5K
- F · max-sustainable-spending: start beats shipped: v1 spend +$0.7K
- G-owned · min-retirement-age: start beats shipped: v1 +$2.4K, even +$2.4K, pretax +$0.2K
- H · min-retirement-age: start beats shipped: v1 +$1.6K, even +$0.2K, pretax +$1.4K
- H-owned · max-end-balance: start beats shipped: v1 +$2.9K, even +$3.0K, pretax +$3.0K
- H-owned · min-retirement-age: start beats shipped: v1 +$0.4K
- I · min-retirement-age: start beats shipped: v1 +$0.5K, pretax +$0.7K
- I-owned · min-retirement-age: start beats shipped: v1 +$0.3K
- J-owned · max-end-balance: start beats shipped: v1 +$3.5K, even +$8.1K
- K-owned · max-end-balance: start beats shipped: v1 +$0.6K, even +$0.5K, pretax +$0.3K
- K-owned · min-retirement-age: start beats shipped: v1 +$0.3K
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: start beats shipped: v1 +$7.8K, pretax +$7.6K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: start beats shipped: v1 +$14.2K, even +$14.2K, pretax +$14.2K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: start beats shipped: v1 +$4.9K, even +$0.2K, pretax +$4.9K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: start beats shipped: v1 spend +$1.1K, even spend +$1.2K, pretax spend +$1.0K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: start beats shipped: v1 +$4.8K, even +$10.5K, pretax +$10.5K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: start beats shipped: even +$1.8K, pretax +$1.8K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$2.8K, even +$2.4K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: start beats shipped: pretax +$0.3K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: start beats shipped: even +$3.8K, pretax +$3.4K
- M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: start beats shipped: v1 spend +$0.6K
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance: start beats shipped: even +$0.3K, pretax +$0.3K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance: start beats shipped: even +$1.2K, pretax +$1.2K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$1.8K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$28.8K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: start beats shipped: v1 +$30.1K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: start beats shipped: pretax spend +$5.7K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: start beats shipped: v1 +$6.0K, even +$15.0K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: start beats shipped: v1 +$9.3K
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: start beats shipped: v1 +$10.8K, pretax +$10.9K
- N · max-end-balance: start beats shipped: v1 +$0.4K
- N-owned · max-end-balance: start beats shipped: v1 +$0.8K, pretax +$0.5K
- O · min-retirement-age: start beats shipped: even +$0.6K, pretax +$0.4K
- O-owned · min-retirement-age: start beats shipped: v1 +$4.4K, even +$4.4K
- … 10 more

**G7 Stability**

- A · max-sustainable-spending: ret−0.25pt dist 0.114
- A · min-retirement-age: spend×1.005 dist 0.141; ret−0.25pt dist 0.111; ret+0.25pt dist 0.102
- A-owned · max-end-balance: ret−0.25pt dist 0.287
- A-owned · max-sustainable-spending: ret−0.25pt dist 0.219; ret+0.25pt dist 0.103
- A-owned · min-retirement-age: spend×0.995 dist 0.181; spend×1.005 dist 0.293; ret−0.25pt dist 0.243; ret+0.25pt dist 0.233
- B · max-end-balance: ret−0.25pt dist 0.684
- B · max-sustainable-spending: spend×1.005 dist 0.145; ret−0.25pt dist 0.200; ret+0.25pt dist 0.141
- B-owned · max-end-balance: spend×0.995 dist 0.217; spend×1.005 dist 0.181; ret−0.25pt dist 0.152; ret+0.25pt dist 0.354
- B-owned · max-sustainable-spending: spend×0.995 dist 0.298; ret−0.25pt dist 0.386; ret+0.25pt dist 0.455
- B-owned · min-retirement-age: spend×0.995 dist 0.191; ret−0.25pt dist 0.155; ret+0.25pt dist 0.215
- C · max-end-balance: spend×0.995 dist 0.137; spend×1.005 dist 0.396; ret−0.25pt dist 0.262; ret+0.25pt dist 0.336
- C · min-retirement-age: ret−0.25pt dist 0.119; ret+0.25pt dist 0.203
- C-owned · min-retirement-age: spend×0.995 dist 0.198; spend×1.005 dist 0.229; ret−0.25pt dist 0.189; ret+0.25pt dist 0.150
- D · max-sustainable-spending: ret−0.25pt dist 0.325; ret+0.25pt dist 0.183
- D-owned · max-sustainable-spending: ret−0.25pt dist 0.223; ret+0.25pt dist 0.157
- D-owned · min-retirement-age: spend×0.995 dist 0.557; spend×1.005 dist 0.544
- F · max-end-balance: ret+0.25pt dist 0.671
- F · max-sustainable-spending: spend×1.005 dist 0.289; ret−0.25pt dist 0.369; ret+0.25pt dist 0.419
- F · min-retirement-age: spend×0.995 dist 0.364; spend×1.005 dist 0.451; ret−0.25pt dist 0.428; ret+0.25pt dist 0.477
- F-owned · max-end-balance: spend×0.995 dist 0.256; spend×1.005 dist 0.336; ret−0.25pt dist 0.459; ret+0.25pt dist 0.892; spend×0.995/spend×1.005 asymmetric $46.7K / -$38.4K
- F-owned · max-sustainable-spending: spend×1.005 dist 0.456; ret−0.25pt dist 0.363; ret+0.25pt dist 0.654
- F-owned · min-retirement-age: ret+0.25pt dist 0.152
- G · max-end-balance: ret−0.25pt dist 0.124
- G · max-sustainable-spending: ret−0.25pt dist 0.110; ret+0.25pt dist 0.150
- G · min-retirement-age: ret−0.25pt dist 0.165; ret+0.25pt dist 0.174
- G-owned · max-end-balance: spend×1.005 dist 0.163; ret+0.25pt dist 0.103
- G-owned · max-sustainable-spending: spend×0.995 dist 0.118; ret−0.25pt dist 0.151; ret+0.25pt dist 0.146
- G-owned · min-retirement-age: ret−0.25pt dist 0.170; ret+0.25pt dist 0.173
- H · min-retirement-age: ret−0.25pt dist 0.177; ret+0.25pt dist 0.121
- H-owned · max-end-balance: spend×0.995 dist 0.190; spend×1.005 dist 0.189; ret−0.25pt dist 0.248; ret+0.25pt dist 0.111; spend×0.995/spend×1.005 asymmetric $41.6K / -$35.6K
- H-owned · max-sustainable-spending: ret−0.25pt dist 0.109; ret+0.25pt dist 0.114
- H-owned · min-retirement-age: ret−0.25pt dist 0.375; ret+0.25pt dist 0.128
- I · min-retirement-age: ret−0.25pt dist 0.168; ret+0.25pt dist 0.109
- I-owned · max-end-balance: spend×0.995 dist 0.176; spend×1.005 dist 0.224; ret−0.25pt dist 0.391; ret+0.25pt dist 0.283
- I-owned · max-sustainable-spending: spend×0.995 dist 0.106; spend×1.005 dist 0.102; ret−0.25pt dist 0.160; ret+0.25pt dist 0.129
- I-owned · min-retirement-age: ret+0.25pt dist 0.126
- J · max-sustainable-spending: ret+0.25pt dist 0.181
- J-owned · max-end-balance: spend×0.995 dist 0.392; spend×1.005 dist 0.344; ret−0.25pt dist 0.437; ret+0.25pt dist 0.584
- J-owned · max-sustainable-spending: ret−0.25pt dist 0.101; ret+0.25pt dist 0.202
- K · min-retirement-age: ret−0.25pt dist 0.228; ret+0.25pt dist 0.229
- … 105 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2291.1K | $2291.1K | $0.0K | 0.000% | -$37.7K | — | 15 → 15 | 0.081 | ok | 50.8 | 101005 |
| A · max-sustainable-spending | $178.0K/yr | $10.5K | $1.8K | 17.534% | — | $178.5K: infeasible | 22 → 22 | 0.114 | ok | 10.6 | 32545 |
| A · min-retirement-age | age 61 | $47.1K | $0.7K | 1.472% | — | age 60: infeasible | 33 → 33 | 0.141 | ok | 33.5 | 114433 |
| A-owned · max-end-balance | $2302.4K | $2302.4K | $0.3K | 0.013% | -$49.0K | — | 14 → 14 | 0.287 | ok | 97.0 | 326465 |
| A-owned · max-sustainable-spending | $178.1K/yr | $2.8K | $0.8K | 30.892% | — | $178.6K: infeasible | 15 → 15 | 0.219 | ok | 17.7 | 78133 |
| A-owned · min-retirement-age | age 61 | $47.0K | $0.0K | 0.003% | — | age 60: infeasible | 32 → 32 | 0.293 | ok | 14.4 | 76793 |
| B · max-end-balance | $5518.2K | $5518.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.684 | ok | 21.8 | 16209 |
| B · max-sustainable-spending | $171.0K/yr | $11.0K | $0.0K | 0.000% | — | $171.5K: infeasible | 3 → 3 | 0.200 | ok | 21.2 | 39043 |
| B · min-retirement-age | age 55 | $2434.0K | $0.0K | 0.000% | -$17.8K | age 54: infeasible | 16 → 16 | 0.000 | ok | 8.5 | 39066 |
| B-owned · max-end-balance | $5687.2K | $5687.2K | $0.0K | 0.000% | -$169.0K | — | 20 → 20 | 0.354 | ok | 131.8 | 277006 |
| B-owned · max-sustainable-spending | $171.5K/yr | $1.6K | $0.0K | 1.019% | — | $172.0K: infeasible | 26 → 26 | 0.455 | ok | 27.7 | 90054 |
| B-owned · min-retirement-age | age 55 | $2616.5K | $0.7K | 0.028% | -$200.3K | age 54: infeasible | 40 → 40 | 0.215 | ok | 26.2 | 112148 |
| C · max-end-balance | $5430.6K | $5430.6K | $0.0K | 0.001% | -$24.4K | — | 20 → 20 | 0.396 | ok | 51.8 | 108450 |
| C · max-sustainable-spending | $227.5K/yr | $22.4K | $6.8K | 30.450% | — | $228.0K: infeasible | 28 → 28 | 0.077 | ok | 21.1 | 34404 |
| C · min-retirement-age | age 57 | $674.4K | $0.1K | 0.018% | -$110.4K | age 56: infeasible | 27 → 28 | 0.203 | ok | 24.4 | 91167 |
| C-owned · max-end-balance | $5478.0K | $5478.0K | $0.0K | 0.000% | -$67.1K | — | 19 → 19 | 0.091 | ok | 96.1 | 251404 |
| C-owned · max-sustainable-spending | $228.8K/yr | $7.4K | $0.0K | 0.077% | — | $229.4K: infeasible | 25 → 25 | 0.093 | ok | 21.7 | 73657 |
| C-owned · min-retirement-age | age 56 | $34.1K | $4.8K | 13.982% | — | age 55: infeasible | 32 → 33 | 0.229 | ok | 43.4 | 189525 |
| D · max-end-balance | $5564.0K | $5564.0K | $0.0K | 0.000% | -$81.2K | — | 11 → 11 | 0.067 | ok | 21.6 | 34229 |
| D · max-sustainable-spending | $92.8K/yr | $4.5K | $0.6K | 13.396% | — | $93.3K: infeasible | 25 → 25 | 0.325 | ok | 23.0 | 39929 |
| D · min-retirement-age | age 41 | $2231.8K | $0.0K | 0.000% | -$42.6K | — | 11 → 11 | 0.002 | ok | 11.8 | 38548 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | $0.0K | 0.000% | -$620.0K | — | 32 → 32 | 0.047 | ok | 104.8 | 298245 |
| D-owned · max-sustainable-spending | $94.1K/yr | $14.4K | $5.3K | 36.981% | — | $94.6K: infeasible | 21 → 23 | 0.223 | ok | 55.1 | 91598 |
| D-owned · min-retirement-age | age 41 | $2564.3K | $0.0K | 0.000% | -$375.2K | — | 0 → 0 | 0.557 | ok | 15.4 | 99617 |
| E · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 0.6 | 4814 |
| E · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | 0.000 | ok | 1.1 | 9917 |
| E · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 0.8 | 7438 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 0.8 | 5444 |
| E-owned · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | 0.000 | ok | 1.2 | 11267 |
| E-owned · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 1.0 | 8500 |
| F · max-end-balance | $6897.9K | $6897.9K | $0.0K | 0.000% | -$14.5K | — | 2 → 2 | 0.671 | ok | 17.2 | 28027 |
| F · max-sustainable-spending | $252.2K/yr | $14.2K | $27.9K | 195.655% | — | $252.8K: infeasible | 23 → 23 | 0.419 | ok | 17.5 | 27432 |
| F · min-retirement-age | age 59 | $3799.9K | $0.4K | 0.010% | -$22.5K | age 58: infeasible | 18 → 18 | 0.477 | ok | 9.7 | 43044 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | $2.7K | 0.038% | -$277.4K | — | 12 → 12 | 0.892 | ok | 67.7 | 203559 |
| F-owned · max-sustainable-spending | $253.4K/yr | $6.0K | $0.0K | 0.000% | — | $254.0K: infeasible | 29 → 29 | 0.654 | ok | 13.5 | 55185 |
| F-owned · min-retirement-age | age 59 | $3890.4K | $0.0K | 0.000% | -$211.0K | age 58: infeasible | 32 → 32 | 0.152 | ok | 23.1 | 77933 |
| G · max-end-balance | $6137.8K | $6137.8K | $0.0K | 0.000% | -$12.7K | — | 0 → 0 | 0.124 | ok | 75.8 | 87621 |
| G · max-sustainable-spending | $234.8K/yr | $7.1K | $6.6K | 92.347% | — | $235.4K: infeasible | 27 → 27 | 0.150 | ok | 32.7 | 55860 |
| G · min-retirement-age | age 56 | $598.5K | $0.0K | 0.000% | -$202.8K | age 55: infeasible | 33 → 33 | 0.174 | ok | 30.4 | 89872 |
| G-owned · max-end-balance | $6140.1K | $6140.1K | $0.0K | 0.001% | -$23.8K | — | 9 → 10 | 0.163 | ok | 70.4 | 187811 |
| G-owned · max-sustainable-spending | $236.3K/yr | $0.4K | $0.0K | 0.000% | — | $236.9K: infeasible | 25 → 25 | 0.151 | ok | 25.0 | 79805 |
| G-owned · min-retirement-age | age 56 | $687.5K | $0.3K | 0.039% | -$240.5K | age 55: infeasible | 3 → 3 | 0.173 | ok | 35.3 | 125059 |
| H · max-end-balance | $2830.9K | $2830.9K | $0.0K | 0.000% | -$57.3K | — | 19 → 19 | 0.056 | ok | 65.0 | 112875 |
| H · max-sustainable-spending | $192.1K/yr | $0.0K | $0.0K | 0.000% | — | $192.6K: infeasible | 21 → 21 | 0.081 | ok | 23.2 | 29256 |
| H · min-retirement-age | age 60 | $235.0K | $1.1K | 0.467% | -$64.8K | age 59: infeasible | 18 → 18 | 0.177 | ok | 17.4 | 65843 |
| H-owned · max-end-balance | $2846.7K | $2846.7K | $0.0K | 0.000% | -$73.1K | — | 6 → 6 | 0.248 | ok | 93.8 | 336999 |
| H-owned · max-sustainable-spending | $192.3K/yr | $2.1K | $0.0K | 0.420% | — | $192.8K: infeasible | 22 → 22 | 0.114 | ok | 20.2 | 75174 |
| H-owned · min-retirement-age | age 60 | $246.7K | $0.0K | 0.005% | -$76.5K | age 59: infeasible | 9 → 9 | 0.375 | ok | 25.2 | 101293 |
| I · max-end-balance | $2394.6K | $2394.6K | $0.0K | 0.000% | -$27.3K | — | 16 → 16 | 0.069 | ok | 48.6 | 81897 |
| I · max-sustainable-spending | $179.5K/yr | $17.8K | $1.5K | 8.503% | — | $180.0K: infeasible | 20 → 20 | 0.099 | ok | 12.8 | 37002 |
| I · min-retirement-age | age 61 | $163.1K | $0.0K | 0.000% | -$65.7K | age 60: infeasible | 0 → 0 | 0.168 | ok | 15.4 | 63162 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | $0.0K | 0.000% | -$36.4K | — | 0 → 0 | 0.391 | ok | 123.1 | 285765 |
| I-owned · max-sustainable-spending | $179.5K/yr | $20.7K | $0.3K | 1.571% | — | $180.0K: infeasible | 21 → 21 | 0.160 | ok | 17.2 | 78219 |
| I-owned · min-retirement-age | age 61 | $169.9K | $0.0K | 0.000% | -$72.5K | age 60: infeasible | 32 → 32 | 0.126 | ok | 27.6 | 94519 |
| J · max-end-balance | $11408.3K | $11408.3K | $0.0K | 0.000% | -$55.9K | — | 23 → 23 | 0.053 | ok | 105.3 | 136551 |
| J · max-sustainable-spending | $253.9K/yr | $2.5K | $0.0K | 0.464% | — | $254.5K: infeasible | 31 → 27 | 0.181 | ok | 26.0 | 75724 |
| J · min-retirement-age | age 52 | $7241.5K | $0.0K | 0.000% | -$21.1K | — | 19 → 19 | 0.097 | ok | 23.7 | 80528 |
| J-owned · max-end-balance | $11623.1K | $11623.1K | $1.1K | 0.010% | -$270.8K | — | 23 → 22 | 0.584 | ok | 110.7 | 367264 |
| J-owned · max-sustainable-spending | $255.1K/yr | $0.3K | $0.0K | 2.686% | — | $255.8K: infeasible | 32 → 32 | 0.202 | ok | 30.9 | 122531 |
| J-owned · min-retirement-age | age 52 | $8018.3K | $0.1K | 0.001% | -$797.9K | — | 22 → 20 | 0.050 | ok | 24.6 | 109704 |
| K · max-end-balance | $1315.4K | $1315.4K | $0.0K | 0.001% | -$21.6K | — | 10 → 5 | 0.035 | ok | 29.6 | 61469 |
| K · max-sustainable-spending | $168.5K/yr | $1.0K | $0.2K | 21.152% | — | $169.0K: infeasible | 6 → 6 | 0.067 | ok | 22.8 | 25496 |
| K · min-retirement-age | age 58 | $917.6K | $0.0K | 0.000% | -$22.0K | — | 3 → 2 | 0.229 | ok | 14.7 | 46873 |
| K-owned · max-end-balance | $1729.6K | $1729.6K | $0.1K | 0.003% | -$435.8K | — | 32 → 32 | 0.039 | ok | 93.5 | 361737 |
| K-owned · max-sustainable-spending | $177.6K/yr | $2.3K | $1.0K | 43.677% | — | $178.1K: infeasible | 27 → 27 | 0.164 | ok | 32.7 | 98545 |
| K-owned · min-retirement-age | age 58 | $1319.8K | $0.0K | 0.002% | -$424.2K | — | 31 → 31 | 0.286 | ok | 20.4 | 99438 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | 0.000 | ok | 1.4 | 8208 |
| L · max-sustainable-spending | $127.9K/yr | $0.4K | $0.0K | 0.163% | — | $128.4K: infeasible | 7 → 7 | 0.019 | ok | 7.0 | 22776 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 17 → 17 | 0.000 | ok | 1.6 | 9382 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 3.3 | 21758 |
| L-owned · max-sustainable-spending | $130.2K/yr | $2.7K | $0.0K | 0.000% | — | $130.7K: infeasible | 24 → 24 | 0.114 | ok | 10.8 | 41410 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | 0.000 | ok | 3.6 | 23634 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | 0.000 | ok | 1.3 | 8838 |
| M · max-sustainable-spending | $121.4K/yr | $4.6K | $0.0K | 0.000% | — | $121.9K: infeasible | 3 → 3 | 0.151 | ok | 12.5 | 23400 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | 0.000 | ok | 4.7 | 23433 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.4K/yr | $4.3K | $0.0K | 0.000% | -$0.0K | $65.9K: infeasible | 21 → 21 | 0.368 | ok | 9.1 | 25204 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 16 → 16 | 0.000 | ok | 2.9 | 12646 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $5910.1K | $5910.1K | $62.8K | 1.063% | -$40.6K | — | 6 → 0 | 0.173 | ok | 269.3 | 314284 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $164.5K/yr | $523.7K | $1.6K | 0.300% | -$194.3K | $165.0K: infeasible | 4 → 2 | 0.261 | ok | 260.7 | 441526 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3012.0K | $0.0K | 0.001% | -$206.7K | — | 0 → 0 | 0.029 | ok | 36.6 | 124016 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7777.3K | $7777.3K | $84.9K | 1.091% | -$59.8K | — | 14 → 15 | 0.422 | ok | 53.0 | 167348 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.3K/yr | $501.3K | $0.0K | 0.001% | -$176.2K | $163.8K: infeasible | 18 → 18 | 0.485 | ok | 94.7 | 103940 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4917.8K | $0.0K | 0.001% | -$203.2K | — | 19 → 19 | 0.345 | ok | 24.3 | 108458 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1146.3K | $1146.3K | $0.3K | 0.029% | -$14.6K | — | 11 → 11 | 0.297 | ok | 43.6 | 282012 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.6K/yr | $0.3K | $0.0K | 14.310% | — | $118.1K: infeasible | 13 → 12 | 0.263 | ok | 55.7 | 377473 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $531.1K | $0.0K | 0.001% | -$24.5K | — | 0 → 0 | 0.118 | ok | 12.1 | 99135 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.8K | $2050.8K | $0.2K | 0.008% | -$59.2K | — | 18 → 10 | 0.052 | ok | 92.3 | 248978 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $127.8K/yr | $15.9K | $2.7K | 17.148% | — | $128.3K: infeasible | 17 → 17 | 0.148 | ok | 37.2 | 95096 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $1010.2K | $0.0K | 0.001% | -$62.1K | — | 5 → 5 | 0.056 | ok | 22.8 | 113962 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | $0.0K | 0.001% | -$6.4K | — | 9 → 9 | 0.033 | ok | 70.8 | 173505 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $504.0K | $0.1K | 0.019% | -$28.3K | $131.3K: infeasible | 11 → 10 | 0.158 | ok | 41.1 | 175251 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $954.6K | $0.0K | 0.000% | -$21.4K | — | 0 → 0 | 0.142 | ok | 12.7 | 68349 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | $0.0K | 0.001% | -$3.2K | — | 12 → 12 | 0.054 | ok | 22.6 | 147700 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $500.0K | $0.0K | 0.000% | -$18.3K | $127.9K: infeasible | 0 → 0 | 0.002 | ok | 15.4 | 92721 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $586.9K | $0.0K | 0.000% | -$7.2K | — | 7 → 7 | 0.014 | ok | 5.6 | 41688 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | $0.0K | 0.001% | -$15.9K | — | 28 → 27 | 0.124 | ok | 17.9 | 170095 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.3K/yr | $500.8K | $0.0K | 0.000% | -$5.6K | $142.8K: infeasible | 29 → 29 | 0.064 | ok | 18.6 | 189191 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1569.0K | $0.0K | 0.000% | -$6.9K | — | 0 → 0 | 0.223 | ok | 7.3 | 77408 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | $0.0K | 0.000% | -$16.4K | — | 1 → 1 | 0.010 | ok | 61.7 | 120351 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $119.1K/yr | $500.1K | $0.0K | 0.000% | -$29.1K | $119.6K: infeasible | 9 → 9 | 0.035 | ok | 16.9 | 100118 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | $0.0K | 0.000% | -$4.1K | — | 4 → 4 | 0.027 | ok | 65.5 | 98724 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.5K/yr | $509.4K | $0.8K | 0.153% | -$27.2K | $128.0K: infeasible | 10 → 15 | 0.109 | ok | 50.6 | 201381 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1412.3K | $0.2K | 0.011% | -$32.4K | — | 6 → 5 | 0.058 | ok | 26.5 | 56117 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.022 | ok | 3.1 | 20549 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.8K/yr | $297.8K | $0.0K | 0.000% | $0.0K | $55.3K: infeasible | 0 → 0 | 0.000 | ok | 4.1 | 29606 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 0 → 0 | 0.022 | ok | 1.8 | 10997 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | $0.0K | 0.001% | -$13.5K | — | 4 → 3 | 0.043 | ok | 55.1 | 193064 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.6K/yr | $13.6K | $2.5K | 18.301% | — | $109.1K: infeasible | 16 → 1 | 0.062 | ok | 18.8 | 54246 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $124.9K | $0.1K | 0.057% | -$8.0K | age 60: infeasible | 7 → 7 | 0.219 | ok | 15.7 | 87735 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | $0.0K | 0.000% | -$17.5K | — | 16 → 16 | 0.215 | ok | 80.8 | 240935 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $102.2K/yr | $1.2K | $0.0K | 0.560% | — | $102.7K: infeasible | 18 → 23 | 0.263 | ok | 35.5 | 90659 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $113.4K | $1.4K | 1.240% | -$9.3K | age 55: infeasible | 34 → 34 | 0.337 | ok | 52.6 | 138627 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | $0.0K | 0.000% | -$27.5K | — | 7 → 7 | 0.211 | ok | 72.3 | 256076 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.7K/yr | $500.0K | $0.0K | 0.000% | -$26.6K | $86.2K: infeasible | 8 → 8 | 0.138 | ok | 49.6 | 183493 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.023 | ok | 6.6 | 28266 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $64.2K/yr | $500.2K | $0.0K | 0.001% | -$1.5K | $64.7K: infeasible | 0 → 0 | 0.027 | ok | 11.7 | 77836 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 0 → 0 | 0.023 | ok | 2.9 | 14851 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | $0.0K | 0.000% | -$0.6K | — | 7 → 7 | 0.633 | ok | 38.3 | 75041 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.4K/yr | $500.0K | $0.0K | 0.000% | $0.0K | $109.9K: infeasible | 7 → 7 | 0.472 | ok | 11.7 | 63788 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $695.4K | $0.0K | 0.000% | -$1.1K | — | 4 → 4 | 0.531 | ok | 6.1 | 27996 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 10 → 10 | 0.023 | ok | 10.7 | 50513 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $81.1K/yr | $5.0K | $0.0K | 0.303% | — | $81.6K: infeasible | 6 → 6 | 0.048 | ok | 116.6 | 360411 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 10 → 10 | 0.023 | ok | 12.2 | 52143 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5210.2K | $5210.2K | $0.4K | 0.008% | -$110.2K | — | 7 → 5 | 0.095 | ok | 107.0 | 170586 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.5K/yr | $518.4K | $1.4K | 0.268% | -$99.2K | $145.0K: infeasible | 3 → 4 | 0.213 | ok | 28.3 | 73080 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2314.1K | $0.3K | 0.014% | -$163.3K | — | 5 → 5 | 0.271 | ok | 26.7 | 79595 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.2K | $1266.2K | $0.2K | 0.015% | -$27.8K | — | 11 → 11 | 0.143 | ok | 78.2 | 233265 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $96.1K/yr | $301.0K | $1.7K | 0.557% | -$33.8K | $96.6K: infeasible | 8 → 9 | 0.106 | ok | 25.6 | 59573 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $185.2K | $1.5K | 0.799% | -$23.8K | age 52: infeasible | 13 → 13 | 0.125 | ok | 19.9 | 66937 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 15 → 15 | 0.000 | ok | 4.6 | 33741 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $60.1K/yr | $500.0K | $0.0K | 0.000% | -$10.0K | $60.6K: infeasible | 27 → 27 | 0.439 | ok | 13.1 | 113042 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 15 → 15 | 0.000 | ok | 5.2 | 37440 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 2.9 | 22202 |
| M-owned · max-sustainable-spending | $123.0K/yr | $0.2K | $0.0K | 0.000% | — | $123.5K: infeasible | 24 → 24 | 0.131 | ok | 14.2 | 59735 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | $0.0K | 0.000% | -$0.0K | — | 0 → 0 | 0.000 | ok | 31.5 | 104523 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $102.0K/yr | $4.9K | $2.5K | 52.137% | — | $102.5K: infeasible | 18 → 21 | 0.080 | ok | 28.2 | 38847 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2895.1K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.417 | ok | 7.4 | 25575 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | $0.0K | 0.000% | -$1.2K | — | 16 → 16 | 0.171 | ok | 52.2 | 185929 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $78.9K/yr | $355.0K | $0.0K | 0.010% | -$5.9K | $79.4K: infeasible | 25 → 25 | 0.130 | ok | 37.0 | 226033 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $634.4K | $0.0K | 0.000% | -$2.0K | — | 0 → 0 | 0.106 | ok | 13.2 | 96555 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | $0.0K | 0.000% | -$1.5K | — | 0 → 0 | 0.133 | ok | 8.7 | 118789 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.6K/yr | $350.0K | $0.0K | 0.000% | -$2.5K | $74.1K: infeasible | 0 → 0 | 0.137 | ok | 10.8 | 143649 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.8K | $207.8K | $0.0K | 0.013% | -$5.7K | — | 21 → 21 | 0.242 | ok | 22.3 | 109684 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.7K/yr | $350.0K | $0.0K | 0.009% | -$4.0K | $51.2K: infeasible | 0 → 0 | 0.169 | ok | 8.9 | 39337 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 8 → 8 | 0.000 | ok | 5.1 | 27942 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $42.8K/yr | $9.8K | $0.0K | 0.319% | — | $43.3K: infeasible | 32 → 32 | 0.212 | ok | 17.0 | 71956 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 8 → 8 | 0.000 | ok | 8.4 | 29170 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | 0.000 | ok | 11.0 | 46338 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $57.1K/yr | $198.0K | $0.0K | 0.007% | -$10.3K | $57.6K: infeasible | 32 → 32 | 0.059 | ok | 69.2 | 245995 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | $0.0K | 0.000% | — | age 59: infeasible | 14 → 14 | 0.000 | ok | 9.4 | 48526 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | $0.0K | 0.000% | -$14.7K | — | 0 → 0 | 0.159 | ok | 60.3 | 97336 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.6K/yr | $4.9K | $0.3K | 5.286% | -$4.6K | $90.1K: infeasible | 13 → 13 | 0.420 | ok | 22.1 | 37201 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 6 → 6 | 0.000 | ok | 2.0 | 22163 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.6K/yr | $0.0K | $0.0K | 0.000% | — | $36.1K: infeasible | 0 → 0 | 0.026 | ok | 8.5 | 93786 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.5K | $4347.5K | $0.0K | 0.000% | -$26.7K | — | 3 → 3 | 0.518 | ok | 40.0 | 102510 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.5K/yr | $366.0K | $1.0K | 0.280% | -$24.3K | $103.0K: infeasible | 30 → 30 | 0.327 | ok | 44.9 | 65814 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2667.6K | $0.0K | 0.000% | -$20.8K | — | 2 → 2 | 0.446 | ok | 6.8 | 33590 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | $0.0K | 0.000% | -$2.1K | — | 0 → 0 | 0.001 | ok | 45.6 | 83031 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.4K/yr | $0.4K | $0.0K | 0.001% | — | $104.9K: infeasible | 26 → 26 | 0.198 | ok | 15.5 | 32078 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $543.7K | $0.0K | 0.000% | -$30.2K | — | 8 → 8 | 0.162 | ok | 22.1 | 66414 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | $0.0K | 0.000% | -$18.6K | — | 0 → 0 | 0.170 | ok | 36.8 | 96114 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.3K/yr | $375.0K | $1.5K | 0.410% | -$7.1K | $115.8K: infeasible | 7 → 7 | 0.099 | ok | 33.1 | 60930 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $9.3K | $9.3K | $0.0K | 0.343% | -$4.5K | — | 0 → 0 | 0.777 | ok | 37.8 | 65888 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K/yr | $15.2K | $0.1K | 0.422% | -$3.0K | $85.4K: infeasible | 7 → 7 | 0.700 | ok | 24.7 | 40025 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $9.1K | $0.0K | 0.153% | -$4.2K | age 49: infeasible | 0 → 0 | 0.494 | ok | 10.3 | 28400 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | 0.151 | ok | 19.0 | 69758 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $77.5K/yr | $33.8K | $2.2K | 6.517% | — | $78.0K: infeasible | 44 → 45 | 0.132 | ok | 109.1 | 120473 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 14 → 14 | 0.151 | ok | 18.4 | 71081 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $592.9K | $592.9K | $0.1K | 0.010% | -$12.6K | — | 24 → 26 | 0.104 | ok | 62.9 | 249263 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.6K/yr | $509.9K | $0.0K | 0.002% | -$20.3K | $87.1K: infeasible | 27 → 27 | 0.057 | ok | 39.3 | 221153 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $158.1K | $0.0K | 0.006% | -$40.3K | age 62: infeasible | 26 → 26 | 0.040 | ok | 20.1 | 92412 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | $0.0K | 0.000% | -$18.0K | — | 1 → 1 | 0.082 | ok | 39.7 | 172427 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.9K/yr | $500.0K | $0.0K | 0.010% | -$11.4K | $102.4K: infeasible | 1 → 1 | 0.116 | ok | 16.7 | 103421 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $108.5K | $0.2K | 0.226% | -$12.2K | age 52: infeasible | 12 → 13 | 0.145 | ok | 16.9 | 84825 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | $0.0K | 0.000% | -$5.4K | — | 3 → 3 | 0.006 | ok | 62.1 | 126732 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.1K/yr | $528.3K | $0.3K | 0.055% | -$92.7K | $137.6K: infeasible | 30 → 1 | 0.075 | ok | 47.5 | 216050 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | $0.0K | 0.003% | -$38.6K | — | 1 → 1 | 0.011 | ok | 117.4 | 394594 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $117.1K/yr | $0.2K | $0.0K | 0.000% | — | $117.6K: infeasible | 36 → 36 | 0.022 | ok | 15.5 | 69627 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 5 → 5 | 0.021 | ok | 7.2 | 37080 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.3K/yr | $500.2K | $0.0K | 0.000% | -$4.4K | $33.8K: infeasible | 18 → 18 | 0.599 | ok | 54.1 | 265138 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 5 → 5 | 0.021 | ok | 6.1 | 37475 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6298.1K | $6298.1K | $0.0K | 0.000% | -$103.8K | — | 2 → 2 | 0.044 | ok | 175.6 | 166218 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $150.9K/yr | $502.9K | $1.5K | 0.298% | -$126.1K | $151.4K: infeasible | 9 → 20 | 0.133 | ok | 54.0 | 92881 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3444.2K | $3.6K | 0.103% | -$135.2K | — | 17 → 17 | 0.425 | ok | 63.8 | 87928 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 1 → 1 | 0.176 | ok | 8.3 | 45597 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.3K/yr | $0.1K | $0.0K | 0.000% | — | $99.8K: infeasible | 10 → 10 | 0.156 | ok | 28.1 | 142751 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | 0.000 | ok | 15.1 | 60596 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.3K/yr | $298.1K | $2.4K | 0.818% | -$79.0K | $76.8K: infeasible | 39 → 24 | 0.240 | ok | 189.9 | 431202 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 17 → 17 | 0.000 | ok | 24.8 | 66583 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6439.9K | $6439.9K | $0.2K | 0.004% | $0.2K | — | 22 → 21 | 0.228 | ok | 87.3 | 118803 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $117.8K/yr | $2077.7K | $0.0K | 0.000% | $38.5K | $118.3K: infeasible | 26 → 26 | 0.410 | ok | 86.4 | 97950 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 47 | $3683.8K | $2.1K | 0.056% | -$41.4K | age 46: infeasible | 19 → 19 | 0.135 | ok | 43.9 | 76715 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $74.0K | $74.0K | $0.1K | 0.133% | — | — | 35 → 35 | 0.394 | ok | 70.8 | 63609 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $77.5K/yr | $500.4K | $0.0K | 0.004% | -$106.5K | $78.0K: infeasible | 17 → 17 | 0.345 | ok | 44.3 | 57476 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $74.0K | $0.1K | 0.133% | — | age 54: infeasible | 35 → 35 | 0.477 | ok | 24.7 | 45232 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6787.0K | $6787.0K | $10.9K | 0.161% | -$296.1K | — | 26 → 0 | 0.620 | ok | 103.9 | 169846 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.9K/yr | $500.4K | $0.2K | 0.035% | -$94.1K | $144.4K: infeasible | 38 → 19 | 0.110 | ok | 70.1 | 96390 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3643.4K | $0.7K | 0.020% | -$349.3K | — | 36 → 36 | 0.455 | ok | 43.3 | 125401 |
| N · max-end-balance | $1271.4K | $1271.4K | $0.1K | 0.008% | -$58.1K | — | 19 → 18 | 0.139 | ok | 52.4 | 119912 |
| N · max-sustainable-spending | $119.4K/yr | $15.7K | $15.8K | 101.026% | — | $119.9K: infeasible | 21 → 21 | 0.228 | ok | 21.0 | 38387 |
| N-owned · max-end-balance | $1382.2K | $1382.2K | $0.0K | 0.000% | -$168.9K | — | 4 → 4 | 0.174 | ok | 129.8 | 468839 |
| N-owned · max-sustainable-spending | $121.2K/yr | $3.8K | $0.0K | 0.000% | — | $121.7K: infeasible | 27 → 27 | 0.076 | ok | 26.8 | 99494 |
| O · max-end-balance | $4398.8K | $4398.8K | $0.0K | 0.000% | -$36.1K | — | 13 → 13 | 0.329 | ok | 29.2 | 74082 |
| O · max-sustainable-spending | $212.0K/yr | $3.4K | $0.0K | 0.070% | — | $212.6K: infeasible | 21 → 21 | 0.048 | ok | 15.7 | 36035 |
| O · min-retirement-age | age 58 | $296.7K | $0.0K | 0.000% | -$94.6K | age 57: infeasible | 33 → 33 | 0.228 | ok | 23.7 | 84780 |
| O-owned · max-end-balance | $4416.3K | $4416.3K | $0.0K | 0.000% | -$53.6K | — | 16 → 16 | 0.388 | ok | 77.4 | 278541 |
| O-owned · max-sustainable-spending | $212.1K/yr | $0.0K | $0.0K | 0.000% | — | $212.6K: infeasible | 21 → 21 | 0.063 | ok | 17.3 | 57638 |
| O-owned · min-retirement-age | age 58 | $332.4K | $0.0K | 0.000% | -$130.3K | age 57: infeasible | 35 → 35 | 0.088 | ok | 33.6 | 122039 |
| P · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | 0.000 | ok | 2.1 | 13687 |
| P · max-sustainable-spending | $98.3K/yr | $11.5K | $0.1K | 0.697% | — | $98.8K: infeasible | 26 → 27 | 0.211 | ok | 24.1 | 57921 |
| P · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 14 → 14 | 0.000 | ok | 2.4 | 14851 |
| P-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 10 → 10 | 0.000 | ok | 5.1 | 30748 |
| P-owned · max-sustainable-spending | $99.2K/yr | $1.2K | $0.0K | 0.177% | — | $99.7K: infeasible | 27 → 27 | 0.089 | ok | 20.1 | 89889 |
| P-owned · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 10 → 10 | 0.000 | ok | 4.9 | 30757 |
| Q · max-end-balance | $3114.8K | $3114.8K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 16.7 | 9348 |
| Q · max-sustainable-spending | $221.4K/yr | $3.3K | $0.0K | 1.106% | — | $221.9K: infeasible | 21 → 21 | 0.073 | ok | 27.1 | 109454 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | $0.0K | 0.000% | -$83.8K | — | 2 → 2 | 0.068 | ok | 66.4 | 73702 |
| Q-owned · max-sustainable-spending | $221.8K/yr | $0.8K | $0.0K | 0.406% | — | $222.4K: infeasible | 20 → 20 | 0.146 | ok | 26.9 | 115748 |
| R · max-end-balance | $1944.0K | $1944.0K | $0.0K | 0.000% | -$59.8K | — | 11 → 10 | 0.070 | ok | 61.9 | 123367 |
| R · max-sustainable-spending | $107.6K/yr | $35.8K | $0.1K | 0.284% | — | $108.1K: infeasible | 6 → 6 | 0.031 | ok | 31.8 | 39408 |
| R-owned · max-end-balance | $2148.8K | $2148.8K | $3.7K | 0.174% | -$264.6K | — | 28 → 28 | 0.416 | ok | 163.5 | 462385 |
| R-owned · max-sustainable-spending | $107.9K/yr | $134.8K | $0.1K | 0.039% | — | $108.4K: infeasible | 30 → 30 | 0.466 | ok | 61.8 | 100242 |
| S · max-end-balance | $3024.9K | $3024.9K | $0.0K | 0.002% | -$13.9K | — | 13 → 13 | 0.647 | ok | 39.0 | 67029 |
| S · max-sustainable-spending | $122.9K/yr | $79.5K | $0.6K | 0.786% | — | $123.4K: infeasible | 35 → 35 | 0.168 | ok | 23.2 | 46690 |
| S-owned · max-end-balance | $3266.5K | $3266.5K | $0.0K | 0.000% | -$255.5K | — | 18 → 33 | 0.686 | ok | 122.1 | 328967 |
| S-owned · max-sustainable-spending | $122.5K/yr | $176.0K | $4.4K | 2.471% | — | $123.0K: **feasible** | 36 → 36 | 0.271 | ok | 33.6 | 88707 |
| T · max-end-balance | $1062.4K | $1062.4K | $0.1K | 0.008% | -$78.7K | — | 18 → 18 | 0.124 | ok | 31.9 | 94462 |
| T · max-sustainable-spending | $265.2K/yr | $17.5K | $0.3K | 1.820% | — | $265.9K: infeasible | 20 → 17 | 0.109 | ok | 32.8 | 138016 |
| T-owned · max-end-balance | $1154.9K | $1154.9K | $0.5K | 0.039% | -$171.2K | — | 0 → 0 | 0.206 | ok | 75.5 | 366512 |
| T-owned · max-sustainable-spending | $269.3K/yr | $4.9K | $0.1K | 2.832% | — | $270.0K: infeasible | 24 → 24 | 0.134 | ok | 67.4 | 360748 |
| X-fireopt-2026-05-29 · max-end-balance | $5062.9K | $5062.9K | $0.0K | 0.000% | -$88.9K | — | 6 → 6 | 0.245 | ok | 205.6 | 561033 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $194.3K/yr | $373.7K | $2.8K | 0.744% | — | $194.8K: infeasible | 25 → 26 | 0.110 | ok | 78.3 | 194489 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $555.2K | $0.0K | 0.000% | -$29.5K | age 54: infeasible | 11 → 11 | 0.171 | ok | 37.1 | 94605 |
| X-fireopt-optimized · max-end-balance | $12808.8K | $12808.8K | $0.0K | 0.000% | -$59.4K | — | 9 → 9 | 0.060 | ok | 110.9 | 362084 |
| X-fireopt-optimized · max-sustainable-spending | $227.8K/yr | $164.3K | $5.9K | 3.567% | — | $228.4K: infeasible | 13 → 16 | 0.360 | ok | 74.9 | 129880 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2684.2K | $5.2K | 0.192% | -$54.1K | age 53: infeasible | 42 → 42 | 0.203 | ok | 49.7 | 127522 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2850.0K | $2850.0K | $0.1K | 0.002% | -$86.2K | — | 0 → 0 | 0.278 | ok | 174.1 | 394056 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $181.0K/yr | $1.0K | $0.0K | 0.002% | — | $181.5K: infeasible | 42 → 42 | 0.169 | ok | 43.9 | 126385 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $408.0K | $0.0K | 0.003% | -$208.2K | age 55: infeasible | 1 → 1 | 0.234 | ok | 58.0 | 114443 |
| Z58 · max-end-balance | $598.2K | $598.2K | $0.3K | 0.058% | -$10.3K | — | 9 → 6 | 0.063 | ok | 21.7 | 172561 |
| Z58 · max-sustainable-spending | $122.5K/yr | $0.3K | $0.0K | 0.000% | — | $123.0K: infeasible | 29 → 29 | 0.188 | ok | 78.9 | 239766 |
| Z65 · max-end-balance | $1134.7K | $1134.7K | $0.0K | 0.000% | -$11.5K | — | 11 → 11 | 0.550 | ok | 50.7 | 131462 |
| Z65 · max-sustainable-spending | $150.6K/yr | $2.6K | $0.0K | 0.000% | — | $151.1K: infeasible | 25 → 25 | 0.430 | ok | 46.6 | 219795 |
| Z65 · min-retirement-age | age 58 | $598.5K | $0.0K | 0.003% | -$10.7K | — | 7 → 7 | 0.053 | ok | 11.5 | 102381 |
