# Scorecard — v2, full set

Generated 2026-12-01 15:25 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 19.3s, p95 92.7s, total 7554s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 42 | 1 |  |
| G5 Floor | ✅ | 23 | 0 |  |
| G6 Start independence | — | 0 | 0 |  |
| G7 Stability | — | 0 | 0 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 244 | 0 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- T-owned · max-end-balance: gap $0.5K (0.039%) > $0.1K

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2291.1K | $2291.1K | — | — | — | — | — | — | ok | 45.8 | 101005 |
| A · max-sustainable-spending | $178.0K/yr | $10.5K | — | — | — | — | — | — | ok | 8.4 | 32545 |
| A · min-retirement-age | age 61 | $47.1K | — | — | — | — | — | — | ok | 19.3 | 114433 |
| A-owned · max-end-balance | $2302.4K | $2302.4K | — | — | — | — | — | — | ok | 70.4 | 326465 |
| A-owned · max-sustainable-spending | $178.1K/yr | $2.8K | — | — | — | — | — | — | ok | 14.3 | 78133 |
| A-owned · min-retirement-age | age 61 | $47.0K | — | — | — | — | — | — | ok | 11.6 | 76793 |
| B · max-end-balance | $5518.2K | $5518.2K | — | — | — | — | — | — | ok | 16.3 | 16209 |
| B · max-sustainable-spending | $171.0K/yr | $11.0K | — | — | — | — | — | — | ok | 17.7 | 39043 |
| B · min-retirement-age | age 55 | $2434.0K | — | — | — | — | — | — | ok | 7.3 | 39066 |
| B-owned · max-end-balance | $5687.2K | $5687.2K | — | — | — | — | — | — | ok | 104.9 | 277006 |
| B-owned · max-sustainable-spending | $171.5K/yr | $1.6K | — | — | — | — | — | — | ok | 18.8 | 90054 |
| B-owned · min-retirement-age | age 55 | $2616.5K | — | — | — | — | — | — | ok | 19.3 | 112148 |
| C · max-end-balance | $5430.6K | $5430.6K | — | — | — | — | — | — | ok | 43.2 | 108450 |
| C · max-sustainable-spending | $227.5K/yr | $22.4K | — | — | — | — | — | — | ok | 17.8 | 34404 |
| C · min-retirement-age | age 57 | $674.4K | — | — | — | — | — | — | ok | 19.8 | 91167 |
| C-owned · max-end-balance | $5478.0K | $5478.0K | — | — | — | — | — | — | ok | 73.8 | 251404 |
| C-owned · max-sustainable-spending | $228.8K/yr | $7.4K | — | — | — | — | — | — | ok | 17.7 | 73657 |
| C-owned · min-retirement-age | age 56 | $34.1K | — | — | — | — | — | — | ok | 30.0 | 189525 |
| D · max-end-balance | $5564.0K | $5564.0K | — | — | — | — | — | — | ok | 16.9 | 34229 |
| D · max-sustainable-spending | $92.8K/yr | $4.5K | — | — | — | — | — | — | ok | 16.1 | 39929 |
| D · min-retirement-age | age 41 | $2231.8K | — | — | — | — | — | — | ok | 9.2 | 38548 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | — | — | — | — | — | — | ok | 92.7 | 298245 |
| D-owned · max-sustainable-spending | $94.1K/yr | $14.4K | — | — | — | — | — | — | ok | 52.3 | 91598 |
| D-owned · min-retirement-age | age 41 | $2564.3K | — | — | — | — | — | — | ok | 11.2 | 99617 |
| E · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.5 | 4814 |
| E · max-sustainable-spending | $241.6K/yr | $0.0K | — | — | — | — | — | — | ok | 0.8 | 9917 |
| E · min-retirement-age | age 56 | $386.7K | — | — | — | — | — | — | ok | 0.9 | 7438 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.7 | 5444 |
| E-owned · max-sustainable-spending | $241.6K/yr | $0.0K | — | — | — | — | — | — | ok | 1.0 | 11267 |
| E-owned · min-retirement-age | age 56 | $386.7K | — | — | — | — | — | — | ok | 1.1 | 8500 |
| F · max-end-balance | $6897.9K | $6897.9K | — | — | — | — | — | — | ok | 13.6 | 28027 |
| F · max-sustainable-spending | $252.2K/yr | $14.2K | — | — | — | — | — | — | ok | 13.2 | 27432 |
| F · min-retirement-age | age 59 | $3799.9K | — | — | — | — | — | — | ok | 9.1 | 43044 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | — | — | — | — | — | — | ok | 50.8 | 203559 |
| F-owned · max-sustainable-spending | $253.4K/yr | $6.0K | — | — | — | — | — | — | ok | 12.0 | 55185 |
| F-owned · min-retirement-age | age 59 | $3890.4K | — | — | — | — | — | — | ok | 16.8 | 77933 |
| G · max-end-balance | $6137.8K | $6137.8K | — | — | — | — | — | — | ok | 70.0 | 87621 |
| G · max-sustainable-spending | $234.8K/yr | $7.1K | — | — | — | — | — | — | ok | 28.1 | 55860 |
| G · min-retirement-age | age 56 | $598.5K | — | — | — | — | — | — | ok | 21.1 | 89872 |
| G-owned · max-end-balance | $6140.1K | $6140.1K | — | — | — | — | — | — | ok | 51.5 | 187811 |
| G-owned · max-sustainable-spending | $236.3K/yr | $0.4K | — | — | — | — | — | — | ok | 20.6 | 79805 |
| G-owned · min-retirement-age | age 56 | $687.5K | — | — | — | — | — | — | ok | 22.8 | 125059 |
| H · max-end-balance | $2830.9K | $2830.9K | — | — | — | — | — | — | ok | 53.2 | 112875 |
| H · max-sustainable-spending | $192.1K/yr | $0.0K | — | — | — | — | — | — | ok | 18.7 | 29256 |
| H · min-retirement-age | age 60 | $235.0K | — | — | — | — | — | — | ok | 16.8 | 65843 |
| H-owned · max-end-balance | $2846.7K | $2846.7K | — | — | — | — | — | — | ok | 67.8 | 336999 |
| H-owned · max-sustainable-spending | $192.3K/yr | $2.1K | — | — | — | — | — | — | ok | 15.9 | 75174 |
| H-owned · min-retirement-age | age 60 | $246.7K | — | — | — | — | — | — | ok | 16.8 | 101293 |
| I · max-end-balance | $2394.6K | $2394.6K | — | — | — | — | — | — | ok | 42.3 | 81897 |
| I · max-sustainable-spending | $179.5K/yr | $17.8K | — | — | — | — | — | — | ok | 9.0 | 37002 |
| I · min-retirement-age | age 61 | $163.1K | — | — | — | — | — | — | ok | 14.2 | 63162 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | — | — | — | — | — | — | ok | 97.0 | 285765 |
| I-owned · max-sustainable-spending | $179.5K/yr | $20.7K | — | — | — | — | — | — | ok | 15.3 | 78219 |
| I-owned · min-retirement-age | age 61 | $169.9K | — | — | — | — | — | — | ok | 19.9 | 94519 |
| J · max-end-balance | $11408.3K | $11408.3K | — | — | — | — | — | — | ok | 85.5 | 136551 |
| J · max-sustainable-spending | $253.9K/yr | $2.5K | — | — | — | — | — | — | ok | 18.2 | 75724 |
| J · min-retirement-age | age 52 | $7241.5K | — | — | — | — | — | — | ok | 20.3 | 80528 |
| J-owned · max-end-balance | $11623.1K | $11623.1K | — | — | — | — | — | — | ok | 78.3 | 367264 |
| J-owned · max-sustainable-spending | $255.1K/yr | $0.3K | — | — | — | — | — | — | ok | 25.8 | 122531 |
| J-owned · min-retirement-age | age 52 | $8018.3K | — | — | — | — | — | — | ok | 19.7 | 109704 |
| K · max-end-balance | $1315.4K | $1315.4K | — | — | — | — | — | — | ok | 26.8 | 61469 |
| K · max-sustainable-spending | $168.5K/yr | $1.0K | — | — | — | — | — | — | ok | 17.2 | 25496 |
| K · min-retirement-age | age 58 | $917.6K | — | — | — | — | — | — | ok | 9.4 | 46873 |
| K-owned · max-end-balance | $1729.6K | $1729.6K | — | — | — | — | — | — | ok | 70.1 | 361737 |
| K-owned · max-sustainable-spending | $177.6K/yr | $2.3K | — | — | — | — | — | — | ok | 28.3 | 98545 |
| K-owned · min-retirement-age | age 58 | $1319.8K | — | — | — | — | — | — | ok | 15.6 | 99438 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | — | ok | 1.0 | 8348 |
| L · max-sustainable-spending | $127.9K/yr | $0.4K | $0.0K | 0.163% | — | $128.4K: infeasible | 7 → 7 | — | ok | 4.2 | 23111 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 17 → 17 | — | ok | 1.1 | 9505 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 2.1 | 21937 |
| L-owned · max-sustainable-spending | $130.2K/yr | $2.7K | $0.0K | 0.000% | — | $130.7K: infeasible | 24 → 24 | — | ok | 7.9 | 41680 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | — | ok | 2.4 | 23796 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 16 → 16 | — | ok | 1.0 | 8991 |
| M · max-sustainable-spending | $121.4K/yr | $4.6K | $0.0K | 0.000% | — | $121.9K: infeasible | 3 → 3 | — | ok | 8.7 | 23734 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 3.7 | 23433 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.4K/yr | $4.3K | — | — | — | — | — | — | ok | 6.6 | 25204 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 2.5 | 12646 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $5910.1K | $5910.1K | — | — | — | — | — | — | ok | 141.5 | 314284 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $164.5K/yr | $523.7K | — | — | — | — | — | — | ok | 261.4 | 441526 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3012.0K | — | — | — | — | — | — | ok | 28.9 | 124016 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7777.3K | $7777.3K | — | — | — | — | — | — | ok | 48.0 | 167348 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.3K/yr | $501.3K | — | — | — | — | — | — | ok | 138.3 | 103940 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4917.8K | — | — | — | — | — | — | ok | 18.5 | 108458 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1146.3K | $1146.3K | — | — | — | — | — | — | ok | 30.3 | 282012 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.6K/yr | $0.3K | — | — | — | — | — | — | ok | 44.9 | 377473 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $531.1K | — | — | — | — | — | — | ok | 10.3 | 99135 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.8K | $2050.8K | — | — | — | — | — | — | ok | 74.4 | 248978 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $127.8K/yr | $15.9K | — | — | — | — | — | — | ok | 14.4 | 95096 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $1010.2K | — | — | — | — | — | — | ok | 15.7 | 113962 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | — | — | — | — | — | — | ok | 63.2 | 173505 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $504.0K | — | — | — | — | — | — | ok | 30.9 | 175251 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $954.6K | — | — | — | — | — | — | ok | 10.1 | 68349 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | — | — | — | — | — | — | ok | 18.2 | 147700 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $500.0K | — | — | — | — | — | — | ok | 16.1 | 92721 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $586.9K | — | — | — | — | — | — | ok | 4.2 | 41688 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | — | — | — | — | — | — | ok | 14.4 | 170095 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.3K/yr | $500.8K | — | — | — | — | — | — | ok | 14.8 | 189191 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1569.0K | — | — | — | — | — | — | ok | 6.0 | 77408 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | $0.0K | 0.000% | -$16.4K | — | 1 → 1 | — | ok | 30.9 | 120351 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $119.1K/yr | $500.1K | $0.0K | 0.000% | -$29.1K | $119.6K: infeasible | 9 → 9 | — | ok | 11.2 | 100118 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | — | — | — | — | — | — | ok | 38.6 | 98724 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.5K/yr | $509.4K | — | — | — | — | — | — | ok | 49.0 | 201381 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1412.3K | — | — | — | — | — | — | ok | 13.5 | 56117 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.7 | 20549 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.8K/yr | $297.8K | — | — | — | — | — | — | ok | 3.0 | 29606 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 1.4 | 10997 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | — | — | — | — | — | — | ok | 48.0 | 193064 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.6K/yr | $13.6K | — | — | — | — | — | — | ok | 13.4 | 54246 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $124.9K | — | — | — | — | — | — | ok | 11.6 | 87735 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | — | — | — | — | — | — | ok | 62.7 | 240935 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $102.2K/yr | $1.2K | — | — | — | — | — | — | ok | 23.1 | 90659 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $113.4K | — | — | — | — | — | — | ok | 27.6 | 138627 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | $0.0K | 0.000% | -$27.5K | — | 7 → 7 | — | ok | 56.2 | 256076 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.7K/yr | $500.0K | $0.0K | 0.000% | -$26.6K | $86.2K: infeasible | 8 → 8 | — | ok | 24.4 | 183493 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 5.0 | 28266 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $64.2K/yr | $500.2K | — | — | — | — | — | — | ok | 9.9 | 77836 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 2.3 | 14851 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | — | — | — | — | — | — | ok | 28.0 | 75041 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.4K/yr | $500.0K | — | — | — | — | — | — | ok | 8.8 | 63788 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $695.4K | — | — | — | — | — | — | ok | 4.6 | 27996 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 9.2 | 50513 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $81.1K/yr | $5.0K | — | — | — | — | — | — | ok | 55.1 | 360411 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 8.5 | 52143 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5210.2K | $5210.2K | — | — | — | — | — | — | ok | 75.7 | 170586 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.5K/yr | $518.4K | — | — | — | — | — | — | ok | 23.2 | 73080 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2314.1K | — | — | — | — | — | — | ok | 21.9 | 79595 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.2K | $1266.2K | — | — | — | — | — | — | ok | 61.1 | 233265 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $96.1K/yr | $301.0K | — | — | — | — | — | — | ok | 13.3 | 59573 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $185.2K | — | — | — | — | — | — | ok | 14.3 | 66937 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 3.4 | 33741 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $60.1K/yr | $500.0K | — | — | — | — | — | — | ok | 9.5 | 113042 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | — | — | — | — | — | — | ok | 4.4 | 37440 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | — | ok | 2.3 | 22394 |
| M-owned · max-sustainable-spending | $123.0K/yr | $0.2K | $0.0K | 0.000% | — | $123.5K: infeasible | 24 → 24 | — | ok | 9.0 | 60028 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | — | — | — | — | — | — | ok | 24.5 | 104523 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $102.0K/yr | $4.9K | — | — | — | — | — | — | ok | 21.7 | 38847 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2895.1K | — | — | — | — | — | — | ok | 4.8 | 25575 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | $0.0K | 0.000% | -$1.2K | — | 16 → 16 | — | ok | 35.9 | 185929 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $78.9K/yr | $355.0K | $0.0K | 0.010% | -$5.9K | $79.4K: infeasible | 25 → 25 | — | ok | 25.2 | 226033 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $634.4K | $0.0K | 0.000% | -$2.0K | — | 0 → 0 | — | ok | 9.3 | 96555 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | $0.0K | 0.000% | -$1.5K | — | 0 → 0 | — | ok | 5.5 | 118789 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.6K/yr | $350.0K | $0.0K | 0.000% | -$2.5K | $74.1K: infeasible | 0 → 0 | — | ok | 8.0 | 143649 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.8K | $207.8K | $0.0K | 0.013% | -$5.7K | — | 21 → 21 | — | ok | 8.6 | 109684 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.7K/yr | $350.0K | $0.0K | 0.009% | -$4.0K | $51.2K: infeasible | 0 → 0 | — | ok | 6.4 | 39337 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 4.0 | 27942 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $42.8K/yr | $9.8K | — | — | — | — | — | — | ok | 13.3 | 71956 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 4.5 | 29170 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 7.0 | 46338 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $57.1K/yr | $198.0K | — | — | — | — | — | — | ok | 34.7 | 245995 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | — | — | — | — | — | — | ok | 7.2 | 48526 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | $0.0K | 0.000% | -$14.7K | — | 0 → 0 | — | ok | 43.5 | 97336 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.6K/yr | $4.9K | $0.3K | 5.286% | -$4.6K | $90.1K: infeasible | 13 → 13 | — | ok | 16.4 | 37201 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 6 → 6 | — | ok | 1.6 | 22163 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.6K/yr | $0.0K | $0.0K | 0.000% | — | $36.1K: infeasible | 0 → 0 | — | ok | 5.9 | 93786 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.5K | $4347.5K | — | — | — | — | — | — | ok | 39.1 | 102510 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.5K/yr | $366.0K | — | — | — | — | — | — | ok | 36.7 | 65814 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2667.6K | — | — | — | — | — | — | ok | 5.3 | 33590 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | $0.0K | 0.000% | -$2.1K | — | 0 → 0 | — | ok | 29.8 | 83031 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.4K/yr | $0.4K | $0.0K | 0.001% | — | $104.9K: infeasible | 26 → 26 | — | ok | 9.8 | 32078 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $543.7K | $0.0K | 0.000% | -$30.2K | — | 8 → 8 | — | ok | 9.2 | 66414 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | $0.0K | 0.000% | -$18.6K | — | 0 → 0 | — | ok | 24.4 | 96114 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.3K/yr | $375.0K | $1.5K | 0.410% | -$7.1K | $115.8K: infeasible | 7 → 7 | — | ok | 20.6 | 60930 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $9.3K | $9.3K | — | — | — | — | — | — | ok | 30.7 | 65888 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K/yr | $15.2K | — | — | — | — | — | — | ok | 16.3 | 40025 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $9.1K | — | — | — | — | — | — | ok | 8.5 | 28400 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 12.2 | 69758 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $77.5K/yr | $33.8K | — | — | — | — | — | — | ok | 59.3 | 120473 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 14.8 | 71081 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $592.9K | $592.9K | — | — | — | — | — | — | ok | 62.4 | 249263 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.6K/yr | $509.9K | — | — | — | — | — | — | ok | 37.1 | 221153 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $158.1K | — | — | — | — | — | — | ok | 16.2 | 92412 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | — | — | — | — | — | — | ok | 28.6 | 172427 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.9K/yr | $500.0K | — | — | — | — | — | — | ok | 14.5 | 103421 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $108.5K | — | — | — | — | — | — | ok | 13.1 | 84825 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | — | — | — | — | — | — | ok | 52.0 | 126732 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.1K/yr | $528.3K | — | — | — | — | — | — | ok | 38.1 | 216050 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | — | — | — | — | — | — | ok | 90.5 | 394594 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $117.1K/yr | $0.2K | — | — | — | — | — | — | ok | 11.4 | 69627 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 5.0 | 37080 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.3K/yr | $500.2K | — | — | — | — | — | — | ok | 40.4 | 265138 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 6.3 | 37475 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6298.1K | $6298.1K | — | — | — | — | — | — | ok | 91.6 | 166218 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $150.9K/yr | $502.9K | — | — | — | — | — | — | ok | 44.6 | 92881 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3444.2K | — | — | — | — | — | — | ok | 33.9 | 87928 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 6.4 | 45597 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.3K/yr | $0.1K | — | — | — | — | — | — | ok | 21.2 | 142751 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 11.0 | 60596 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.3K/yr | $298.1K | — | — | — | — | — | — | ok | 198.6 | 431202 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 10.1 | 66583 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6439.9K | $6439.9K | — | — | — | — | — | — | ok | 70.5 | 118803 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $117.8K/yr | $2077.7K | — | — | — | — | — | — | ok | 63.2 | 97950 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 47 | $3683.8K | — | — | — | — | — | — | ok | 35.2 | 76715 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $74.0K | $74.0K | — | — | — | — | — | — | ok | 70.3 | 63609 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $77.5K/yr | $500.4K | — | — | — | — | — | — | ok | 37.1 | 57476 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $74.0K | — | — | — | — | — | — | ok | 19.1 | 45232 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6787.0K | $6787.0K | — | — | — | — | — | — | ok | 78.4 | 169846 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.9K/yr | $500.4K | — | — | — | — | — | — | ok | 62.2 | 96390 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3643.4K | — | — | — | — | — | — | ok | 34.3 | 125401 |
| N · max-end-balance | $1271.4K | $1271.4K | $0.1K | 0.008% | -$58.1K | — | 19 → 18 | — | ok | 36.9 | 120867 |
| N · max-sustainable-spending | $119.4K/yr | $15.7K | $15.8K | 101.026% | — | $119.9K: infeasible | 21 → 21 | — | ok | 13.8 | 38695 |
| N-owned · max-end-balance | $1382.2K | $1382.2K | $0.0K | 0.000% | -$168.9K | — | 4 → 4 | — | ok | 94.9 | 470072 |
| N-owned · max-sustainable-spending | $121.2K/yr | $3.8K | $0.0K | 0.000% | — | $121.7K: infeasible | 27 → 27 | — | ok | 18.4 | 99800 |
| O · max-end-balance | $4398.8K | $4398.8K | — | — | — | — | — | — | ok | 25.8 | 74082 |
| O · max-sustainable-spending | $212.0K/yr | $3.4K | — | — | — | — | — | — | ok | 22.3 | 36035 |
| O · min-retirement-age | age 58 | $296.7K | — | — | — | — | — | — | ok | 18.3 | 84780 |
| O-owned · max-end-balance | $4416.3K | $4416.3K | — | — | — | — | — | — | ok | 62.9 | 278541 |
| O-owned · max-sustainable-spending | $212.1K/yr | $0.0K | — | — | — | — | — | — | ok | 12.9 | 57638 |
| O-owned · min-retirement-age | age 58 | $332.4K | — | — | — | — | — | — | ok | 23.5 | 122039 |
| P · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.8 | 13687 |
| P · max-sustainable-spending | $98.3K/yr | $11.5K | — | — | — | — | — | — | ok | 18.5 | 57921 |
| P · min-retirement-age | age 62 | $0.0K | — | — | — | — | — | — | ok | 1.9 | 14851 |
| P-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 7.2 | 30748 |
| P-owned · max-sustainable-spending | $99.2K/yr | $1.2K | — | — | — | — | — | — | ok | 16.1 | 89889 |
| P-owned · min-retirement-age | age 62 | $0.0K | — | — | — | — | — | — | ok | 4.2 | 30757 |
| Q · max-end-balance | $3114.8K | $3114.8K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | — | ok | 12.9 | 11471 |
| Q · max-sustainable-spending | $221.4K/yr | $3.3K | $0.0K | 1.106% | — | $221.9K: infeasible | 21 → 21 | — | ok | 20.0 | 121487 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | $0.0K | 0.000% | -$83.8K | — | 2 → 2 | — | ok | 54.2 | 80271 |
| Q-owned · max-sustainable-spending | $221.8K/yr | $0.8K | $0.0K | 0.406% | — | $222.4K: infeasible | 20 → 20 | — | ok | 20.2 | 123665 |
| R · max-end-balance | $1944.0K | $1944.0K | — | — | — | — | — | — | ok | 43.3 | 123367 |
| R · max-sustainable-spending | $107.6K/yr | $35.8K | — | — | — | — | — | — | ok | 26.4 | 39408 |
| R-owned · max-end-balance | $2148.8K | $2148.8K | — | — | — | — | — | — | ok | 135.8 | 462385 |
| R-owned · max-sustainable-spending | $107.9K/yr | $134.8K | — | — | — | — | — | — | ok | 52.2 | 100242 |
| S · max-end-balance | $3024.9K | $3024.9K | — | — | — | — | — | — | ok | 44.6 | 67029 |
| S · max-sustainable-spending | $122.9K/yr | $79.5K | — | — | — | — | — | — | ok | 25.0 | 46690 |
| S-owned · max-end-balance | $3266.5K | $3266.5K | — | — | — | — | — | — | ok | 95.3 | 328967 |
| S-owned · max-sustainable-spending | $122.5K/yr | $176.0K | — | — | — | — | — | — | ok | 24.4 | 88707 |
| T · max-end-balance | $1062.4K | $1062.4K | $0.1K | 0.008% | -$78.7K | — | 18 → 18 | — | ok | 23.8 | 99594 |
| T · max-sustainable-spending | $265.2K/yr | $17.5K | $0.3K | 1.820% | — | $265.9K: infeasible | 20 → 17 | — | ok | 23.8 | 142697 |
| T-owned · max-end-balance | $1154.9K | $1154.9K | $0.5K | 0.039% | -$171.2K | — | 0 → 0 | — | ok | 54.9 | 377642 |
| T-owned · max-sustainable-spending | $269.3K/yr | $4.9K | $0.1K | 2.832% | — | $270.0K: infeasible | 24 → 24 | — | ok | 47.2 | 368873 |
| X-fireopt-2026-05-29 · max-end-balance | $5062.9K | $5062.9K | — | — | — | — | — | — | ok | 148.8 | 561033 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $194.3K/yr | $373.7K | — | — | — | — | — | — | ok | 59.0 | 194489 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $555.2K | — | — | — | — | — | — | ok | 24.5 | 94605 |
| X-fireopt-optimized · max-end-balance | $12808.8K | $12808.8K | — | — | — | — | — | — | ok | 75.6 | 362084 |
| X-fireopt-optimized · max-sustainable-spending | $227.8K/yr | $164.3K | — | — | — | — | — | — | ok | 57.5 | 129880 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2684.2K | — | — | — | — | — | — | ok | 48.1 | 127522 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2850.0K | $2850.0K | — | — | — | — | — | — | ok | 125.4 | 394056 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $181.0K/yr | $1.0K | — | — | — | — | — | — | ok | 50.6 | 126385 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $408.0K | — | — | — | — | — | — | ok | 29.5 | 114443 |
| Z58 · max-end-balance | $598.2K | $598.2K | — | — | — | — | — | — | ok | 14.6 | 172561 |
| Z58 · max-sustainable-spending | $122.5K/yr | $0.3K | — | — | — | — | — | — | ok | 111.1 | 239766 |
| Z65 · max-end-balance | $1134.7K | $1134.7K | — | — | — | — | — | — | ok | 49.4 | 131462 |
| Z65 · max-sustainable-spending | $150.6K/yr | $2.6K | — | — | — | — | — | — | ok | 34.7 | 219795 |
| Z65 · min-retirement-age | age 58 | $598.5K | — | — | — | — | — | — | ok | 9.7 | 102381 |
