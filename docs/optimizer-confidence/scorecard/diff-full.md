# Scorecard diff — crude vs v1, full set

Generated 2026-11-05 19:24. 244 paired runs.

## Win / tie / loss (goal headline)

| goal | wins | ties | losses | median Δ | worst Δ |
|---|---|---|---|---|---|
| max-end-balance | 45 | 25 | 19 | $0.0K | -$44.0K |
| max-sustainable-spending | 0 | 89 | 0 | — | — |
| min-retirement-age | 0 | 66 | 0 | NaN yr | NaN yr |

## Losses (triage each in redesign-plan §0.5)

| run | base | candidate | Δ | candidate gap | base gap |
|---|---|---|---|---|---|
| R-owned · max-end-balance | $2106.2K | $2062.2K | -$44.0K | — | $17.8K |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5178.0K | $5145.7K | -$32.3K | — | $7.8K |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $89.8K | $61.0K | -$28.9K | — | $3.5K |
| S-owned · max-end-balance | $3250.3K | $3236.5K | -$13.8K | — | $8.4K |
| I · max-end-balance | $2393.2K | $2384.3K | -$8.8K | $0.1K | $0.9K |
| K-owned · max-end-balance | $1390.7K | $1383.5K | -$7.2K | $9.6K | $5.2K |
| H · max-end-balance | $2825.6K | $2819.0K | -$6.6K | $2.0K | $1.0K |
| C · max-end-balance | $5430.3K | $5424.7K | -$5.6K | $0.1K | $0.1K |
| N-owned · max-end-balance | $1372.6K | $1368.5K | -$4.1K | — | $4.6K |
| G-owned · max-end-balance | $6137.5K | $6133.5K | -$4.0K | $2.4K | $2.1K |
| T · max-end-balance | $1059.0K | $1056.4K | -$2.6K | $1.6K | $2.0K |
| A · max-end-balance | $2288.4K | $2285.9K | -$2.6K | $0.0K | $1.8K |
| O · max-end-balance | $4397.0K | $4394.6K | -$2.4K | $0.1K | $0.7K |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1303.3K | -$2.0K | — | $0.0K |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $591.1K | $590.6K | -$0.5K | — | $1.0K |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4345.6K | $4345.2K | -$0.4K | — | $2.1K |
| K · max-end-balance | $1314.8K | $1314.5K | -$0.3K | $0.6K | $0.6K |
| Z65 · max-end-balance | $1132.7K | $1132.6K | -$0.1K | — | $1.7K |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | -$0.0K | — | $0.0K |

## Runtime (Node)

| | median | p95 | max | total |
|---|---|---|---|---|
| v1 | 24.2s | 256.3s | 2925.8s | 24771s |
| crude | 10.9s | 61.0s | 113.7s | 4345s |

## Gates (candidate)

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | ❌ | 89 | 19 |  |
| G2 Max Spending quality | ❌ | 89 | 71 |  |
| G3 Earliest Retire quality | ❌ | 66 | 14 |  |
| G4 Local optimality | ❌ | 83 | 49 |  |
| G5 Floor | ❌ | 51 | 1 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | ❌ | 83 | 62 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | ❌ | 244 | 32 | Node wall time; browser timing is §9.3 |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | ❌ | 244 | 4 |  |
| G-C Contracts | ❌ | 244 | 99 |  |

<details><summary>Gate failures</summary>

**G1 Max End quality**

- A · max-end-balance: $2285.9K < v-base $2288.4K (-$2.6K)
- C · max-end-balance: $5424.7K < v-base $5430.3K (-$5.6K)
- G-owned · max-end-balance: $6133.5K < v-base $6137.5K (-$4.0K)
- H · max-end-balance: $2819.0K < v-base $2825.6K (-$6.6K)
- I · max-end-balance: $2384.3K < v-base $2393.2K (-$8.8K)
- K · max-end-balance: $1314.5K < v-base $1314.8K (-$0.3K)
- K-owned · max-end-balance: $1383.5K < v-base $1390.7K (-$7.2K)
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance: $1303.3K < v-base $1305.3K (-$2.0K)
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: $5145.7K < v-base $5178.0K (-$32.3K)
- M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance: $4345.2K < v-base $4345.6K (-$0.4K)
- M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance: $1087.6K < v-base $1087.6K (-$0.0K)
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance: $590.6K < v-base $591.1K (-$0.5K)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: $61.0K < v-base $89.8K (-$28.9K)
- N-owned · max-end-balance: $1368.5K < v-base $1372.6K (-$4.1K)
- O · max-end-balance: $4394.6K < v-base $4397.0K (-$2.4K)
- R-owned · max-end-balance: $2062.2K < v-base $2106.2K (-$44.0K)
- S-owned · max-end-balance: $3236.5K < v-base $3250.3K (-$13.8K)
- T · max-end-balance: $1056.4K < v-base $1059.0K (-$2.6K)
- Z65 · max-end-balance: $1132.6K < v-base $1132.7K (-$0.1K)

