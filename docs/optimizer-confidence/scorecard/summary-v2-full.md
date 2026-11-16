# Scorecard — v2, full set

Generated 2026-11-16 23:17 by `pnpm scorecard`. 89 runs, 0 errors, 0 missing. Wall time median 10.0s, p95 31.2s, total 1066s.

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
| G-C Contracts | ❌ | 89 | 12 |  |

<details><summary>Gate failures</summary>

**G-C Contracts**

- I-owned · max-end-balance: round-trip-conversion
- J-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: round-trip-conversion
- M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance: round-trip-conversion
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: round-trip-conversion
- R-owned · max-end-balance: round-trip-conversion
- S-owned · max-end-balance: round-trip-conversion
- T-owned · max-end-balance: round-trip-conversion
- X-fireopt-optimized · max-end-balance: round-trip-conversion
- X-retirement-optimizer-2026-07-31 · max-end-balance: round-trip-conversion
- Z65 · max-end-balance: round-trip-conversion

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2290.0K | $2290.0K | — | — | — | — | — | — | ok | 20.9 | 27523 |
| A-owned · max-end-balance | $2301.7K | $2301.7K | — | — | — | — | — | — | ok | 20.4 | 31648 |
| B · max-end-balance | $5518.2K | $5518.2K | — | — | — | — | — | — | ok | 6.8 | 3593 |
| B-owned · max-end-balance | $5687.1K | $5687.1K | — | — | — | — | — | — | ok | 29.1 | 38200 |
| C · max-end-balance | $5430.6K | $5430.6K | — | — | — | — | — | — | ok | 11.2 | 21721 |
| C-owned · max-end-balance | $5478.0K | $5478.0K | — | — | — | — | — | — | ok | 22.2 | 50566 |
| D · max-end-balance | $5690.1K | $5690.1K | — | — | — | — | — | — | ok | 14.4 | 29263 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | — | — | — | — | — | — | ok | 25.5 | 43950 |
| E · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.3 | 1940 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.3 | 2210 |
| F · max-end-balance | $6897.9K | $6897.9K | — | — | — | — | — | — | ok | 5.1 | 8466 |
| F-owned · max-end-balance | $7021.7K | $7021.7K | — | — | — | — | — | — | ok | 26.2 | 38447 |
| G · max-end-balance | $6134.4K | $6134.4K | — | — | — | — | — | — | ok | 9.3 | 16137 |
| G-owned · max-end-balance | $6142.0K | $6142.0K | — | — | — | — | — | — | ok | 19.8 | 38698 |
| H · max-end-balance | $2830.9K | $2830.9K | — | — | — | — | — | — | ok | 22.6 | 32236 |
| H-owned · max-end-balance | $2843.5K | $2843.5K | — | — | — | — | — | — | ok | 23.2 | 38279 |
| I · max-end-balance | $2394.1K | $2394.1K | — | — | — | — | — | — | ok | 18.4 | 16512 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | — | — | — | — | — | — | round-trip-conversion | 26.9 | 31438 |
| J · max-end-balance | $11408.2K | $11408.2K | — | — | — | — | — | — | ok | 24.9 | 35523 |
| J-owned · max-end-balance | $11631.0K | $11631.0K | — | — | — | — | — | — | round-trip-conversion | 37.5 | 56058 |
| K · max-end-balance | $1315.3K | $1315.3K | — | — | — | — | — | — | ok | 12.4 | 18860 |
| K-owned · max-end-balance | $1729.8K | $1729.8K | — | — | — | — | — | — | ok | 43.8 | 38706 |
| L · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.3 | 1936 |
| L-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 4032 |
| M · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.3 | 1910 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 3182 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6035.4K | $6035.4K | — | — | — | — | — | — | round-trip-conversion | 32.0 | 39027 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7908.2K | $7908.2K | — | — | — | — | — | — | ok | 22.5 | 40255 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1151.2K | $1151.2K | — | — | — | — | — | — | ok | 4.9 | 38449 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.0K | $2050.0K | — | — | — | — | — | — | round-trip-conversion | 6.5 | 29689 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | — | — | — | — | — | — | ok | 16.1 | 30493 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.1K | $1638.1K | — | — | — | — | — | — | ok | 1.7 | 17014 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | — | — | — | — | — | — | ok | 2.6 | 30187 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | — | — | — | — | — | — | ok | 5.8 | 9447 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | — | — | — | — | — | — | ok | 6.7 | 9726 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.4 | 3052 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $912.6K | $912.6K | — | — | — | — | — | — | ok | 3.0 | 27534 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | — | — | — | — | — | — | ok | 21.7 | 36162 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | — | — | — | — | — | — | ok | 18.6 | 32976 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.4 | 3134 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | — | — | — | — | — | — | ok | 3.7 | 8442 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.2 | 5715 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5189.7K | $5189.7K | — | — | — | — | — | — | ok | 16.3 | 33675 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.5K | $1266.5K | — | — | — | — | — | — | ok | 13.4 | 29634 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 4856 |
| M-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.4 | 3778 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | — | — | — | — | — | — | ok | 1.3 | 7590 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | — | — | — | — | — | — | round-trip-conversion | 9.8 | 35018 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | — | — | — | — | — | — | ok | 0.6 | 12050 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $208.0K | $208.0K | — | — | — | — | — | — | ok | 2.1 | 9726 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 4213 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.7 | 4918 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | — | — | — | — | — | — | ok | 21.7 | 26539 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.3 | 3421 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.8K | $4347.8K | — | — | — | — | — | — | ok | 5.5 | 24462 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | — | — | — | — | — | — | ok | 8.3 | 9746 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | — | — | — | — | — | — | ok | 10.0 | 26541 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.6 | 3676 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.1 | 6287 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $589.4K | $589.4K | — | — | — | — | — | — | ok | 8.9 | 33831 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | — | — | — | — | — | — | ok | 2.1 | 17688 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | — | — | — | — | — | — | ok | 14.7 | 10867 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | — | — | — | — | — | — | ok | 30.4 | 38829 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.8 | 5201 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6297.5K | $6297.5K | — | — | — | — | — | — | ok | 15.5 | 27840 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.8 | 6089 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.9 | 5911 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6619.8K | $6619.8K | — | — | — | — | — | — | ok | 16.5 | 25562 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $68.6K | $68.6K | — | — | — | — | — | — | ok | 9.3 | 14317 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6807.2K | $6807.2K | — | — | — | — | — | — | round-trip-conversion | 14.0 | 27580 |
| N · max-end-balance | $1271.8K | $1271.8K | — | — | — | — | — | — | ok | 23.6 | 34248 |
| N-owned · max-end-balance | $1382.3K | $1382.3K | — | — | — | — | — | — | ok | 22.8 | 43719 |
| O · max-end-balance | $4398.8K | $4398.8K | — | — | — | — | — | — | ok | 9.0 | 17604 |
| O-owned · max-end-balance | $4416.3K | $4416.3K | — | — | — | — | — | — | ok | 19.3 | 38987 |
| P · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.3 | 2507 |
| P-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 4005 |
| Q · max-end-balance | $3114.8K | $3114.8K | — | — | — | — | — | — | ok | 6.4 | 2964 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | — | — | — | — | — | — | ok | 31.4 | 26043 |
| R · max-end-balance | $1965.1K | $1965.1K | — | — | — | — | — | — | ok | 13.4 | 29787 |
| R-owned · max-end-balance | $2097.2K | $2097.2K | — | — | — | — | — | — | round-trip-conversion | 10.5 | 36056 |
| S · max-end-balance | $3024.7K | $3024.7K | — | — | — | — | — | — | ok | 10.6 | 25270 |
| S-owned · max-end-balance | $3260.3K | $3260.3K | — | — | — | — | — | — | round-trip-conversion | 16.1 | 36054 |
| T · max-end-balance | $1060.0K | $1060.0K | — | — | — | — | — | — | ok | 12.1 | 31223 |
| T-owned · max-end-balance | $1151.9K | $1151.9K | — | — | — | — | — | — | round-trip-conversion | 13.9 | 36056 |
| X-fireopt-2026-05-29 · max-end-balance | $5062.4K | $5062.4K | — | — | — | — | — | — | ok | 24.6 | 39440 |
| X-fireopt-optimized · max-end-balance | $12800.6K | $12800.6K | — | — | — | — | — | — | round-trip-conversion | 14.9 | 36056 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2851.2K | $2851.2K | — | — | — | — | — | — | round-trip-conversion | 25.4 | 45582 |
| Z58 · max-end-balance | $598.5K | $598.5K | — | — | — | — | — | — | ok | 2.0 | 23387 |
| Z65 · max-end-balance | $1135.2K | $1135.2K | — | — | — | — | — | — | round-trip-conversion | 31.2 | 18158 |
