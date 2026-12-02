# Scorecard diff — v2 vs v1, full set

Generated 2026-12-02 01:05. 244 paired runs.

## Win / tie / loss (goal headline)

| goal | wins | ties | losses | median Δ | worst Δ |
|---|---|---|---|---|---|
| max-end-balance | 58 | 25 | 6 | $1.9K | -$17.0K |
| max-sustainable-spending | 12 | 72 | 5 | $0.2K | -$9.5K |
| min-retirement-age | 1 | 59 | 6 | 0 yr | 5 yr |

## Losses (triage each in redesign-plan §0.5)

| run | base | candidate | Δ | candidate gap | base gap |
|---|---|---|---|---|---|
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6456.8K | $6439.9K | -$17.0K | — | $0.0K |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $5921.8K | $5910.1K | -$11.8K | — | $0.0K |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $127.2K/yr | $117.8K/yr | -$9.5K | — | $0.0K |
| D · max-end-balance | $5573.1K | $5564.0K | -$9.1K | — | $0.0K |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $78.9K | $74.0K | -$4.9K | — | $4.9K |
| S-owned · max-sustainable-spending | $123.5K/yr | $122.5K/yr | -$1.0K | — | $0.0K |
| D · max-sustainable-spending | $93.7K/yr | $92.8K/yr | -$0.8K | — | $0.0K |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.5K/yr | $127.8K/yr | -$0.7K | — | $0.0K |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.9K/yr | $115.3K/yr | -$0.5K | — | $0.0K |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | -$0.0K | — | $0.0K |
| F · min-retirement-age | age 54 | age 59 | 5 yr | — | $0.0K |
| F-owned · min-retirement-age | age 54 | age 59 | 5 yr | — | $0.0K |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | -$0.0K | — | $0.0K |
| B · min-retirement-age | age 53 | age 55 | 2 yr | — | $0.0K |
| B-owned · min-retirement-age | age 53 | age 55 | 2 yr | — | $0.0K |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 45 | age 47 | 2 yr | — | $0.0K |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 55 | age 56 | 1 yr | — | $0.0K |

## Runtime (Node)

| | median | p95 | max | total |
|---|---|---|---|---|
| v1 | 17.3s | 132.1s | 204.5s | 8555s |
| v2 | 28.2s | 124.0s | 215.6s | 10438s |

## Gates (candidate)

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | ❌ | 89 | 6 |  |
| G2 Max Spending quality | ❌ | 89 | 5 |  |
| G3 Earliest Retire quality | ❌ | 66 | 15 |  |
| G4 Local optimality | — | 0 | 0 |  |
| G5 Floor | — | 0 | 0 |  |
| G6 Start independence | — | 0 | 0 |  |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | ❌ | 244 | 52 | D3 (amended): paired Node timings only; scorecard seconds are not; browser timing is §9.3 |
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

**G9 Runtime**

- (all): median per-run ratio 1.37× > 1.00×
- A · max-end-balance: 81.6s > max(1.2 × 3.2s, 60s)
- A-owned · max-end-balance: 113.8s > max(1.2 × 43.4s, 60s)
- B-owned · max-end-balance: 154.0s > max(1.2 × 29.3s, 60s)
- C · max-end-balance: 74.3s > max(1.2 × 6.6s, 60s)
- C-owned · max-end-balance: 111.0s > max(1.2 × 41.9s, 60s)
- D-owned · max-end-balance: 156.4s > max(1.2 × 43.7s, 60s)
- F-owned · max-end-balance: 73.2s > max(1.2 × 33.5s, 60s)
- G · max-end-balance: 95.0s > max(1.2 × 7.1s, 60s)
- G-owned · max-end-balance: 74.9s > max(1.2 × 34.0s, 60s)
- H · max-end-balance: 81.8s > max(1.2 × 2.6s, 60s)
- H-owned · max-end-balance: 132.2s > max(1.2 × 39.4s, 60s)
- I · max-end-balance: 68.1s > max(1.2 × 4.1s, 60s)
- I-owned · max-end-balance: 117.7s > max(1.2 × 59.4s, 60s)
- J · max-end-balance: 104.5s > max(1.2 × 6.4s, 60s)
- J-owned · max-end-balance: 114.9s > max(1.2 × 79.3s, 60s)
- K-owned · max-end-balance: 108.4s > max(1.2 × 37.1s, 60s)
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: 215.6s > max(1.2 × 85.3s, 60s)
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending: 175.8s > max(1.2 × 119.1s, 60s)
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: 109.2s > max(1.2 × 76.0s, 60s)
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: 72.9s > max(1.2 × 52.9s, 60s)
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: 81.5s > max(1.2 × 66.3s, 60s)
- M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance: 76.8s > max(1.2 × 9.2s, 60s)
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending: 66.7s > max(1.2 × 15.6s, 60s)
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance: 121.8s > max(1.2 × 59.1s, 60s)
- M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance: 68.9s > max(1.2 × 27.2s, 60s)
- M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending: 67.8s > max(1.2 × 29.7s, 60s)
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: 125.4s > max(1.2 × 17.9s, 60s)
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: 97.2s > max(1.2 × 17.8s, 60s)
- M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending: 71.3s > max(1.2 × 46.3s, 60s)
- M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance: 68.5s > max(1.2 × 18.6s, 60s)
- M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance: 66.1s > max(1.2 × 13.3s, 60s)
- M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending: 72.9s > max(1.2 × 12.0s, 60s)
- M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance: 120.8s > max(1.2 × 50.3s, 60s)
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance: 122.4s > max(1.2 × 19.9s, 60s)
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: 60.6s > max(1.2 × 20.2s, 60s)
- M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending: 189.4s > max(1.2 × 96.7s, 60s)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: 77.5s > max(1.2 × 43.1s, 60s)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: 81.2s > max(1.2 × 33.6s, 60s)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: 100.1s > max(1.2 × 25.6s, 60s)
- … 12 more

</details>
