# Scorecard — v2, full set

Generated 2026-11-16 23:54 by `pnpm scorecard`. 89 runs, 0 errors, 0 missing. Wall time median 20.4s, p95 70.8s, total 2248s.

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
| G-C Contracts | ❌ | 89 | 19 |  |

<details><summary>Gate failures</summary>

**G-C Contracts**

- F-owned · max-end-balance: round-trip-conversion
- G-owned · max-end-balance: round-trip-conversion
- H-owned · max-end-balance: round-trip-conversion
- I-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: round-trip-conversion
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance: round-trip-conversion
- M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance: round-trip-conversion
- M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance: round-trip-conversion
- M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance: round-trip-conversion
- M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: round-trip-conversion
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance: round-trip-conversion
- R-owned · max-end-balance: round-trip-conversion
- S-owned · max-end-balance: round-trip-conversion
- T-owned · max-end-balance: round-trip-conversion
- X-fireopt-optimized · max-end-balance: round-trip-conversion
- X-retirement-optimizer-2026-07-31 · max-end-balance: round-trip-conversion
- Z58 · max-end-balance: round-trip-conversion

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2291.1K | $2291.1K | — | — | — | — | — | — | ok | 32.1 | 100040 |
| A-owned · max-end-balance | $2301.7K | $2301.7K | — | — | — | — | — | — | ok | 44.8 | 236648 |
| B · max-end-balance | $5518.2K | $5518.2K | — | — | — | — | — | — | ok | 8.4 | 15839 |
| B-owned · max-end-balance | $5687.2K | $5687.2K | — | — | — | — | — | — | ok | 50.0 | 261635 |
| C · max-end-balance | $5430.6K | $5430.6K | — | — | — | — | — | — | ok | 16.8 | 62946 |
| C-owned · max-end-balance | $5477.6K | $5477.6K | — | — | — | — | — | — | ok | 42.7 | 200291 |
| D · max-end-balance | $5690.1K | $5690.1K | — | — | — | — | — | — | ok | 21.5 | 83547 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | — | — | — | — | — | — | ok | 55.8 | 258478 |
| E · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.6 | 4523 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.5 | 5063 |
| F · max-end-balance | $6897.9K | $6897.9K | — | — | — | — | — | — | ok | 6.7 | 23426 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | — | — | — | — | — | — | round-trip-conversion | 32.8 | 196933 |
| G · max-end-balance | $6134.4K | $6134.4K | — | — | — | — | — | — | ok | 13.6 | 50837 |
| G-owned · max-end-balance | $6142.2K | $6142.2K | — | — | — | — | — | — | round-trip-conversion | 29.7 | 150447 |
| H · max-end-balance | $2830.9K | $2830.9K | — | — | — | — | — | — | ok | 31.7 | 111791 |
| H-owned · max-end-balance | $2849.4K | $2849.4K | — | — | — | — | — | — | round-trip-conversion | 70.8 | 252738 |
| I · max-end-balance | $2394.6K | $2394.6K | — | — | — | — | — | — | ok | 31.1 | 80977 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | — | — | — | — | — | — | round-trip-conversion | 51.7 | 215236 |
| J · max-end-balance | $11407.5K | $11407.5K | — | — | — | — | — | — | ok | 39.0 | 129109 |
| J-owned · max-end-balance | $11631.9K | $11631.9K | — | — | — | — | — | — | ok | 76.0 | 345572 |
| K · max-end-balance | $1315.4K | $1315.4K | — | — | — | — | — | — | ok | 19.0 | 63184 |
| K-owned · max-end-balance | $1729.8K | $1729.8K | — | — | — | — | — | — | ok | 66.9 | 296415 |
| L · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.0 | 7856 |
| L-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.0 | 20742 |
| M · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.0 | 8509 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.1 | 16063 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6035.4K | $6035.4K | — | — | — | — | — | — | round-trip-conversion | 65.4 | 253400 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7908.2K | $7908.2K | — | — | — | — | — | — | ok | 42.9 | 155191 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1151.2K | $1151.2K | — | — | — | — | — | — | round-trip-conversion | 20.8 | 229072 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.3K | $2050.3K | — | — | — | — | — | — | round-trip-conversion | 26.5 | 197681 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | — | — | — | — | — | — | ok | 28.1 | 112878 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | — | — | — | — | — | — | ok | 8.8 | 86316 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | — | — | — | — | — | — | round-trip-conversion | 10.7 | 124490 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | — | — | — | — | — | — | ok | 9.6 | 50485 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | — | — | — | — | — | — | ok | 11.3 | 49034 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.6 | 14172 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | — | — | — | — | — | — | ok | 15.5 | 134986 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | — | — | — | — | — | — | ok | 46.4 | 208879 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | — | — | — | — | — | — | ok | 34.3 | 201800 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.1 | 18283 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | — | — | — | — | — | — | ok | 8.9 | 53669 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 8.5 | 60078 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5194.7K | $5194.7K | — | — | — | — | — | — | ok | 37.8 | 151165 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.5K | $1266.5K | — | — | — | — | — | — | ok | 30.8 | 187182 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.7 | 31651 |
| M-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.9 | 21268 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | — | — | — | — | — | — | ok | 5.8 | 57922 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | — | — | — | — | — | — | round-trip-conversion | 20.4 | 134361 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | — | — | — | — | — | — | round-trip-conversion | 4.7 | 93954 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $208.0K | $208.0K | — | — | — | — | — | — | ok | 4.0 | 35165 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 3.4 | 31288 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 6.4 | 44268 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | — | — | — | — | — | — | round-trip-conversion | 35.4 | 87834 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.5 | 21025 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.8K | $4347.8K | — | — | — | — | — | — | ok | 12.1 | 88874 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | — | — | — | — | — | — | ok | 12.1 | 49102 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | — | — | — | — | — | — | round-trip-conversion | 14.3 | 85604 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 4.9 | 26638 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 11.5 | 80893 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $591.1K | $591.1K | — | — | — | — | — | — | ok | 24.2 | 139386 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | — | — | — | — | — | — | ok | 12.0 | 109574 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | — | — | — | — | — | — | ok | 21.8 | 55405 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | — | — | — | — | — | — | ok | 57.6 | 289306 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 4.7 | 38234 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6298.1K | $6298.1K | — | — | — | — | — | — | ok | 28.6 | 93625 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 5.7 | 43283 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 8.9 | 64317 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6619.8K | $6619.8K | — | — | — | — | — | — | ok | 39.7 | 118453 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $73.1K | $73.1K | — | — | — | — | — | — | ok | 14.4 | 44388 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6807.2K | $6807.2K | — | — | — | — | — | — | round-trip-conversion | 30.6 | 142631 |
| N · max-end-balance | $1271.8K | $1271.8K | — | — | — | — | — | — | ok | 33.8 | 122137 |
| N-owned · max-end-balance | $1382.2K | $1382.2K | — | — | — | — | — | — | ok | 62.5 | 391707 |
| O · max-end-balance | $4398.8K | $4398.8K | — | — | — | — | — | — | ok | 17.2 | 72372 |
| O-owned · max-end-balance | $4416.3K | $4416.3K | — | — | — | — | — | — | ok | 42.5 | 217882 |
| P · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.4 | 13120 |
| P-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.9 | 29303 |
| Q · max-end-balance | $3114.8K | $3114.8K | — | — | — | — | — | — | ok | 7.1 | 11230 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | — | — | — | — | — | — | ok | 32.8 | 69741 |
| R · max-end-balance | $1965.5K | $1965.5K | — | — | — | — | — | — | ok | 31.0 | 148203 |
| R-owned · max-end-balance | $2145.2K | $2145.2K | — | — | — | — | — | — | round-trip-conversion | 74.5 | 409382 |
| S · max-end-balance | $3024.9K | $3024.9K | — | — | — | — | — | — | ok | 15.9 | 63649 |
| S-owned · max-end-balance | $3260.7K | $3260.7K | — | — | — | — | — | — | round-trip-conversion | 55.3 | 289466 |
| T · max-end-balance | $1060.0K | $1060.0K | — | — | — | — | — | — | ok | 21.6 | 95756 |
| T-owned · max-end-balance | $1153.4K | $1153.4K | — | — | — | — | — | — | round-trip-conversion | 39.3 | 289965 |
| X-fireopt-2026-05-29 · max-end-balance | $5062.1K | $5062.1K | — | — | — | — | — | — | ok | 88.1 | 421830 |
| X-fireopt-optimized · max-end-balance | $12800.6K | $12800.6K | — | — | — | — | — | — | round-trip-conversion | 46.8 | 298054 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2849.6K | $2849.6K | — | — | — | — | — | — | round-trip-conversion | 82.4 | 308541 |
| Z58 · max-end-balance | $598.5K | $598.5K | — | — | — | — | — | — | round-trip-conversion | 9.2 | 116116 |
| Z65 · max-end-balance | $1135.2K | $1135.2K | — | — | — | — | — | — | ok | 36.3 | 95933 |