**G2 Max Spending quality**

- A · max-sustainable-spending: spend $177.9K < $177.9K
- A-owned · max-sustainable-spending: spend $177.9K < $177.9K
- B · max-sustainable-spending: spend $170.9K < $171.1K
- B-owned · max-sustainable-spending: spend $170.9K < $171.1K
- C · max-sustainable-spending: spend $227.5K < $227.7K
- C-owned · max-sustainable-spending: spend $228.1K < $228.3K
- D · max-sustainable-spending: spend $94.2K < $94.5K
- D-owned · max-sustainable-spending: spend $94.0K < $94.5K
- E · max-sustainable-spending: spend $241.2K < $241.3K
- E-owned · max-sustainable-spending: spend $241.2K < $241.3K
- F · max-sustainable-spending: spend $252.0K < $252.7K
- F-owned · max-sustainable-spending: spend $252.6K < $252.7K
- G · max-sustainable-spending: spend $233.3K < $234.8K
- G-owned · max-sustainable-spending: spend $235.0K < $235.4K
- H · max-sustainable-spending: spend $191.1K < $191.8K
- I · max-sustainable-spending: spend $179.4K < $179.7K
- I-owned · max-sustainable-spending: spend $179.4K < $179.7K
- J · max-sustainable-spending: spend $253.5K < $253.7K
- J-owned · max-sustainable-spending: spend $253.5K < $254.8K
- L · max-sustainable-spending: spend $127.5K < $127.9K
- L-owned · max-sustainable-spending: spend $128.4K < $129.0K
- M · max-sustainable-spending: spend $121.3K < $121.5K
- M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending: spend $65.4K < $65.5K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: spend $163.3K < $163.4K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: spend $116.9K < $117.2K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: spend $127.9K < $128.5K
- M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending: spend $129.9K < $130.8K
- M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending: spend $127.0K < $127.2K
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending: spend $141.7K < $142.1K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending: spend $126.8K < $127.4K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending: spend $108.1K < $108.8K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending: spend $101.6K < $101.8K
- M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending: spend $85.3K < $85.3K
- M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: spend $80.6K < $80.9K
- M-owned · max-sustainable-spending: spend $122.1K < $122.7K
- M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending: spend $101.0K < $101.6K
- M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending: spend $73.3K < $73.4K
- M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending: spend $50.3K < $50.6K
- M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending: spend $42.7K < $43.0K
- M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending: spend $56.8K < $56.9K
- … 31 more

**G3 Earliest Retire quality**

- A · min-retirement-age: age 62 > 61
- A-owned · min-retirement-age: age 62 > 61
- B · min-retirement-age: age 55 > 53
- F · min-retirement-age: age 59 > 54
- F-owned · min-retirement-age: age 58 > 54
- H · min-retirement-age: same age, metric -$0.2K
- H-owned · min-retirement-age: same age, metric -$5.9K
- I · min-retirement-age: same age, metric -$12.2K
- I-owned · min-retirement-age: same age, metric -$39.5K
- J-owned · min-retirement-age: same age, metric -$0.8K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age: same age, metric -$4.8K
- M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age: same age, metric -$2.6K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: same age, metric -$26.8K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: age 49 > 45

**G4 Local optimality**

