# Scorecard diff — v2 vs v1, full set

Generated 2026-11-24 21:22. 244 paired runs.

## Win / tie / loss (goal headline)

| goal | wins | ties | losses | median Δ | worst Δ |
|---|---|---|---|---|---|
| max-end-balance | 60 | 26 | 3 | $1.8K | -$16.8K |
| max-sustainable-spending | 12 | 72 | 5 | $0.2K | -$5.5K |
| min-retirement-age | 1 | 60 | 5 | 0 yr | 5 yr |

## Losses (triage each in redesign-plan §0.5)

| run | base | candidate | Δ | candidate gap | base gap |
|---|---|---|---|---|---|
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $89.8K | $73.1K | -$16.8K | — | $3.5K |
| X-fireopt-2026-05-29 · max-sustainable-spending | $194.2K/yr | $188.7K/yr | -$5.5K | — | $7.6K |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.6K/yr | $100.3K/yr | -$1.3K | — | $19.9K |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.5K/yr | $127.8K/yr | -$0.7K | — | $14.6K |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.5K/yr | $64.9K/yr | -$0.6K | — | $0.5K |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.9K/yr | $115.3K/yr | -$0.5K | — | $2.2K |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | -$0.0K | — | $0.0K |
| F · min-retirement-age | age 54 | age 59 | 5 yr | — | $0.0K |
| F-owned · min-retirement-age | age 54 | age 59 | 5 yr | — | $0.9K |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | -$0.0K | — | $0.0K |
| B · min-retirement-age | age 53 | age 55 | 2 yr | — | $94.6K |
| B-owned · min-retirement-age | age 53 | age 55 | 2 yr | — | $43.0K |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 45 | age 47 | 2 yr | — | $87.6K |

## Runtime (Node)

| | median | p95 | max | total |
|---|---|---|---|---|
| v1 | 24.2s | 256.3s | 2925.8s | 24771s |
| v2 | 23.7s | 87.7s | 176.6s | 7815s |

## Gates (candidate)

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | ❌ | 89 | 3 |  |
| G2 Max Spending quality | ❌ | 89 | 5 |  |
| G3 Earliest Retire quality | ❌ | 66 | 10 |  |
| G4 Local optimality | — | 0 | 0 |  |
| G5 Floor | — | 0 | 0 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | ❌ | 244 | 14 | D3 (amended): paired Node timings only; scorecard seconds are not; browser timing is §9.3 |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | ❌ | 244 | 2 |  |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G1 Max End quality**

- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance: $3654.1K < v-base $3654.1K (-$0.0K)
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance: $1305.3K < v-base $1305.3K (-$0.0K)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: $73.1K < v-base $89.8K (-$16.8K)

**G2 Max Spending quality**

- M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending: spend $64.9K < $65.5K − $0.5K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: spend $127.8K < $128.5K − $0.5K
- M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending: spend $100.3K < $101.6K − $0.5K
- M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: spend $115.3K < $115.9K − $0.5K
- X-fireopt-2026-05-29 · max-sustainable-spending: spend $188.7K < $194.2K − $0.5K

**G3 Earliest Retire quality**

- A-owned · min-retirement-age: same age, metric -$1.1K
- B · min-retirement-age: age 55 > 53
- B-owned · min-retirement-age: age 55 > 53
- F · min-retirement-age: age 59 > 54
- F-owned · min-retirement-age: age 59 > 54
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: same age, metric -$8.1K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: same age, metric -$2.9K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: age 47 > 45
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age: same age, metric -$271.9K
- X-fireopt-optimized · min-retirement-age: same age, metric -$24.6K

**G9 Runtime**

- B-owned · max-end-balance: 112.2s > max(1.2 × 58.4s, 60s)
- H-owned · max-end-balance: 61.4s > max(1.2 × 50.0s, 60s)
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: 74.2s > max(1.2 × 24.9s, 60s)
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending: 62.7s > max(1.2 × 24.4s, 60s)
- M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance: 62.0s > max(1.2 × 41.5s, 60s)
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: 84.7s > max(1.2 × 36.6s, 60s)
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: 69.6s > max(1.2 × 28.1s, 60s)
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance: 80.0s > max(1.2 × 19.0s, 60s)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: 90.4s > max(1.2 × 35.9s, 60s)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending: 66.6s > max(1.2 × 42.8s, 60s)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: 85.8s > max(1.2 × 12.9s, 60s)
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: 74.9s > max(1.2 × 46.1s, 60s)
- N-owned · max-end-balance: 126.7s > max(1.2 × 101.5s, 60s)
- Q-owned · max-end-balance: 60.4s > max(1.2 × 26.1s, 60s)

**G12 Presentation**

- max-end-balance: median conversion years 5 > 0
- max-end-balance: median total variation 1.86 > 1.84

</details>
