# Scorecard diff — v2 vs v1, full set

Generated 2026-12-03 03:18. 244 paired runs.

## Win / tie / loss (goal headline)

| goal | wins | ties | losses | median Δ | worst Δ |
|---|---|---|---|---|---|
| max-end-balance | 58 | 25 | 6 | $1.9K | -$17.0K |
| max-sustainable-spending | 12 | 72 | 5 | $0.2K | -$9.5K |
| min-retirement-age | 1 | 59 | 6 | 0 yr | 5 yr |

## Losses (triage each in redesign-plan §0.5)

| run | base | candidate | Δ | candidate gap | base gap |
|---|---|---|---|---|---|
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6456.8K | $6439.9K | -$17.0K | $0.2K | $0.0K |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $5921.8K | $5910.1K | -$11.8K | $62.8K | $0.0K |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $127.2K/yr | $117.8K/yr | -$9.5K | $0.0K | $0.0K |
| D · max-end-balance | $5573.1K | $5564.0K | -$9.1K | $0.0K | $0.0K |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $78.9K | $74.0K | -$4.9K | $0.1K | $4.9K |
| S-owned · max-sustainable-spending | $123.5K/yr | $122.5K/yr | -$1.0K | $4.4K | $0.0K |
| D · max-sustainable-spending | $93.7K/yr | $92.8K/yr | -$0.8K | $0.6K | $0.0K |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.5K/yr | $127.8K/yr | -$0.7K | $2.7K | $0.0K |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.9K/yr | $115.3K/yr | -$0.5K | $1.5K | $0.0K |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | -$0.0K | $0.0K | $0.0K |
| F · min-retirement-age | age 54 | age 59 | 5 yr | $0.4K | $0.0K |
| F-owned · min-retirement-age | age 54 | age 59 | 5 yr | $0.0K | $0.0K |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | -$0.0K | $0.0K | $0.0K |
| B · min-retirement-age | age 53 | age 55 | 2 yr | $0.0K | $0.0K |
| B-owned · min-retirement-age | age 53 | age 55 | 2 yr | $0.7K | $0.0K |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 45 | age 47 | 2 yr | $2.1K | $0.0K |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 55 | age 56 | 1 yr | $1.4K | $0.0K |

## Runtime (Node)

| | median | p95 | max | total |
|---|---|---|---|---|
| v1 | 17.3s | 132.1s | 204.5s | 8555s |
| v2 | 25.6s | 116.6s | 269.3s | 9771s |

## Gates (candidate)

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | ❌ | 89 | 6 |  |
| G2 Max Spending quality | ❌ | 89 | 5 |  |
| G3 Earliest Retire quality | ❌ | 66 | 15 |  |
| G4 Local optimality | ❌ | 244 | 26 |  |
| G5 Floor | ❌ | 152 | 2 |  |
| G6 Start independence | ❌ | 244 | 50 |  |
| G7 Stability | ❌ | 244 | 145 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | ❌ | 244 | 47 | D3 (amended): paired Node timings only; scorecard seconds are not; browser timing is §9.3 |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | ✅ | 244 | 0 |  |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G1 Max End quality**

- D · max-end-balance: $5564.0K < v-base $5573.1K (-$9.1K)
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: $5910.1K < v-base $5921.8K (-$11.8K)
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance: $3654.1K < v-base $3654.1K (-$0.0K)
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance: $1305.3K < v-base $1305.3K (-$0.0K)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: $6439.9K < v-base $6456.8K (-$17.0K)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: $74.0K < v-base $78.9K (-$4.9K)

**G2 Max Spending quality**

- D · max-sustainable-spending: spend $92.8K < $93.7K − $0.5K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: spend $127.8K < $128.5K − $0.5K
- M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: spend $115.3K < $115.9K − $0.5K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: spend $117.8K < $127.2K − $0.5K
- S-owned · max-sustainable-spending: spend $122.5K < $123.5K − $0.5K

