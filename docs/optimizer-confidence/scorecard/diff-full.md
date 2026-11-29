# Scorecard diff — v2 vs v1, full set

Generated 2026-11-28 23:26. 244 paired runs.

## Win / tie / loss (goal headline)

| goal | wins | ties | losses | median Δ | worst Δ |
|---|---|---|---|---|---|
| max-end-balance | 60 | 26 | 3 | $1.9K | -$16.8K |
| max-sustainable-spending | 12 | 75 | 2 | $0.2K | -$0.7K |
| min-retirement-age | 1 | 60 | 5 | 0 yr | 5 yr |

## Losses (triage each in redesign-plan §0.5)

| run | base | candidate | Δ | candidate gap | base gap |
|---|---|---|---|---|---|
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $89.8K | $73.1K | -$16.8K | $0.1K | $3.5K |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.5K/yr | $127.8K/yr | -$0.7K | $4.1K | $14.6K |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.9K/yr | $115.3K/yr | -$0.5K | $1.5K | $2.2K |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | -$0.0K | $0.0K | $0.0K |
| F · min-retirement-age | age 54 | age 59 | 5 yr | $3.0K | $0.0K |
| F-owned · min-retirement-age | age 54 | age 59 | 5 yr | $0.0K | $0.9K |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | -$0.0K | $0.0K | $0.0K |
| B · min-retirement-age | age 53 | age 55 | 2 yr | $0.0K | $94.6K |
| B-owned · min-retirement-age | age 53 | age 55 | 2 yr | $0.0K | $43.0K |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 45 | age 47 | 2 yr | $0.1K | $87.6K |

## Runtime (Node)

| | median | p95 | max | total |
|---|---|---|---|---|
| v1 | 24.2s | 256.3s | 2925.8s | 24771s |
| v2 | 18.1s | 76.3s | 126.0s | 6318s |

## Gates (candidate)

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | ❌ | 89 | 3 |  |
| G2 Max Spending quality | ❌ | 89 | 2 |  |
| G3 Earliest Retire quality | ❌ | 66 | 8 |  |
| G4 Local optimality | ❌ | 244 | 23 |  |
| G5 Floor | ✅ | 152 | 0 |  |
| G6 Start independence | — | 0 | 0 |  |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | ❌ | 244 | 6 | D3 (amended): paired Node timings only; scorecard seconds are not; browser timing is §9.3 |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | ✅ | 244 | 0 |  |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G1 Max End quality**

- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance: $3654.1K < v-base $3654.1K (-$0.0K)
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance: $1305.3K < v-base $1305.3K (-$0.0K)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: $73.1K < v-base $89.8K (-$16.8K)

**G2 Max Spending quality**

- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: spend $127.8K < $128.5K − $0.5K
- M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: spend $115.3K < $115.9K − $0.5K

**G3 Earliest Retire quality**

- B · min-retirement-age: age 55 > 53
- B-owned · min-retirement-age: age 55 > 53
- F · min-retirement-age: age 59 > 54
- F-owned · min-retirement-age: age 59 > 54
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: same age, metric -$6.4K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: same age, metric -$1.8K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: age 47 > 45
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age: same age, metric -$47.8K

**G4 Local optimality**

- A · min-retirement-age: gap $0.7K (1.472%) > $0.1K
- A-owned · max-end-balance: gap $0.3K (0.013%) > $0.2K
- C-owned · min-retirement-age: gap $6.9K (20.291%) > $0.1K
- F · min-retirement-age: gap $3.0K (0.079%) > $0.4K
- F-owned · max-end-balance: gap $2.7K (0.038%) > $0.7K
- G-owned · min-retirement-age: gap $1.1K (0.158%) > $0.1K
- H · min-retirement-age: gap $0.2K (0.087%) > $0.1K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: gap $0.3K (0.026%) > $0.1K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: gap $0.2K (0.011%) > $0.1K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: gap $2.0K (1.752%) > $0.1K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: gap $1.3K (0.026%) > $0.5K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: gap $0.3K (0.014%) > $0.2K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: gap $0.8K (0.453%) > $0.1K
- M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: gap $0.9K (0.822%) > $0.1K
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age: gap $7.1K (0.204%) > $0.3K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: gap $0.1K (0.158%) > $0.1K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age: gap $0.1K (0.145%) > $0.1K
- R-owned · max-end-balance: gap $2.3K (0.108%) > $0.2K
- S · max-sustainable-spending: spend $122.8K is feasible
- T-owned · max-end-balance: gap $0.5K (0.039%) > $0.1K
- X-fireopt-2026-05-29 · min-retirement-age: gap $0.1K (0.024%) > $0.1K
- X-fireopt-optimized · max-end-balance: gap $1.4K (0.011%) > $1.3K
- X-retirement-optimizer-2026-07-31 · max-end-balance: gap $0.4K (0.015%) > $0.3K

**G9 Runtime**

- B-owned · max-end-balance: 85.9s > max(1.2 × 58.4s, 60s)
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: 60.4s > max(1.2 × 36.6s, 60s)
- M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance: 68.7s > max(1.2 × 19.0s, 60s)
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance: 93.8s > max(1.2 × 35.9s, 60s)
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance: 61.2s > max(1.2 × 12.9s, 60s)
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: 77.7s > max(1.2 × 46.1s, 60s)

</details>
