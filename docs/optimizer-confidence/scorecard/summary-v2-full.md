# Scorecard — v2, full set

Generated 2026-11-25 20:22 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 23.3s, p95 86.7s, total 7778s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | — | 0 | 0 |  |
| G5 Floor | — | 0 | 0 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 244 | 0 |  |

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2291.1K | $2291.1K | — | — | — | — | — | — | ok | 47.3 | 101003 |
| A · max-sustainable-spending | $178.0K/yr | $10.5K | — | — | — | — | — | — | ok | 11.0 | 32545 |
| A · min-retirement-age | age 61 | $47.1K | — | — | — | — | — | — | ok | 29.0 | 112925 |
| A-owned · max-end-balance | $2301.7K | $2301.7K | — | — | — | — | — | — | ok | 70.8 | 320240 |
| A-owned · max-sustainable-spending | $178.1K/yr | $2.8K | — | — | — | — | — | — | ok | 18.3 | 78133 |
| A-owned · min-retirement-age | age 61 | $41.2K | — | — | — | — | — | — | ok | 11.4 | 65513 |
| B · max-end-balance | $5518.2K | $5518.2K | — | — | — | — | — | — | ok | 11.5 | 16207 |
| B · max-sustainable-spending | $171.0K/yr | $11.0K | — | — | — | — | — | — | ok | 28.7 | 39043 |
| B · min-retirement-age | age 55 | $2433.3K | — | — | — | — | — | — | ok | 7.0 | 24342 |
| B-owned · max-end-balance | $5687.2K | $5687.2K | — | — | — | — | — | — | ok | 112.2 | 277004 |
| B-owned · max-sustainable-spending | $171.5K/yr | $1.6K | — | — | — | — | — | — | ok | 32.6 | 90054 |
| B-owned · min-retirement-age | age 55 | $2497.9K | — | — | — | — | — | — | ok | 21.6 | 102067 |
| C · max-end-balance | $5430.6K | $5430.6K | — | — | — | — | — | — | ok | 28.3 | 108448 |
| C · max-sustainable-spending | $227.5K/yr | $22.4K | — | — | — | — | — | — | ok | 25.7 | 34404 |
| C · min-retirement-age | age 57 | $674.4K | — | — | — | — | — | — | ok | 23.8 | 89533 |
| C-owned · max-end-balance | $5477.6K | $5477.6K | — | — | — | — | — | — | ok | 83.8 | 248496 |
| C-owned · max-sustainable-spending | $228.8K/yr | $7.4K | — | — | — | — | — | — | ok | 26.0 | 73657 |
| C-owned · min-retirement-age | age 56 | $33.8K | — | — | — | — | — | — | ok | 31.5 | 174843 |
| D · max-end-balance | $5690.1K | $5690.1K | — | — | — | — | — | — | ok | 24.4 | 85711 |
| D · max-sustainable-spending | $94.6K/yr | $0.0K | — | — | — | — | — | — | ok | 12.8 | 36659 |
| D · min-retirement-age | age 41 | $2231.8K | — | — | — | — | — | — | ok | 10.2 | 36328 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | — | — | — | — | — | — | ok | 87.7 | 321583 |
| D-owned · max-sustainable-spending | $94.7K/yr | $0.0K | — | — | — | — | — | — | ok | 18.3 | 64257 |
| D-owned · min-retirement-age | age 41 | $2557.6K | — | — | — | — | — | — | ok | 11.7 | 93786 |
| E · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.6 | 4812 |
| E · max-sustainable-spending | $241.6K/yr | $0.0K | — | — | — | — | — | — | ok | 1.1 | 9917 |
| E · min-retirement-age | age 56 | $386.7K | — | — | — | — | — | — | ok | 0.8 | 6325 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.8 | 5442 |
| E-owned · max-sustainable-spending | $241.6K/yr | $0.0K | — | — | — | — | — | — | ok | 1.3 | 11267 |
| E-owned · min-retirement-age | age 56 | $386.7K | — | — | — | — | — | — | ok | 0.8 | 7270 |
| F · max-end-balance | $6897.9K | $6897.9K | — | — | — | — | — | — | ok | 12.0 | 28025 |
| F · max-sustainable-spending | $252.2K/yr | $14.2K | — | — | — | — | — | — | ok | 19.4 | 27432 |
| F · min-retirement-age | age 59 | $3795.4K | — | — | — | — | — | — | ok | 8.8 | 38688 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | — | — | — | — | — | — | ok | 57.6 | 203557 |
| F-owned · max-sustainable-spending | $253.4K/yr | $6.0K | — | — | — | — | — | — | ok | 16.3 | 55185 |
| F-owned · min-retirement-age | age 59 | $3890.4K | — | — | — | — | — | — | ok | 19.9 | 73741 |
| G · max-end-balance | $6137.8K | $6137.8K | — | — | — | — | — | — | ok | 58.0 | 87619 |
| G · max-sustainable-spending | $234.8K/yr | $7.1K | — | — | — | — | — | — | ok | 35.4 | 55860 |
| G · min-retirement-age | age 56 | $598.5K | — | — | — | — | — | — | ok | 26.7 | 87339 |
| G-owned · max-end-balance | $6140.1K | $6140.1K | — | — | — | — | — | — | ok | 55.3 | 187809 |
| G-owned · max-sustainable-spending | $236.3K/yr | $0.4K | — | — | — | — | — | — | ok | 30.6 | 79805 |
| G-owned · min-retirement-age | age 56 | $686.6K | — | — | — | — | — | — | ok | 26.4 | 119759 |
| H · max-end-balance | $2830.9K | $2830.9K | — | — | — | — | — | — | ok | 46.4 | 112873 |
| H · max-sustainable-spending | $192.1K/yr | $0.0K | — | — | — | — | — | — | ok | 22.4 | 29256 |
| H · min-retirement-age | age 60 | $235.4K | — | — | — | — | — | — | ok | 15.9 | 68331 |
| H-owned · max-end-balance | $2845.0K | $2845.0K | — | — | — | — | — | — | ok | 61.4 | 332103 |
| H-owned · max-sustainable-spending | $192.3K/yr | $2.1K | — | — | — | — | — | — | ok | 19.9 | 75174 |
| H-owned · min-retirement-age | age 60 | $246.7K | — | — | — | — | — | — | ok | 16.9 | 97307 |
| I · max-end-balance | $2394.6K | $2394.6K | — | — | — | — | — | — | ok | 44.0 | 81895 |
| I · max-sustainable-spending | $179.5K/yr | $17.8K | — | — | — | — | — | — | ok | 11.5 | 37002 |
| I · min-retirement-age | age 61 | $163.1K | — | — | — | — | — | — | ok | 15.2 | 61805 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | — | — | — | — | — | — | ok | 82.4 | 285763 |
| I-owned · max-sustainable-spending | $179.5K/yr | $20.7K | — | — | — | — | — | — | ok | 17.5 | 78219 |
| I-owned · min-retirement-age | age 61 | $169.9K | — | — | — | — | — | — | ok | 21.1 | 91701 |
| J · max-end-balance | $11407.5K | $11407.5K | — | — | — | — | — | — | ok | 51.3 | 128399 |
| J · max-sustainable-spending | $253.9K/yr | $3.8K | — | — | — | — | — | — | ok | 23.0 | 81919 |
| J · min-retirement-age | age 52 | $7241.5K | — | — | — | — | — | — | ok | 25.7 | 78895 |
| J-owned · max-end-balance | $11631.9K | $11631.9K | — | — | — | — | — | — | ok | 154.3 | 435094 |
| J-owned · max-sustainable-spending | $255.1K/yr | $5.3K | — | — | — | — | — | — | ok | 28.2 | 116220 |
| J-owned · min-retirement-age | age 52 | $8018.3K | — | — | — | — | — | — | ok | 23.0 | 106465 |
| K · max-end-balance | $1315.4K | $1315.4K | — | — | — | — | — | — | ok | 19.5 | 64022 |
| K · max-sustainable-spending | $168.5K/yr | $1.0K | — | — | — | — | — | — | ok | 20.0 | 26732 |
| K · min-retirement-age | age 58 | $917.6K | — | — | — | — | — | — | ok | 14.0 | 45309 |
| K-owned · max-end-balance | $1724.1K | $1724.1K | — | — | — | — | — | — | ok | 72.8 | 350507 |
| K-owned · max-sustainable-spending | $177.6K/yr | $2.1K | — | — | — | — | — | — | ok | 32.8 | 99840 |
| K-owned · min-retirement-age | age 58 | $1318.1K | — | — | — | — | — | — | ok | 17.6 | 94456 |
| L · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.2 | 8348 |
| L · max-sustainable-spending | $127.9K/yr | $0.4K | — | — | — | — | — | — | ok | 6.0 | 23111 |
| L · min-retirement-age | age 65 | $0.0K | — | — | — | — | — | — | ok | 1.5 | 9505 |
| L-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.7 | 21937 |
| L-owned · max-sustainable-spending | $130.2K/yr | $2.7K | — | — | — | — | — | — | ok | 11.8 | 41680 |
| L-owned · min-retirement-age | age 65 | $0.0K | — | — | — | — | — | — | ok | 3.0 | 23796 |
| M · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.5 | 8991 |
| M · max-sustainable-spending | $121.4K/yr | $4.6K | — | — | — | — | — | — | ok | 14.0 | 23734 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 6.6 | 32008 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.4K/yr | $4.3K | — | — | — | — | — | — | ok | 7.1 | 32294 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 2.8 | 12674 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6035.3K | $6035.3K | — | — | — | — | — | — | ok | 124.7 | 332039 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $164.8K/yr | $506.1K | — | — | — | — | — | — | ok | 121.6 | 494671 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3012.0K | — | — | — | — | — | — | ok | 32.5 | 102474 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7908.2K | $7908.2K | — | — | — | — | — | — | ok | 74.2 | 190059 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.2K/yr | $505.1K | — | — | — | — | — | — | ok | 35.8 | 90219 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4916.1K | — | — | — | — | — | — | ok | 24.0 | 99253 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1146.3K | $1146.3K | — | — | — | — | — | — | ok | 41.1 | 285787 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.6K/yr | $0.3K | — | — | — | — | — | — | ok | 61.9 | 384597 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $531.1K | — | — | — | — | — | — | ok | 14.3 | 94680 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.8K | $2050.8K | — | — | — | — | — | — | ok | 72.4 | 246755 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $127.8K/yr | $15.8K | — | — | — | — | — | — | ok | 20.8 | 83643 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $996.2K | — | — | — | — | — | — | ok | 16.7 | 97114 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | — | — | — | — | — | — | ok | 47.7 | 173498 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $504.0K | — | — | — | — | — | — | ok | 25.7 | 175251 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $954.6K | — | — | — | — | — | — | ok | 13.8 | 68009 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | — | — | — | — | — | — | ok | 14.8 | 147698 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $500.0K | — | — | — | — | — | — | ok | 21.7 | 92721 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $586.9K | — | — | — | — | — | — | ok | 5.6 | 39981 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | — | — | — | — | — | — | ok | 14.5 | 170089 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.3K/yr | $500.8K | — | — | — | — | — | — | ok | 20.1 | 189191 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1569.0K | — | — | — | — | — | — | ok | 7.9 | 75474 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | — | — | — | — | — | — | ok | 33.8 | 120348 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $119.1K/yr | $500.1K | — | — | — | — | — | — | ok | 15.5 | 100118 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | — | — | — | — | — | — | ok | 34.2 | 100458 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.5K/yr | $507.7K | — | — | — | — | — | — | ok | 55.0 | 215988 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1412.3K | — | — | — | — | — | — | ok | 16.3 | 55088 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 4.4 | 27613 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.8K/yr | $297.8K | — | — | — | — | — | — | ok | 5.4 | 44940 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 1.6 | 10969 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | — | — | — | — | — | — | ok | 49.2 | 193058 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.6K/yr | $13.6K | — | — | — | — | — | — | ok | 12.8 | 54246 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $124.8K | — | — | — | — | — | — | ok | 13.2 | 83131 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | — | — | — | — | — | — | ok | 77.4 | 251967 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $102.2K/yr | $1.2K | — | — | — | — | — | — | ok | 32.0 | 90668 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $112.3K | — | — | — | — | — | — | ok | 31.5 | 119492 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | — | — | — | — | — | — | ok | 62.0 | 256072 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.7K/yr | $500.0K | — | — | — | — | — | — | ok | 27.4 | 183493 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 7.1 | 37154 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $64.2K/yr | $500.2K | — | — | — | — | — | — | ok | 10.1 | 80870 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 2.0 | 14384 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | — | — | — | — | — | — | ok | 25.2 | 75035 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.4K/yr | $500.0K | — | — | — | — | — | — | ok | 9.4 | 63789 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $695.4K | — | — | — | — | — | — | ok | 6.1 | 28401 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 12.5 | 62182 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $81.2K/yr | $0.3K | — | — | — | — | — | — | ok | 98.3 | 548390 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 10.3 | 52835 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5194.7K | $5194.7K | — | — | — | — | — | — | ok | 84.7 | 222667 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.5K/yr | $526.3K | — | — | — | — | — | — | ok | 35.5 | 82188 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2311.6K | — | — | — | — | — | — | ok | 25.0 | 69289 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.5K | $1266.5K | — | — | — | — | — | — | ok | 69.6 | 267857 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $96.1K/yr | $297.6K | — | — | — | — | — | — | ok | 21.3 | 59943 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $185.2K | — | — | — | — | — | — | ok | 18.3 | 65521 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 4.4 | 33741 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $60.1K/yr | $500.0K | — | — | — | — | — | — | ok | 10.8 | 113042 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | — | — | — | — | — | — | ok | 4.7 | 37440 |
| M-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.7 | 22394 |
| M-owned · max-sustainable-spending | $123.0K/yr | $0.2K | — | — | — | — | — | — | ok | 13.4 | 60028 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | — | — | — | — | — | — | ok | 26.2 | 136314 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.9K/yr | $17.8K | — | — | — | — | — | — | ok | 26.1 | 74328 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2895.1K | — | — | — | — | — | — | ok | 6.7 | 25238 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | — | — | — | — | — | — | ok | 41.5 | 185924 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $78.9K/yr | $355.0K | — | — | — | — | — | — | ok | 37.2 | 226033 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $634.4K | — | — | — | — | — | — | ok | 14.5 | 94481 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | — | — | — | — | — | — | ok | 5.5 | 118787 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.6K/yr | $350.0K | — | — | — | — | — | — | ok | 8.2 | 143649 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.8K | $207.8K | — | — | — | — | — | — | ok | 12.7 | 109683 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.7K/yr | $350.0K | — | — | — | — | — | — | ok | 6.9 | 39337 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 5.3 | 32710 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $43.1K/yr | $1.0K | — | — | — | — | — | — | ok | 24.7 | 68166 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 5.1 | 29350 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 9.0 | 46338 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $57.1K/yr | $198.0K | — | — | — | — | — | — | ok | 42.9 | 245995 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | — | — | — | — | — | — | ok | 9.5 | 48526 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | — | — | — | — | — | — | ok | 51.6 | 97334 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.6K/yr | $4.9K | — | — | — | — | — | — | ok | 22.1 | 37201 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 4.5 | 22163 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.6K/yr | $0.0K | — | — | — | — | — | — | ok | 8.1 | 93786 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.8K | $4347.8K | — | — | — | — | — | — | ok | 42.7 | 119808 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.1K/yr | $400.9K | — | — | — | — | — | — | ok | 39.8 | 75325 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2650.5K | — | — | — | — | — | — | ok | 7.3 | 44137 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | — | — | — | — | — | — | ok | 25.1 | 83029 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.4K/yr | $0.4K | — | — | — | — | — | — | ok | 14.0 | 32078 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $543.7K | — | — | — | — | — | — | ok | 11.7 | 65141 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | — | — | — | — | — | — | ok | 23.3 | 96112 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.3K/yr | $375.0K | — | — | — | — | — | — | ok | 32.5 | 60930 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 28.9 | 79073 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K/yr | $19.9K | — | — | — | — | — | — | ok | 19.4 | 70578 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $9.1K | — | — | — | — | — | — | ok | 9.7 | 25515 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 21.2 | 83009 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $78.2K/yr | $0.3K | — | — | — | — | — | — | ok | 37.4 | 182420 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 15.8 | 70755 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $593.4K | $593.4K | — | — | — | — | — | — | ok | 45.2 | 222568 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.6K/yr | $510.5K | — | — | — | — | — | — | ok | 40.0 | 208668 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $158.1K | — | — | — | — | — | — | ok | 19.9 | 91787 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | — | — | — | — | — | — | ok | 26.0 | 170861 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.9K/yr | $502.8K | — | — | — | — | — | — | ok | 14.0 | 107625 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $107.7K | — | — | — | — | — | — | ok | 10.8 | 76220 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | — | — | — | — | — | — | ok | 41.8 | 130927 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.1K/yr | $524.8K | — | — | — | — | — | — | ok | 50.0 | 222437 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | — | — | — | — | — | — | ok | 78.5 | 291737 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $117.1K/yr | $0.2K | — | — | — | — | — | — | ok | 12.4 | 69369 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 7.4 | 40209 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.3K/yr | $500.1K | — | — | — | — | — | — | ok | 59.8 | 335710 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 5.9 | 36406 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6298.1K | $6298.1K | — | — | — | — | — | — | ok | 80.0 | 160014 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $150.9K/yr | $500.2K | — | — | — | — | — | — | ok | 62.7 | 92069 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3461.6K | — | — | — | — | — | — | ok | 33.2 | 77847 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 8.0 | 45373 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.3K/yr | $0.1K | — | — | — | — | — | — | ok | 24.2 | 142744 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 14.3 | 66432 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.3K/yr | $297.6K | — | — | — | — | — | — | ok | 86.7 | 499128 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 11.5 | 65157 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6619.8K | $6619.8K | — | — | — | — | — | — | ok | 90.4 | 157390 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $128.1K/yr | $503.8K | — | — | — | — | — | — | ok | 65.7 | 83839 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 47 | $3656.0K | — | — | — | — | — | — | ok | 31.5 | 93370 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $73.1K | $73.1K | — | — | — | — | — | — | ok | 85.8 | 76531 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $77.1K/yr | $500.1K | — | — | — | — | — | — | ok | 38.3 | 68613 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $71.3K | — | — | — | — | — | — | ok | 34.9 | 40568 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6807.2K | $6807.2K | — | — | — | — | — | — | ok | 74.9 | 169787 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.9K/yr | $500.7K | — | — | — | — | — | — | ok | 70.8 | 103805 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3410.5K | — | — | — | — | — | — | ok | 36.4 | 94613 |
| N · max-end-balance | $1271.4K | $1271.4K | — | — | — | — | — | — | ok | 32.1 | 120865 |
| N · max-sustainable-spending | $119.4K/yr | $15.7K | — | — | — | — | — | — | ok | 17.7 | 38695 |
| N-owned · max-end-balance | $1382.2K | $1382.2K | — | — | — | — | — | — | ok | 126.7 | 470070 |
| N-owned · max-sustainable-spending | $121.2K/yr | $3.8K | — | — | — | — | — | — | ok | 21.6 | 99800 |
| O · max-end-balance | $4398.8K | $4398.8K | — | — | — | — | — | — | ok | 23.1 | 73055 |
| O · max-sustainable-spending | $212.0K/yr | $3.4K | — | — | — | — | — | — | ok | 14.1 | 36035 |
| O · min-retirement-age | age 58 | $297.1K | — | — | — | — | — | — | ok | 20.0 | 82042 |
| O-owned · max-end-balance | $4416.3K | $4416.3K | — | — | — | — | — | — | ok | 68.3 | 278541 |
| O-owned · max-sustainable-spending | $212.1K/yr | $0.0K | — | — | — | — | — | — | ok | 16.8 | 57638 |
| O-owned · min-retirement-age | age 58 | $332.4K | — | — | — | — | — | — | ok | 24.0 | 119183 |
| P · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.2 | 13687 |
| P · max-sustainable-spending | $98.3K/yr | $11.5K | — | — | — | — | — | — | ok | 22.3 | 57921 |
| P · min-retirement-age | age 62 | $0.0K | — | — | — | — | — | — | ok | 2.3 | 14851 |
| P-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 5.0 | 30748 |
| P-owned · max-sustainable-spending | $99.2K/yr | $1.2K | — | — | — | — | — | — | ok | 22.0 | 89889 |
| P-owned · min-retirement-age | age 62 | $0.0K | — | — | — | — | — | — | ok | 4.8 | 30757 |
| Q · max-end-balance | $3114.8K | $3114.8K | — | — | — | — | — | — | ok | 8.6 | 11469 |
| Q · max-sustainable-spending | $221.4K/yr | $3.3K | — | — | — | — | — | — | ok | 26.3 | 121487 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | — | — | — | — | — | — | ok | 60.4 | 80269 |
| Q-owned · max-sustainable-spending | $221.8K/yr | $0.8K | — | — | — | — | — | — | ok | 28.4 | 123665 |
| R · max-end-balance | $1965.4K | $1965.4K | — | — | — | — | — | — | ok | 51.0 | 149712 |
| R · max-sustainable-spending | $108.5K/yr | $11.5K | — | — | — | — | — | — | ok | 34.9 | 57797 |
| R-owned · max-end-balance | $2145.3K | $2145.3K | — | — | — | — | — | — | ok | 135.5 | 493189 |
| R-owned · max-sustainable-spending | $108.2K/yr | $106.0K | — | — | — | — | — | — | ok | 21.7 | 87856 |
| S · max-end-balance | $3024.9K | $3024.9K | — | — | — | — | — | — | ok | 25.2 | 64544 |
| S · max-sustainable-spending | $122.3K/yr | $123.3K | — | — | — | — | — | — | ok | 26.4 | 53174 |
| S-owned · max-end-balance | $3260.6K | $3260.6K | — | — | — | — | — | — | ok | 98.9 | 340859 |
| S-owned · max-sustainable-spending | $123.2K/yr | $114.2K | — | — | — | — | — | — | ok | 29.1 | 95892 |
| T · max-end-balance | $1060.0K | $1060.0K | — | — | — | — | — | — | ok | 26.9 | 96873 |
| T · max-sustainable-spending | $265.2K/yr | $17.5K | — | — | — | — | — | — | ok | 30.6 | 142697 |
| T-owned · max-end-balance | $1153.4K | $1153.4K | — | — | — | — | — | — | ok | 65.7 | 370682 |
| T-owned · max-sustainable-spending | $269.3K/yr | $4.9K | — | — | — | — | — | — | ok | 67.5 | 368873 |
| X-fireopt-2026-05-29 · max-end-balance | $5060.8K | $5060.8K | — | — | — | — | — | — | ok | 176.6 | 506278 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $193.9K/yr | $371.0K | — | — | — | — | — | — | ok | 63.9 | 199007 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $548.5K | — | — | — | — | — | — | ok | 24.6 | 77028 |
| X-fireopt-optimized · max-end-balance | $12801.8K | $12801.8K | — | — | — | — | — | — | ok | 84.9 | 373036 |
| X-fireopt-optimized · max-sustainable-spending | $227.9K/yr | $189.7K | — | — | — | — | — | — | ok | 82.7 | 198126 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2684.6K | — | — | — | — | — | — | ok | 32.9 | 93759 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2849.5K | $2849.5K | — | — | — | — | — | — | ok | 150.1 | 403449 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $181.0K/yr | $1.0K | — | — | — | — | — | — | ok | 40.8 | 126335 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $408.0K | — | — | — | — | — | — | ok | 32.8 | 111447 |
| Z58 · max-end-balance | $598.2K | $598.2K | — | — | — | — | — | — | ok | 14.2 | 161391 |
| Z58 · max-sustainable-spending | $122.4K/yr | $1.2K | — | — | — | — | — | — | ok | 34.1 | 179158 |
| Z65 · max-end-balance | $1134.7K | $1134.7K | — | — | — | — | — | — | ok | 40.7 | 131455 |
| Z65 · max-sustainable-spending | $150.6K/yr | $2.6K | — | — | — | — | — | — | ok | 43.5 | 219795 |
| Z65 · min-retirement-age | age 58 | $598.2K | — | — | — | — | — | — | ok | 10.1 | 90470 |
