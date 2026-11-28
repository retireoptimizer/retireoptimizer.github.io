# Scorecard — v2, full set

Generated 2026-11-28 17:09 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 17.0s, p95 68.1s, total 5648s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 244 | 69 |  |
| G5 Floor | ✅ | 152 | 0 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- A · max-sustainable-spending: gap $1.8K (17.534%) > $0.1K
- A · min-retirement-age: gap $0.7K (1.472%) > $0.1K
- A-owned · max-end-balance: gap $0.4K (0.015%) > $0.2K
- A-owned · max-sustainable-spending: gap $0.8K (30.892%) > $0.1K
- A-owned · min-retirement-age: gap $2.8K (6.864%) > $0.1K
- B · min-retirement-age: gap $0.4K (0.014%) > $0.2K
- B-owned · min-retirement-age: gap $118.9K (4.761%) > $0.2K
- C · max-sustainable-spending: gap $6.8K (30.450%) > $0.1K
- C-owned · min-retirement-age: gap $6.8K (20.242%) > $0.1K
- D-owned · min-retirement-age: gap $6.7K (0.264%) > $0.3K
- F · max-sustainable-spending: gap $27.9K (195.655%) > $0.1K
- F · min-retirement-age: gap $3.0K (0.079%) > $0.4K
- F-owned · max-end-balance: gap $2.7K (0.038%) > $0.7K
- G · max-sustainable-spending: gap $6.6K (92.347%) > $0.1K
- G-owned · min-retirement-age: gap $1.1K (0.159%) > $0.1K
- H · min-retirement-age: gap $0.2K (0.087%) > $0.1K
- I · max-sustainable-spending: gap $1.5K (8.503%) > $0.1K
- I-owned · max-sustainable-spending: gap $0.3K (1.571%) > $0.1K
- J · max-sustainable-spending: gap $0.1K (2.706%) > $0.1K
- K · max-sustainable-spending: gap $0.2K (21.152%) > $0.1K
- K-owned · max-end-balance: gap $2.6K (0.151%) > $0.2K
- K-owned · max-sustainable-spending: gap $2.6K (119.610%) > $0.1K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: gap $4.8K (0.955%) > $0.1K
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: gap $1.8K (0.037%) > $0.5K
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: gap $0.3K (0.026%) > $0.1K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: gap $4.1K (26.223%) > $0.1K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: gap $12.4K (1.243%) > $0.1K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending: gap $0.1K (0.020%) > $0.1K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: gap $0.2K (0.011%) > $0.1K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending: gap $2.5K (18.301%) > $0.1K
- M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age: gap $0.1K (0.116%) > $0.1K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: gap $3.2K (2.833%) > $0.1K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance: gap $1.3K (0.026%) > $0.5K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending: gap $1.4K (0.261%) > $0.1K
- M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age: gap $0.7K (0.030%) > $0.2K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending: gap $5.3K (1.764%) > $0.1K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: gap $0.7K (0.367%) > $0.1K
- M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending: gap $1.1K (6.062%) > $0.1K
- M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending: gap $0.3K (5.286%) > $0.1K
- M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending: gap $1.0K (0.249%) > $0.1K
- … 29 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2291.1K | $2291.1K | $0.0K | 0.000% | -$37.7K | — | 15 → 15 | — | ok | 30.9 | 101003 |
| A · max-sustainable-spending | $178.0K/yr | $10.5K | $1.8K | 17.534% | — | $178.5K: infeasible | 22 → 22 | — | ok | 7.6 | 32545 |
| A · min-retirement-age | age 61 | $47.1K | $0.7K | 1.472% | — | age 60: infeasible | 33 → 33 | — | ok | 18.2 | 112925 |
| A-owned · max-end-balance | $2301.7K | $2301.7K | $0.4K | 0.015% | -$48.3K | — | 15 → 15 | — | ok | 54.9 | 320240 |
| A-owned · max-sustainable-spending | $178.1K/yr | $2.8K | $0.8K | 30.892% | — | $178.6K: infeasible | 15 → 15 | — | ok | 12.0 | 78133 |
| A-owned · min-retirement-age | age 61 | $41.2K | $2.8K | 6.864% | — | age 60: infeasible | 28 → 29 | — | ok | 9.6 | 65513 |
| B · max-end-balance | $5518.2K | $5518.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 8.0 | 16207 |
| B · max-sustainable-spending | $171.0K/yr | $11.0K | $0.0K | 0.000% | — | $171.5K: infeasible | 3 → 3 | — | ok | 17.0 | 39043 |
| B · min-retirement-age | age 55 | $2433.3K | $0.4K | 0.014% | -$17.1K | age 54: infeasible | 16 → 16 | — | ok | 4.7 | 24342 |
| B-owned · max-end-balance | $5687.2K | $5687.2K | $0.0K | 0.000% | -$169.0K | — | 20 → 20 | — | ok | 74.7 | 277004 |
| B-owned · max-sustainable-spending | $171.5K/yr | $1.6K | $0.0K | 1.019% | — | $172.0K: infeasible | 26 → 26 | — | ok | 17.7 | 90054 |
| B-owned · min-retirement-age | age 55 | $2497.9K | $118.9K | 4.761% | -$81.7K | age 54: infeasible | 16 → 40 | — | ok | 14.0 | 102067 |
| C · max-end-balance | $5430.6K | $5430.6K | $0.0K | 0.001% | -$24.4K | — | 20 → 20 | — | ok | 26.1 | 108448 |
| C · max-sustainable-spending | $227.5K/yr | $22.4K | $6.8K | 30.450% | — | $228.0K: infeasible | 28 → 28 | — | ok | 15.9 | 34404 |
| C · min-retirement-age | age 57 | $674.4K | $0.0K | 0.000% | -$110.4K | age 56: infeasible | 27 → 27 | — | ok | 15.0 | 89533 |
| C-owned · max-end-balance | $5477.6K | $5477.6K | $0.4K | 0.008% | -$66.6K | — | 18 → 19 | — | ok | 55.0 | 248496 |
| C-owned · max-sustainable-spending | $228.8K/yr | $7.4K | $0.0K | 0.077% | — | $229.4K: infeasible | 25 → 25 | — | ok | 15.5 | 73657 |
| C-owned · min-retirement-age | age 56 | $33.8K | $6.8K | 20.242% | — | age 55: infeasible | 32 → 35 | — | ok | 25.1 | 174843 |
| D · max-end-balance | $5690.1K | $5690.1K | $0.0K | 0.000% | -$4.2K | — | 46 → 46 | — | ok | 19.4 | 85711 |
| D · max-sustainable-spending | $94.6K/yr | $0.0K | $0.0K | 0.000% | — | $95.1K: infeasible | 20 → 20 | — | ok | 9.1 | 36659 |
| D · min-retirement-age | age 41 | $2231.8K | $0.0K | 0.000% | -$42.6K | — | 11 → 11 | — | ok | 7.9 | 36328 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | $0.0K | 0.000% | -$417.0K | — | 32 → 32 | — | ok | 75.2 | 321583 |
| D-owned · max-sustainable-spending | $94.7K/yr | $0.0K | $0.0K | 0.000% | — | $95.2K: infeasible | 21 → 21 | — | ok | 13.2 | 64257 |
| D-owned · min-retirement-age | age 41 | $2557.6K | $6.7K | 0.264% | -$368.4K | — | 1 → 0 | — | ok | 9.9 | 93786 |
| E · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 0.4 | 4812 |
| E · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | — | ok | 0.7 | 9917 |
| E · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | — | ok | 0.5 | 6325 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 0.5 | 5442 |
| E-owned · max-sustainable-spending | $241.6K/yr | $0.0K | $0.0K | 0.000% | $0.0K | $242.2K: infeasible | 0 → 0 | — | ok | 0.8 | 11267 |
| E-owned · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | — | ok | 0.6 | 7270 |
| F · max-end-balance | $6897.9K | $6897.9K | $0.0K | 0.000% | -$14.5K | — | 2 → 2 | — | ok | 8.2 | 28025 |
| F · max-sustainable-spending | $252.2K/yr | $14.2K | $27.9K | 195.655% | — | $252.8K: infeasible | 23 → 23 | — | ok | 11.7 | 27432 |
| F · min-retirement-age | age 59 | $3795.4K | $3.0K | 0.079% | -$18.2K | age 58: infeasible | 18 → 18 | — | ok | 5.8 | 38688 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | $2.7K | 0.038% | -$277.4K | — | 12 → 12 | — | ok | 36.8 | 203557 |
| F-owned · max-sustainable-spending | $253.4K/yr | $6.0K | $0.0K | 0.000% | — | $254.0K: infeasible | 29 → 29 | — | ok | 9.6 | 55185 |
| F-owned · min-retirement-age | age 59 | $3890.4K | $0.0K | 0.000% | -$211.3K | age 58: infeasible | 32 → 32 | — | ok | 13.1 | 73741 |
| G · max-end-balance | $6137.8K | $6137.8K | $0.0K | 0.000% | -$12.7K | — | 0 → 0 | — | ok | 47.1 | 87619 |
| G · max-sustainable-spending | $234.8K/yr | $7.1K | $6.6K | 92.347% | — | $235.4K: infeasible | 27 → 27 | — | ok | 21.6 | 55860 |
| G · min-retirement-age | age 56 | $598.5K | $0.0K | 0.000% | -$246.1K | age 55: infeasible | 32 → 32 | — | ok | 18.0 | 87339 |
| G-owned · max-end-balance | $6140.1K | $6140.1K | $0.0K | 0.001% | -$23.8K | — | 9 → 10 | — | ok | 37.9 | 187809 |
| G-owned · max-sustainable-spending | $236.3K/yr | $0.4K | $0.0K | 0.000% | — | $236.9K: infeasible | 25 → 25 | — | ok | 18.5 | 79805 |
| G-owned · min-retirement-age | age 56 | $686.6K | $1.1K | 0.159% | -$239.6K | age 55: infeasible | 0 → 0 | — | ok | 20.3 | 119759 |
| H · max-end-balance | $2830.9K | $2830.9K | $0.0K | 0.000% | -$57.3K | — | 19 → 19 | — | ok | 36.0 | 112873 |
| H · max-sustainable-spending | $192.1K/yr | $0.0K | $0.0K | 0.000% | — | $192.6K: infeasible | 21 → 21 | — | ok | 13.9 | 29256 |
| H · min-retirement-age | age 60 | $235.4K | $0.2K | 0.087% | -$65.1K | age 59: infeasible | 18 → 18 | — | ok | 12.1 | 68331 |
| H-owned · max-end-balance | $2845.0K | $2845.0K | $0.0K | 0.000% | -$71.4K | — | 7 → 7 | — | ok | 49.8 | 332103 |
| H-owned · max-sustainable-spending | $192.3K/yr | $2.1K | $0.0K | 0.420% | — | $192.8K: infeasible | 22 → 22 | — | ok | 13.5 | 75174 |
| H-owned · min-retirement-age | age 60 | $246.7K | $0.0K | 0.006% | -$76.5K | age 59: infeasible | 8 → 8 | — | ok | 13.9 | 97307 |
| I · max-end-balance | $2394.6K | $2394.6K | $0.0K | 0.000% | -$27.3K | — | 16 → 16 | — | ok | 28.5 | 81895 |
| I · max-sustainable-spending | $179.5K/yr | $17.8K | $1.5K | 8.503% | — | $180.0K: infeasible | 20 → 20 | — | ok | 8.1 | 37002 |
| I · min-retirement-age | age 61 | $163.1K | $0.0K | 0.000% | -$65.7K | age 60: infeasible | 0 → 0 | — | ok | 10.6 | 61805 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | $0.0K | 0.000% | -$36.4K | — | 0 → 0 | — | ok | 62.5 | 285763 |
| I-owned · max-sustainable-spending | $179.5K/yr | $20.7K | $0.3K | 1.571% | — | $180.0K: infeasible | 21 → 21 | — | ok | 12.3 | 78219 |
| I-owned · min-retirement-age | age 61 | $169.9K | $0.0K | 0.000% | -$72.5K | age 60: infeasible | 32 → 32 | — | ok | 17.7 | 91701 |
| J · max-end-balance | $11407.5K | $11407.5K | $0.2K | 0.002% | -$54.9K | — | 24 → 24 | — | ok | 31.2 | 128399 |
| J · max-sustainable-spending | $253.9K/yr | $3.8K | $0.1K | 2.706% | — | $254.5K: infeasible | 31 → 31 | — | ok | 18.1 | 81919 |
| J · min-retirement-age | age 52 | $7241.5K | $0.0K | 0.000% | -$21.1K | — | 19 → 19 | — | ok | 18.0 | 78895 |
| J-owned · max-end-balance | $11631.9K | $11631.9K | $0.0K | 0.000% | -$279.3K | — | 19 → 19 | — | ok | 99.9 | 435094 |
| J-owned · max-sustainable-spending | $255.1K/yr | $5.3K | $0.0K | 0.000% | — | $255.7K: infeasible | 30 → 30 | — | ok | 20.5 | 116220 |
| J-owned · min-retirement-age | age 52 | $8018.3K | $0.1K | 0.001% | -$797.9K | — | 22 → 20 | — | ok | 15.3 | 106465 |
| K · max-end-balance | $1315.4K | $1315.4K | $0.0K | 0.001% | -$21.6K | — | 10 → 5 | — | ok | 16.1 | 64022 |
| K · max-sustainable-spending | $168.5K/yr | $1.0K | $0.2K | 21.152% | — | $169.0K: infeasible | 6 → 6 | — | ok | 15.6 | 26732 |
| K · min-retirement-age | age 58 | $917.6K | $0.0K | 0.000% | -$22.0K | — | 3 → 2 | — | ok | 9.6 | 45309 |
| K-owned · max-end-balance | $1724.1K | $1724.1K | $2.6K | 0.151% | -$430.3K | — | 2 → 1 | — | ok | 49.6 | 350507 |
| K-owned · max-sustainable-spending | $177.6K/yr | $2.1K | $2.6K | 119.610% | — | $178.1K: infeasible | 27 → 27 | — | ok | 26.0 | 99840 |
| K-owned · min-retirement-age | age 58 | $1318.1K | $0.1K | 0.004% | -$422.5K | — | 31 → 31 | — | ok | 13.0 | 94456 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 0.9 | 8348 |
| L · max-sustainable-spending | $127.9K/yr | $0.4K | $0.0K | 0.163% | — | $128.4K: infeasible | 7 → 7 | — | ok | 4.2 | 23111 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 17 → 17 | — | ok | 1.2 | 9505 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 2.3 | 21937 |
| L-owned · max-sustainable-spending | $130.2K/yr | $2.7K | $0.0K | 0.000% | — | $130.7K: infeasible | 24 → 24 | — | ok | 7.9 | 41680 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | — | ok | 2.5 | 23796 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | — | ok | 1.0 | 8991 |
| M · max-sustainable-spending | $121.4K/yr | $4.6K | $0.0K | 0.000% | — | $121.9K: infeasible | 3 → 3 | — | ok | 8.7 | 23734 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 19 → 19 | — | ok | 4.7 | 32008 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.4K/yr | $4.3K | $0.0K | 0.000% | -$0.0K | $65.9K: infeasible | 0 → 0 | — | ok | 6.6 | 32294 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 16 → 16 | — | ok | 1.9 | 12674 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6035.3K | $6035.3K | $0.0K | 0.000% | -$77.9K | — | 4 → 4 | — | ok | 91.4 | 332039 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $164.8K/yr | $506.1K | $0.1K | 0.017% | -$125.7K | $165.3K: infeasible | 14 → 3 | — | ok | 88.3 | 494671 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3012.0K | $0.1K | 0.002% | -$206.5K | — | 4 → 0 | — | ok | 22.9 | 102474 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7908.2K | $7908.2K | $0.0K | 0.000% | -$45.6K | — | 15 → 15 | — | ok | 50.8 | 190059 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.2K/yr | $505.1K | $4.8K | 0.955% | -$49.8K | $163.7K: infeasible | 19 → 19 | — | ok | 26.4 | 90219 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4916.1K | $1.8K | 0.037% | -$202.1K | — | 19 → 19 | — | ok | 17.1 | 99253 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1146.3K | $1146.3K | $0.3K | 0.026% | -$14.6K | — | 11 → 11 | — | ok | 28.1 | 285787 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.6K/yr | $0.3K | $0.0K | 4.492% | — | $118.1K: infeasible | 13 → 13 | — | ok | 42.8 | 384597 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $531.1K | $0.0K | 0.006% | -$24.2K | — | 0 → 0 | — | ok | 9.2 | 94680 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.8K | $2050.8K | $0.2K | 0.008% | -$59.1K | — | 18 → 10 | — | ok | 51.3 | 246755 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $127.8K/yr | $15.8K | $4.1K | 26.223% | — | $128.3K: infeasible | 11 → 16 | — | ok | 14.8 | 83643 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $996.2K | $12.4K | 1.243% | -$48.0K | — | 27 → 22 | — | ok | 11.4 | 97114 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | $0.0K | 0.001% | -$6.4K | — | 9 → 9 | — | ok | 47.2 | 173498 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $504.0K | $0.1K | 0.019% | -$28.3K | $131.3K: infeasible | 11 → 10 | — | ok | 27.8 | 175251 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $954.6K | $0.0K | 0.001% | -$21.4K | — | 0 → 0 | — | ok | 9.1 | 68009 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | $0.0K | 0.001% | -$3.2K | — | 12 → 12 | — | ok | 12.9 | 147698 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $500.0K | $0.0K | 0.000% | -$18.3K | $127.9K: infeasible | 0 → 0 | — | ok | 14.7 | 92721 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $586.9K | $0.0K | 0.000% | -$7.2K | — | 7 → 7 | — | ok | 3.4 | 39981 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | $0.0K | 0.001% | -$15.9K | — | 28 → 27 | — | ok | 10.9 | 170089 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.3K/yr | $500.8K | $0.0K | 0.000% | -$5.6K | $142.8K: infeasible | 29 → 29 | — | ok | 14.5 | 189191 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1569.0K | $0.0K | 0.000% | -$7.0K | — | 0 → 0 | — | ok | 5.1 | 75474 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | $0.0K | 0.000% | -$16.4K | — | 1 → 1 | — | ok | 23.3 | 120348 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $119.1K/yr | $500.1K | $0.0K | 0.000% | -$29.1K | $119.6K: infeasible | 9 → 9 | — | ok | 11.2 | 100118 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | $0.0K | 0.000% | -$4.1K | — | 4 → 4 | — | ok | 26.5 | 100458 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.5K/yr | $507.7K | $0.1K | 0.020% | -$25.8K | $128.0K: infeasible | 19 → 19 | — | ok | 39.2 | 215988 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1412.3K | $0.2K | 0.011% | -$32.4K | — | 6 → 5 | — | ok | 13.0 | 55088 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 13 → 13 | — | ok | 3.0 | 27613 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.8K/yr | $297.8K | $0.0K | 0.000% | -$0.6K | $55.3K: infeasible | 0 → 0 | — | ok | 4.4 | 44940 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 2 → 2 | — | ok | 1.2 | 10969 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | $0.0K | 0.001% | -$13.5K | — | 4 → 3 | — | ok | 34.6 | 193058 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.6K/yr | $13.6K | $2.5K | 18.301% | — | $109.1K: infeasible | 16 → 1 | — | ok | 11.8 | 54246 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $124.8K | $0.1K | 0.116% | -$8.0K | age 60: infeasible | 7 → 7 | — | ok | 9.9 | 83131 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | $0.0K | 0.000% | -$17.5K | — | 16 → 16 | — | ok | 55.6 | 251967 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $102.2K/yr | $1.2K | $0.0K | 0.560% | — | $102.7K: infeasible | 18 → 23 | — | ok | 23.4 | 90668 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $112.3K | $3.2K | 2.833% | -$8.3K | age 55: infeasible | 35 → 34 | — | ok | 22.1 | 119492 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | $0.0K | 0.000% | -$27.5K | — | 7 → 7 | — | ok | 43.2 | 256072 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.7K/yr | $500.0K | $0.0K | 0.000% | -$26.6K | $86.2K: infeasible | 8 → 8 | — | ok | 24.4 | 183493 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 5.0 | 37154 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $64.2K/yr | $500.2K | $0.0K | 0.001% | -$1.5K | $64.7K: infeasible | 0 → 0 | — | ok | 7.9 | 80870 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 25 → 25 | — | ok | 1.9 | 14384 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | $0.0K | 0.000% | -$0.6K | — | 7 → 7 | — | ok | 18.7 | 75035 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.4K/yr | $500.0K | $0.0K | 0.000% | $0.0K | $109.9K: infeasible | 7 → 7 | — | ok | 7.1 | 63789 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $695.4K | $0.0K | 0.000% | -$1.1K | — | 4 → 4 | — | ok | 3.9 | 28401 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 10 → 10 | — | ok | 8.9 | 62182 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $81.2K/yr | $0.3K | $0.0K | 0.000% | — | $81.7K: infeasible | 5 → 5 | — | ok | 75.3 | 548390 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 10 → 10 | — | ok | 8.0 | 52835 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5194.7K | $5194.7K | $1.3K | 0.026% | -$94.7K | — | 8 → 5 | — | ok | 61.1 | 222667 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.5K/yr | $526.3K | $1.4K | 0.261% | -$100.7K | $145.0K: infeasible | 9 → 17 | — | ok | 24.0 | 82188 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2311.6K | $0.7K | 0.030% | -$160.8K | — | 6 → 5 | — | ok | 19.0 | 69289 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.5K | $1266.5K | $0.0K | 0.002% | -$5.3K | — | 15 → 15 | — | ok | 48.4 | 267857 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $96.1K/yr | $297.6K | $5.3K | 1.764% | -$32.3K | $96.6K: infeasible | 7 → 6 | — | ok | 16.7 | 59943 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $185.2K | $0.7K | 0.367% | -$23.8K | age 52: infeasible | 19 → 19 | — | ok | 13.2 | 65521 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 15 → 15 | — | ok | 3.0 | 33741 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $60.1K/yr | $500.0K | $0.0K | 0.000% | -$10.0K | $60.6K: infeasible | 27 → 27 | — | ok | 8.2 | 113042 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 15 → 15 | — | ok | 3.4 | 37440 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 2.0 | 22394 |
| M-owned · max-sustainable-spending | $123.0K/yr | $0.2K | $0.0K | 0.000% | — | $123.5K: infeasible | 24 → 24 | — | ok | 9.0 | 60028 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | $0.0K | 0.000% | -$0.0K | — | 0 → 0 | — | ok | 18.3 | 136314 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.9K/yr | $17.8K | $1.1K | 6.062% | — | $102.4K: infeasible | 31 → 31 | — | ok | 18.1 | 74328 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2895.1K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 4.6 | 25238 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | $0.0K | 0.000% | -$1.2K | — | 16 → 16 | — | ok | 30.2 | 185924 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $78.9K/yr | $355.0K | $0.0K | 0.010% | -$5.9K | $79.4K: infeasible | 25 → 25 | — | ok | 25.2 | 226033 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $634.4K | $0.0K | 0.000% | -$2.0K | — | 0 → 0 | — | ok | 8.0 | 94481 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | $0.0K | 0.000% | -$1.5K | — | 0 → 0 | — | ok | 6.2 | 118787 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.6K/yr | $350.0K | $0.0K | 0.000% | -$2.5K | $74.1K: infeasible | 0 → 0 | — | ok | 8.0 | 143649 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.8K | $207.8K | $0.0K | 0.013% | -$5.7K | — | 21 → 21 | — | ok | 9.5 | 109683 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.7K/yr | $350.0K | $0.0K | 0.009% | -$4.0K | $51.2K: infeasible | 0 → 0 | — | ok | 6.4 | 39337 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 8 → 8 | — | ok | 4.0 | 32710 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $43.1K/yr | $1.0K | $0.0K | 0.000% | — | $43.6K: infeasible | 33 → 33 | — | ok | 17.1 | 68166 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 8 → 8 | — | ok | 3.8 | 29350 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 6.0 | 46338 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $57.1K/yr | $198.0K | $0.0K | 0.007% | -$10.3K | $57.6K: infeasible | 32 → 32 | — | ok | 32.1 | 245995 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | $0.0K | 0.000% | — | age 59: infeasible | 14 → 14 | — | ok | 6.3 | 48526 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | $0.0K | 0.000% | -$14.7K | — | 0 → 0 | — | ok | 35.9 | 97334 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.6K/yr | $4.9K | $0.3K | 5.286% | -$4.6K | $90.1K: infeasible | 13 → 13 | — | ok | 16.4 | 37201 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 6 → 6 | — | ok | 1.6 | 22163 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.6K/yr | $0.0K | $0.0K | 0.000% | — | $36.1K: infeasible | 0 → 0 | — | ok | 5.9 | 93786 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.8K | $4347.8K | $0.0K | 0.000% | -$27.0K | — | 4 → 4 | — | ok | 30.5 | 119808 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.1K/yr | $400.9K | $1.0K | 0.249% | -$7.0K | $102.6K: infeasible | 13 → 13 | — | ok | 30.2 | 75325 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2650.5K | $16.8K | 0.632% | -$3.8K | — | 16 → 11 | — | ok | 5.9 | 44137 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | $0.0K | 0.000% | -$2.1K | — | 0 → 0 | — | ok | 18.1 | 83029 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.4K/yr | $0.4K | $0.0K | 0.001% | — | $104.9K: infeasible | 26 → 26 | — | ok | 9.8 | 32078 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $543.7K | $0.0K | 0.000% | -$30.2K | — | 8 → 8 | — | ok | 8.6 | 65141 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | $0.0K | 0.000% | -$18.6K | — | 0 → 0 | — | ok | 17.0 | 96112 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.3K/yr | $375.0K | $1.5K | 0.410% | -$7.1K | $115.8K: infeasible | 7 → 7 | — | ok | 20.6 | 60930 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 43 → 43 | — | ok | 20.0 | 79073 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K/yr | $19.9K | $0.0K | 0.009% | -$10.3K | $85.4K: infeasible | 0 → 0 | — | ok | 16.7 | 70578 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $9.1K | $0.0K | 0.374% | -$4.2K | age 49: infeasible | 0 → 0 | — | ok | 7.3 | 25515 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 14.0 | 83009 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $78.2K/yr | $0.3K | $0.0K | 0.000% | — | $78.7K: infeasible | 44 → 44 | — | ok | 32.4 | 182420 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 14 → 14 | — | ok | 11.9 | 70755 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $593.4K | $593.4K | $0.0K | 0.000% | -$13.1K | — | 9 → 9 | — | ok | 39.3 | 222568 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.6K/yr | $510.5K | $0.0K | 0.001% | -$20.3K | $87.1K: infeasible | 25 → 26 | — | ok | 30.2 | 208668 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $158.1K | $0.0K | 0.013% | -$40.5K | age 62: infeasible | 21 → 21 | — | ok | 14.7 | 91787 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | $0.0K | 0.000% | -$16.4K | — | 1 → 1 | — | ok | 19.5 | 170861 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.9K/yr | $502.8K | $0.0K | 0.002% | -$15.8K | $102.4K: infeasible | 0 → 0 | — | ok | 13.7 | 107625 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $107.7K | $0.6K | 0.570% | -$11.4K | age 52: infeasible | 6 → 0 | — | ok | 12.1 | 76220 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | $0.0K | 0.000% | -$5.4K | — | 3 → 3 | — | ok | 43.0 | 130927 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.1K/yr | $524.8K | $1.1K | 0.202% | -$92.8K | $137.6K: infeasible | 1 → 1 | — | ok | 35.1 | 222437 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | $0.0K | 0.000% | -$39.4K | — | 1 → 1 | — | ok | 54.3 | 291737 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $117.1K/yr | $0.2K | $0.0K | 0.000% | — | $117.6K: infeasible | 36 → 36 | — | ok | 10.1 | 69369 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 5 → 5 | — | ok | 5.1 | 40209 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.3K/yr | $500.1K | $0.0K | 0.000% | -$4.1K | $33.8K: infeasible | 18 → 18 | — | ok | 39.9 | 335710 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 5 → 5 | — | ok | 4.7 | 36406 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6298.1K | $6298.1K | $0.0K | 0.000% | -$103.8K | — | 2 → 2 | — | ok | 55.1 | 160014 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $150.9K/yr | $500.2K | $5.3K | 1.064% | -$120.9K | $151.4K: infeasible | 21 → 21 | — | ok | 42.6 | 92069 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3461.6K | $5.6K | 0.161% | -$152.7K | — | 29 → 29 | — | ok | 25.7 | 77847 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 1 → 1 | — | ok | 5.7 | 45373 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.3K/yr | $0.1K | $0.0K | 0.000% | — | $99.8K: infeasible | 10 → 10 | — | ok | 17.0 | 142744 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 9.3 | 66432 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.3K/yr | $297.6K | $0.1K | 0.032% | -$45.4K | $76.8K: infeasible | 12 → 12 | — | ok | 68.1 | 499128 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 17 → 17 | — | ok | 9.4 | 65157 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6619.8K | $6619.8K | $0.0K | 0.000% | -$88.4K | — | 0 → 0 | — | ok | 68.2 | 157390 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $128.1K/yr | $503.8K | $0.3K | 0.057% | -$59.3K | $128.6K: infeasible | 42 → 42 | — | ok | 50.1 | 83839 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 47 | $3656.0K | $23.8K | 0.652% | $0.0K | age 46: infeasible | 21 → 23 | — | ok | 22.2 | 93370 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $73.1K | $73.1K | $0.1K | 0.158% | — | — | 37 → 37 | — | ok | 59.4 | 76531 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $77.1K/yr | $500.1K | $1.2K | 0.235% | -$83.7K | $77.6K: infeasible | 37 → 37 | — | ok | 29.2 | 68613 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $71.3K | $3.0K | 4.158% | — | age 54: infeasible | 26 → 27 | — | ok | 21.9 | 40568 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6807.2K | $6807.2K | $0.0K | 0.000% | -$256.8K | — | 0 → 0 | — | ok | 52.8 | 169787 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.9K/yr | $500.7K | $0.2K | 0.030% | -$94.3K | $144.4K: infeasible | 37 → 18 | — | ok | 50.7 | 103805 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3410.5K | $223.3K | 6.548% | -$96.4K | — | 21 → 34 | — | ok | 24.8 | 94613 |
| N · max-end-balance | $1271.4K | $1271.4K | $0.1K | 0.008% | -$58.1K | — | 19 → 18 | — | ok | 25.5 | 120865 |
| N · max-sustainable-spending | $119.4K/yr | $15.7K | $15.8K | 101.026% | — | $119.9K: infeasible | 21 → 21 | — | ok | 13.8 | 38695 |
| N-owned · max-end-balance | $1382.2K | $1382.2K | $0.0K | 0.000% | -$168.9K | — | 4 → 4 | — | ok | 84.2 | 470070 |
| N-owned · max-sustainable-spending | $121.2K/yr | $3.8K | $0.0K | 0.000% | — | $121.7K: infeasible | 27 → 27 | — | ok | 18.4 | 99800 |
| O · max-end-balance | $4398.8K | $4398.8K | $0.0K | 0.000% | -$36.1K | — | 13 → 13 | — | ok | 15.6 | 73055 |
| O · max-sustainable-spending | $212.0K/yr | $3.4K | $0.0K | 0.070% | — | $212.6K: infeasible | 21 → 21 | — | ok | 10.3 | 36035 |
| O · min-retirement-age | age 58 | $297.1K | $0.0K | 0.000% | -$95.0K | age 57: infeasible | 35 → 35 | — | ok | 13.7 | 82042 |
| O-owned · max-end-balance | $4416.3K | $4416.3K | $0.0K | 0.000% | -$53.6K | — | 16 → 16 | — | ok | 49.9 | 278541 |
| O-owned · max-sustainable-spending | $212.1K/yr | $0.0K | $0.0K | 0.000% | — | $212.6K: infeasible | 21 → 21 | — | ok | 12.8 | 57638 |
| O-owned · min-retirement-age | age 58 | $332.4K | $0.0K | 0.000% | -$130.3K | age 57: infeasible | 35 → 35 | — | ok | 20.0 | 119183 |
| P · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 14 → 14 | — | ok | 1.4 | 13687 |
| P · max-sustainable-spending | $98.3K/yr | $11.5K | $0.1K | 0.697% | — | $98.8K: infeasible | 26 → 27 | — | ok | 18.2 | 57921 |
| P · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 14 → 14 | — | ok | 1.6 | 14851 |
| P-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 10 → 10 | — | ok | 3.1 | 30748 |
| P-owned · max-sustainable-spending | $99.2K/yr | $1.2K | $0.0K | 0.177% | — | $99.7K: infeasible | 27 → 27 | — | ok | 14.2 | 89889 |
| P-owned · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 10 → 10 | — | ok | 3.0 | 30757 |
| Q · max-end-balance | $3114.8K | $3114.8K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 6.7 | 11469 |
| Q · max-sustainable-spending | $221.4K/yr | $3.3K | $0.0K | 1.106% | — | $221.9K: infeasible | 21 → 21 | — | ok | 20.0 | 121487 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | $0.0K | 0.000% | -$83.8K | — | 2 → 2 | — | ok | 40.1 | 80269 |
| Q-owned · max-sustainable-spending | $221.8K/yr | $0.8K | $0.0K | 0.406% | — | $222.4K: infeasible | 20 → 20 | — | ok | 20.2 | 123665 |
| R · max-end-balance | $1965.4K | $1965.4K | $0.1K | 0.003% | -$9.5K | — | 17 → 16 | — | ok | 34.5 | 149712 |
| R · max-sustainable-spending | $108.5K/yr | $11.5K | $0.0K | 0.432% | — | $109.0K: infeasible | 24 → 24 | — | ok | 28.0 | 57797 |
| R-owned · max-end-balance | $2145.3K | $2145.3K | $1.1K | 0.052% | -$189.3K | — | 30 → 29 | — | ok | 101.8 | 493189 |
| R-owned · max-sustainable-spending | $108.2K/yr | $106.0K | $12.6K | 11.844% | — | $108.7K: infeasible | 31 → 23 | — | ok | 16.9 | 87856 |
| S · max-end-balance | $3024.9K | $3024.9K | $0.1K | 0.002% | -$14.1K | — | 13 → 13 | — | ok | 19.7 | 64544 |
| S · max-sustainable-spending | $122.3K/yr | $123.3K | $7.8K | 6.335% | -$36.7K | $122.8K: **feasible** | 32 → 32 | — | ok | 20.5 | 53174 |
| S-owned · max-end-balance | $3260.6K | $3260.6K | $0.6K | 0.018% | -$249.9K | — | 9 → 7 | — | ok | 66.0 | 340859 |
| S-owned · max-sustainable-spending | $123.2K/yr | $114.2K | $4.1K | 3.597% | — | $123.7K: infeasible | 34 → 34 | — | ok | 22.5 | 95892 |
| T · max-end-balance | $1060.0K | $1060.0K | $0.6K | 0.054% | -$76.3K | — | 15 → 15 | — | ok | 18.4 | 96873 |
| T · max-sustainable-spending | $265.2K/yr | $17.5K | $0.3K | 1.820% | — | $265.9K: infeasible | 20 → 17 | — | ok | 23.8 | 142697 |
| T-owned · max-end-balance | $1153.4K | $1153.4K | $0.5K | 0.039% | -$169.7K | — | 0 → 0 | — | ok | 51.2 | 370682 |
| T-owned · max-sustainable-spending | $269.3K/yr | $4.9K | $0.1K | 2.832% | — | $270.0K: infeasible | 24 → 24 | — | ok | 47.2 | 368873 |
| X-fireopt-2026-05-29 · max-end-balance | $5060.8K | $5060.8K | $0.3K | 0.005% | -$85.9K | — | 7 → 7 | — | ok | 112.1 | 506278 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $193.9K/yr | $371.0K | $0.3K | 0.074% | — | $194.4K: infeasible | 24 → 26 | — | ok | 48.9 | 199007 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $548.5K | $3.4K | 0.621% | -$22.7K | age 54: infeasible | 12 → 36 | — | ok | 18.2 | 77028 |
| X-fireopt-optimized · max-end-balance | $12801.8K | $12801.8K | $1.4K | 0.011% | -$52.4K | — | 11 → 11 | — | ok | 66.0 | 373036 |
| X-fireopt-optimized · max-sustainable-spending | $227.9K/yr | $189.7K | $6.3K | 3.328% | — | $228.5K: infeasible | 36 → 25 | — | ok | 71.0 | 198126 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2684.6K | $42.3K | 1.574% | -$54.4K | age 53: infeasible | 36 → 42 | — | ok | 26.7 | 93759 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2849.5K | $2849.5K | $0.1K | 0.004% | -$85.7K | — | 0 → 0 | — | ok | 105.6 | 403449 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $181.0K/yr | $1.0K | $0.0K | 0.002% | — | $181.5K: infeasible | 42 → 42 | — | ok | 31.3 | 126335 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $408.0K | $0.0K | 0.001% | -$208.3K | age 55: infeasible | 0 → 0 | — | ok | 26.8 | 111447 |
| Z58 · max-end-balance | $598.2K | $598.2K | $0.0K | 0.000% | -$2.9K | — | 3 → 3 | — | ok | 11.1 | 161391 |
| Z58 · max-sustainable-spending | $122.4K/yr | $1.2K | $0.0K | 0.000% | — | $122.9K: infeasible | 15 → 15 | — | ok | 26.1 | 179158 |
| Z65 · max-end-balance | $1134.7K | $1134.7K | $0.0K | 0.000% | -$11.5K | — | 11 → 11 | — | ok | 27.4 | 131455 |
| Z65 · max-sustainable-spending | $150.6K/yr | $2.6K | $0.0K | 0.000% | — | $151.1K: infeasible | 25 → 25 | — | ok | 31.0 | 219795 |
| Z65 · min-retirement-age | age 58 | $598.2K | $0.3K | 0.058% | -$10.3K | — | 9 → 6 | — | ok | 7.1 | 90470 |