**G3 Earliest Retire quality**

- B · min-retirement-age: age 55 > 53
- B-owned · min-retirement-age: age 55 > 53
- F · min-retirement-age: age 59 > 54
- F-owned · min-retirement-age: age 59 > 54
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age: same age, metric -$46.6K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: same age, metric -$72.2K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age: same age, metric -$2.1K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: same age, metric -$6.9K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: age 56 > 55
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: same age, metric -$0.7K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: same age, metric -$19.3K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: age 47 > 45
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age: same age, metric -$70.3K
- X-fireopt-2026-05-29 · min-retirement-age: same age, metric -$25.0K
- X-fireopt-optimized · min-retirement-age: same age, metric -$79.8K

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

**G9 Runtime**

- (all): median per-run ratio 1.37× > 1.00×
- A-owned · max-end-balance: 97.0s > max(1.2 × 43.4s, 60s)
- B-owned · max-end-balance: 131.8s > max(1.2 × 29.3s, 60s)
- C-owned · max-end-balance: 96.1s > max(1.2 × 41.9s, 60s)
- D-owned · max-end-balance: 104.8s > max(1.2 × 43.7s, 60s)
- F-owned · max-end-balance: 67.7s > max(1.2 × 33.5s, 60s)
- G · max-end-balance: 75.8s > max(1.2 × 7.1s, 60s)
- G-owned · max-end-balance: 70.4s > max(1.2 × 34.0s, 60s)
- H · max-end-balance: 65.0s > max(1.2 × 2.6s, 60s)
- H-owned · max-end-balance: 93.8s > max(1.2 × 39.4s, 60s)
- I-owned · max-end-balance: 123.1s > max(1.2 × 59.4s, 60s)
- J · max-end-balance: 105.3s > max(1.2 × 6.4s, 60s)
- J-owned · max-end-balance: 110.7s > max(1.2 × 79.3s, 60s)
- K-owned · max-end-balance: 93.5s > max(1.2 × 37.1s, 60s)
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: 269.3s > max(1.2 × 85.3s, 60s)
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending: 260.7s > max(1.2 × 119.1s, 60s)
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: 94.7s > max(1.2 × 76.0s, 60s)
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: 92.3s > max(1.2 × 66.3s, 60s)
- M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance: 70.8s > max(1.2 × 9.2s, 60s)
- M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance: 61.7s > max(1.2 × 8.7s, 60s)
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance: 65.5s > max(1.2 × 11.0s, 60s)
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance: 80.8s > max(1.2 × 59.1s, 60s)
- M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance: 72.3s > max(1.2 × 27.2s, 60s)
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: 107.0s > max(1.2 × 17.9s, 60s)
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: 78.2s > max(1.2 × 17.8s, 60s)
- M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending: 69.2s > max(1.2 × 46.3s, 60s)
- M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance: 60.3s > max(1.2 × 31.5s, 60s)
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance: 62.9s > max(1.2 × 18.6s, 60s)
- M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance: 62.1s > max(1.2 × 13.3s, 60s)
- M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance: 117.4s > max(1.2 × 50.3s, 60s)
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance: 175.6s > max(1.2 × 19.9s, 60s)
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: 63.8s > max(1.2 × 20.2s, 60s)
- M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending: 189.9s > max(1.2 × 96.7s, 60s)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: 87.3s > max(1.2 × 43.1s, 60s)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: 86.4s > max(1.2 × 33.6s, 60s)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: 70.8s > max(1.2 × 25.6s, 60s)
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: 103.9s > max(1.2 × 58.9s, 60s)
- N-owned · max-end-balance: 129.8s > max(1.2 × 53.7s, 60s)
- Q-owned · max-end-balance: 66.4s > max(1.2 × 13.6s, 60s)
- R · max-end-balance: 61.9s > max(1.2 × 6.1s, 60s)
- … 7 more

</details>