- A · min-retirement-age: gap $14.0K (2.235%) > $0.1K
- A-owned · max-end-balance: gap $1.2K (0.053%) > $0.2K
- A-owned · max-sustainable-spending: gap $0.9K (5.112%) > $0.1K
- A-owned · min-retirement-age: gap $0.8K (0.128%) > $0.1K
- B · max-sustainable-spending: gap $3.0K (15.387%) > $0.1K
- B · min-retirement-age: gap $96.9K (4.055%) > $0.2K
- B-owned · min-retirement-age: gap $0.6K (0.033%) > $0.2K
- C · max-sustainable-spending: gap $1.7K (16.105%) > $0.1K
- C-owned · max-end-balance: gap $2.7K (0.050%) > $0.5K
- C-owned · max-sustainable-spending: gap $1.8K (9.375%) > $0.1K
- C-owned · min-retirement-age: gap $0.7K (0.092%) > $0.1K
- D · max-sustainable-spending: gap $4.6K (11.205%) > $0.1K
- D-owned · min-retirement-age: gap $2.5K (0.096%) > $0.3K
- F · max-sustainable-spending: gap $2.5K (4.081%) > $0.1K
- F · min-retirement-age: gap $4.6K (0.122%) > $0.4K
- F-owned · max-end-balance: gap $12.9K (0.185%) > $0.7K
- F-owned · max-sustainable-spending: gap $1.0K (5.580%) > $0.1K
- F-owned · min-retirement-age: gap $1.3K (0.041%) > $0.3K
- G · max-end-balance: gap $1.1K (0.019%) > $0.6K
- G · max-sustainable-spending: gap $40.4K (56.326%) > $0.1K
- G-owned · max-end-balance: gap $2.4K (0.039%) > $0.6K
- G-owned · max-sustainable-spending: gap $2.9K (8.744%) > $0.1K
- G-owned · min-retirement-age: gap $0.7K (0.096%) > $0.1K
- H · max-end-balance: gap $2.0K (0.070%) > $0.3K
- H · max-sustainable-spending: gap $12.1K (42.604%) > $0.1K
- H · min-retirement-age: gap $0.5K (0.203%) > $0.1K
- H-owned · min-retirement-age: gap $1.5K (0.614%) > $0.1K
- I · max-sustainable-spending: gap $0.3K (1.226%) > $0.1K
- I · min-retirement-age: gap $12.6K (8.653%) > $0.1K
- I-owned · max-sustainable-spending: gap $1.3K (6.476%) > $0.1K
- I-owned · min-retirement-age: gap $7.4K (6.205%) > $0.1K
- J · min-retirement-age: gap $0.8K (0.011%) > $0.7K
- J-owned · max-end-balance: gap $11.8K (0.102%) > $1.2K
- J-owned · max-sustainable-spending: gap $0.2K (4.892%) > $0.1K
- K · max-end-balance: gap $0.6K (0.042%) > $0.1K
- K · max-sustainable-spending: gap $0.9K (11.529%) > $0.1K
- K-owned · max-end-balance: gap $9.6K (0.696%) > $0.1K
- K-owned · min-retirement-age: gap $1.3K (0.097%) > $0.1K
- N · max-end-balance: gap $0.1K (0.011%) > $0.1K
- N · max-sustainable-spending: gap $0.2K (1.757%) > $0.1K
- … 9 more

**G5 Floor**

- B · min-retirement-age: floor beats result by $96.9K

**G7 Stability**

- A · max-end-balance: spend×0.995 dist 0.059
- A · max-sustainable-spending: ret+0.25pt dist 0.109
- A · min-retirement-age: spend×0.995 dist 0.643; spend×1.005 dist 0.108; ret−0.25pt dist 0.149; ret+0.25pt dist 0.160
- A-owned · max-end-balance: spend×0.995 dist 0.185; spend×1.005 dist 0.170; ret−0.25pt dist 0.297; ret+0.25pt dist 0.138
- A-owned · max-sustainable-spending: ret−0.25pt dist 0.254; ret+0.25pt dist 0.187
- A-owned · min-retirement-age: spend×0.995 dist 1.008; spend×1.005 dist 0.442; ret−0.25pt dist 0.380; ret+0.25pt dist 0.327
- B · max-sustainable-spending: ret−0.25pt dist 0.078
- B-owned · max-end-balance: spend×0.995 dist 1.604; spend×1.005 dist 1.576; ret−0.25pt dist 1.434; ret+0.25pt dist 1.579
- B-owned · max-sustainable-spending: ret−0.25pt dist 0.167; ret+0.25pt dist 0.170
- B-owned · min-retirement-age: spend×0.995 dist 0.262; spend×1.005 dist 0.147; ret−0.25pt dist 0.298; ret+0.25pt dist 0.368
- C · max-end-balance: spend×1.005 dist 0.550; ret−0.25pt dist 0.528
- C · max-sustainable-spending: ret−0.25pt dist 0.209; ret+0.25pt dist 0.245
- C-owned · max-end-balance: spend×0.995 dist 1.054; spend×1.005 dist 0.988; ret−0.25pt dist 0.977; ret+0.25pt dist 0.114
- C-owned · max-sustainable-spending: ret−0.25pt dist 0.531; ret+0.25pt dist 0.948
- C-owned · min-retirement-age: spend×0.995 dist 0.371; spend×1.005 dist 0.329; ret−0.25pt dist 0.295; ret+0.25pt dist 0.363
- D · max-end-balance: spend×1.005 dist 0.498; ret−0.25pt dist 0.512; ret+0.25pt dist 0.465
- D · max-sustainable-spending: ret−0.25pt dist 0.168; ret+0.25pt dist 0.083
- D-owned · max-end-balance: spend×1.005 dist 0.078; ret+0.25pt dist 0.077
- F · max-sustainable-spending: spend×1.005 dist 0.069; ret−0.25pt dist 0.106; ret+0.25pt dist 0.760
- F · min-retirement-age: spend×1.005 dist 0.052; ret−0.25pt dist 0.074
- F-owned · max-end-balance: spend×0.995 dist 0.204; spend×1.005 dist 0.226; ret−0.25pt dist 0.677; ret+0.25pt dist 0.896
- F-owned · max-sustainable-spending: spend×1.005 dist 0.509; ret−0.25pt dist 0.524; ret+0.25pt dist 1.453
- F-owned · min-retirement-age: spend×0.995 dist 0.182; spend×1.005 dist 0.433; ret−0.25pt dist 0.281; ret+0.25pt dist 0.299
- G · max-end-balance: spend×0.995 dist 0.128; spend×1.005 dist 0.158; ret−0.25pt dist 0.178; ret+0.25pt dist 0.511
- G · max-sustainable-spending: ret−0.25pt dist 0.171; ret+0.25pt dist 0.167
- G-owned · max-end-balance: spend×0.995 dist 0.126; spend×1.005 dist 0.102; ret−0.25pt dist 0.183; ret+0.25pt dist 0.677
- G-owned · max-sustainable-spending: ret−0.25pt dist 0.781; ret+0.25pt dist 0.404
- G-owned · min-retirement-age: spend×0.995 dist 0.082; spend×1.005 dist 0.054; ret−0.25pt dist 0.233; ret+0.25pt dist 0.219
- H · max-end-balance: spend×0.995 dist 0.198; spend×1.005 dist 0.121; ret−0.25pt dist 0.102; ret+0.25pt dist 0.172; spend×0.995/spend×1.005 asymmetric $40.3K / -$36.1K
- H · max-sustainable-spending: ret−0.25pt dist 0.170; ret+0.25pt dist 0.182
- H · min-retirement-age: spend×0.995 dist 0.174; spend×1.005 dist 0.246; ret−0.25pt dist 0.155; ret+0.25pt dist 0.261
- H-owned · max-end-balance: spend×0.995 dist 0.446; spend×1.005 dist 0.332; ret−0.25pt dist 0.357; ret+0.25pt dist 0.290; spend×0.995/spend×1.005 asymmetric $38.4K / -$44.8K
- H-owned · min-retirement-age: spend×0.995 dist 0.107; spend×1.005 dist 0.131; ret−0.25pt dist 0.218; ret+0.25pt dist 0.274
- I · max-end-balance: spend×0.995 dist 0.052
- I · max-sustainable-spending: ret−0.25pt dist 0.266; ret+0.25pt dist 0.150
- I · min-retirement-age: spend×0.995 dist 0.117; spend×1.005 dist 0.542; ret−0.25pt dist 0.140; ret+0.25pt dist 0.097
- I-owned · max-sustainable-spending: ret−0.25pt dist 0.174; ret+0.25pt dist 0.145
- I-owned · min-retirement-age: spend×0.995 dist 0.564; ret−0.25pt dist 0.846; ret+0.25pt dist 0.670
- J · max-sustainable-spending: ret+0.25pt dist 0.069
- J-owned · max-end-balance: spend×0.995 dist 0.569; spend×1.005 dist 0.561; ret−0.25pt dist 0.654; ret+0.25pt dist 0.598
- … 22 more

**G9 Runtime**

- A · max-end-balance: 12.5s > 1.2 × 7.8s
- A · max-sustainable-spending: 27.6s > 1.2 × 12.9s
- A · min-retirement-age: 28.7s > 1.2 × 19.7s
- B · max-sustainable-spending: 20.8s > 1.2 × 15.8s
- C · max-sustainable-spending: 36.8s > 1.2 × 16.3s
- D · max-sustainable-spending: 59.4s > 1.2 × 25.2s
- F · max-sustainable-spending: 26.2s > 1.2 × 13.4s
- G · max-sustainable-spending: 54.0s > 1.2 × 16.3s
- H · max-end-balance: 7.1s > 1.2 × 3.9s
- H · max-sustainable-spending: 23.4s > 1.2 × 14.4s
- H · min-retirement-age: 30.8s > 1.2 × 14.9s
- I · max-sustainable-spending: 21.1s > 1.2 × 14.5s
- I · min-retirement-age: 27.6s > 1.2 × 17.7s
- J · max-sustainable-spending: 35.9s > 1.2 × 18.8s
- J · min-retirement-age: 50.3s > 1.2 × 26.5s
- K · max-end-balance: 9.0s > 1.2 × 5.8s
- K · max-sustainable-spending: 21.5s > 1.2 × 10.6s
- M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending: 28.6s > 1.2 × 14.4s
- M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending: 11.0s > 1.2 × 4.3s
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending: 20.8s > 1.2 × 13.8s
- M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending: 17.9s > 1.2 × 10.4s
- M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending: 32.1s > 1.2 × 11.1s
- M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending: 12.7s > 1.2 × 10.1s
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending: 47.9s > 1.2 × 21.2s
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending: 33.9s > 1.2 × 18.0s
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: 66.2s > 1.2 × 42.8s
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending: 23.4s > 1.2 × 12.2s
- N · max-end-balance: 11.4s > 1.2 × 8.0s
- N · max-sustainable-spending: 31.8s > 1.2 × 14.5s
- O · max-end-balance: 7.7s > 1.2 × 5.9s
- O · max-sustainable-spending: 21.3s > 1.2 × 12.9s
- P · max-sustainable-spending: 25.1s > 1.2 × 14.2s

**G12 Presentation**

- max-end-balance: median conversion years 9 > 0
- max-end-balance: median total variation 2.53 > 1.84
- max-sustainable-spending: median conversion years 12 > 11
- max-sustainable-spending: median total variation 4.32 > 3.42

**G-C Contracts**

- A-owned · max-end-balance: round-trip-conversion
- A-owned · max-sustainable-spending: round-trip-conversion
- A-owned · min-retirement-age: round-trip-conversion
- B-owned · max-end-balance: round-trip-conversion
- B-owned · max-sustainable-spending: round-trip-conversion
- B-owned · min-retirement-age: round-trip-conversion
- C-owned · max-end-balance: round-trip-conversion
- C-owned · max-sustainable-spending: round-trip-conversion
- C-owned · min-retirement-age: round-trip-conversion
- D-owned · max-sustainable-spending: round-trip-conversion
- D-owned · min-retirement-age: round-trip-conversion
- F-owned · max-end-balance: round-trip-conversion
- F-owned · max-sustainable-spending: round-trip-conversion
- F-owned · min-retirement-age: round-trip-conversion
- G-owned · max-end-balance: round-trip-conversion
- G-owned · max-sustainable-spending: round-trip-conversion
- G-owned · min-retirement-age: round-trip-conversion
- H-owned · max-end-balance: round-trip-conversion
- H-owned · max-sustainable-spending: round-trip-conversion
- H-owned · min-retirement-age: round-trip-conversion
- I-owned · max-end-balance: round-trip-conversion
- I-owned · max-sustainable-spending: round-trip-conversion
- I-owned · min-retirement-age: round-trip-conversion
- J-owned · max-end-balance: round-trip-conversion
- J-owned · max-sustainable-spending: round-trip-conversion
- J-owned · min-retirement-age: round-trip-conversion
- K-owned · max-end-balance: round-trip-conversion
- K-owned · max-sustainable-spending: round-trip-conversion
- K-owned · min-retirement-age: round-trip-conversion
- L-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: round-trip-conversion
- … 59 more

</details>
