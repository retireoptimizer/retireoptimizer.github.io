# Scorecard — v2, full set

Generated 2026-11-17 18:21 by `pnpm scorecard`. 89 runs, 0 errors, 0 missing. Wall time median 18.8s, p95 72.5s, total 2259s.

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
| G-C Contracts | ❌ | 89 | 21 |  |

<details><summary>Gate failures</summary>

**G-C Contracts**

- F-owned · max-end-balance: round-trip-conversion
- G-owned · max-end-balance: round-trip-conversion
- H-owned · max-end-balance: round-trip-conversion
- I-owned · max-end-balance: round-trip-conversion
- K-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: round-trip-conversion
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance: round-trip-conversion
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
| A · max-end-balance | $2291.1K | $2291.1K | — | — | — | — | — | — | ok | 30.4 | 100040 |
| A-owned · max-end-balance | $2301.7K | $2301.7K | — | — | — | — | — | — | ok | 46.7 | 236648 |
| B · max-end-balance | $5518.2K | $5518.2K | — | — | — | — | — | — | ok | 8.2 | 15839 |
| B-owned · max-end-balance | $5687.2K | $5687.2K | — | — | — | — | — | — | ok | 50.9 | 261635 |
| C · max-end-balance | $5430.6K | $5430.6K | — | — | — | — | — | — | ok | 18.2 | 62946 |
| C-owned · max-end-balance | $5477.6K | $5477.6K | — | — | — | — | — | — | ok | 46.6 | 200291 |
| D · max-end-balance | $5690.1K | $5690.1K | — | — | — | — | — | — | ok | 19.9 | 83547 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | — | — | — | — | — | — | ok | 54.4 | 258478 |
| E · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.5 | 4523 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | — | — | — | — | — | — | ok | 0.6 | 5063 |
| F · max-end-balance | $6897.9K | $6897.9K | — | — | — | — | — | — | ok | 7.0 | 23426 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | — | — | — | — | — | — | round-trip-conversion | 32.5 | 196933 |
| G · max-end-balance | $6134.4K | $6134.4K | — | — | — | — | — | — | ok | 14.0 | 50837 |
| G-owned · max-end-balance | $6142.2K | $6142.2K | — | — | — | — | — | — | round-trip-conversion | 33.5 | 150447 |
| H · max-end-balance | $2830.9K | $2830.9K | — | — | — | — | — | — | ok | 30.9 | 111791 |
| H-owned · max-end-balance | $2848.6K | $2848.6K | — | — | — | — | — | — | round-trip-conversion | 71.6 | 252794 |
| I · max-end-balance | $2394.6K | $2394.6K | — | — | — | — | — | — | ok | 29.0 | 80977 |
| I-owned · max-end-balance | $2403.7K | $2403.7K | — | — | — | — | — | — | round-trip-conversion | 52.9 | 215236 |
| J · max-end-balance | $11407.5K | $11407.5K | — | — | — | — | — | — | ok | 38.2 | 129109 |
| J-owned · max-end-balance | $11631.9K | $11631.9K | — | — | — | — | — | — | ok | 75.6 | 345572 |
| K · max-end-balance | $1315.4K | $1315.4K | — | — | — | — | — | — | ok | 20.9 | 63184 |
| K-owned · max-end-balance | $1728.9K | $1728.9K | — | — | — | — | — | — | round-trip-conversion | 72.5 | 296355 |
| L · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.0 | 7856 |
| L-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.6 | 20742 |
| M · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.9 | 8509 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.3 | 16063 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6035.4K | $6035.4K | — | — | — | — | — | — | round-trip-conversion | 67.1 | 253400 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7908.2K | $7908.2K | — | — | — | — | — | — | ok | 39.0 | 155191 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1151.2K | $1151.2K | — | — | — | — | — | — | round-trip-conversion | 17.4 | 229072 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.3K | $2050.3K | — | — | — | — | — | — | round-trip-conversion | 22.4 | 197681 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.4K | $1991.4K | — | — | — | — | — | — | ok | 28.1 | 112878 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | — | — | — | — | — | — | ok | 6.8 | 86316 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | — | — | — | — | — | — | round-trip-conversion | 10.2 | 124490 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | — | — | — | — | — | — | ok | 10.0 | 50485 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.8K | $2443.8K | — | — | — | — | — | — | ok | 11.3 | 49034 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.6 | 14172 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $913.0K | $913.0K | — | — | — | — | — | — | ok | 14.8 | 134986 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $605.0K | $605.0K | — | — | — | — | — | — | round-trip-conversion | 48.6 | 208862 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $519.2K | $519.2K | — | — | — | — | — | — | ok | 36.2 | 201800 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.4 | 18283 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | — | — | — | — | — | — | ok | 8.8 | 53669 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 9.0 | 60078 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5194.7K | $5194.7K | — | — | — | — | — | — | ok | 33.7 | 151165 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1266.5K | $1266.5K | — | — | — | — | — | — | ok | 31.9 | 187182 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 2.7 | 31651 |
| M-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.9 | 21268 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | — | — | — | — | — | — | ok | 5.2 | 57922 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | — | — | — | — | — | — | round-trip-conversion | 18.8 | 134361 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | — | — | — | — | — | — | round-trip-conversion | 4.7 | 93954 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $208.0K | $208.0K | — | — | — | — | — | — | ok | 4.0 | 35165 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 3.6 | 31288 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 6.5 | 44268 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.8K | $955.8K | — | — | — | — | — | — | round-trip-conversion | 35.3 | 87834 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.5 | 21025 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.8K | $4347.8K | — | — | — | — | — | — | ok | 11.1 | 88874 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | — | — | — | — | — | — | ok | 11.4 | 49102 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | — | — | — | — | — | — | round-trip-conversion | 13.1 | 85604 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 4.8 | 26638 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 12.7 | 80893 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $591.1K | $591.1K | — | — | — | — | — | — | ok | 23.7 | 139386 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | — | — | — | — | — | — | ok | 12.5 | 109574 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | — | — | — | — | — | — | ok | 19.6 | 55405 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.6K | $1224.6K | — | — | — | — | — | — | ok | 58.4 | 289306 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 5.0 | 38234 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6298.1K | $6298.1K | — | — | — | — | — | — | ok | 26.9 | 93625 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 5.9 | 43283 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 9.3 | 64317 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6619.8K | $6619.8K | — | — | — | — | — | — | ok | 37.5 | 118453 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $73.1K | $73.1K | — | — | — | — | — | — | ok | 15.6 | 44388 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6807.2K | $6807.2K | — | — | — | — | — | — | round-trip-conversion | 29.9 | 142631 |
| N · max-end-balance | $1271.8K | $1271.8K | — | — | — | — | — | — | ok | 34.2 | 122137 |
| N-owned · max-end-balance | $1382.2K | $1382.2K | — | — | — | — | — | — | ok | 63.4 | 391707 |
| O · max-end-balance | $4398.8K | $4398.8K | — | — | — | — | — | — | ok | 18.6 | 72372 |
| O-owned · max-end-balance | $4416.3K | $4416.3K | — | — | — | — | — | — | ok | 45.1 | 217882 |
| P · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.4 | 13120 |
| P-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 3.7 | 29303 |
| Q · max-end-balance | $3114.8K | $3114.8K | — | — | — | — | — | — | ok | 6.7 | 11230 |
| Q-owned · max-end-balance | $3198.6K | $3198.6K | — | — | — | — | — | — | ok | 32.9 | 69741 |
| R · max-end-balance | $1965.5K | $1965.5K | — | — | — | — | — | — | ok | 31.8 | 148203 |
| R-owned · max-end-balance | $2145.2K | $2145.2K | — | — | — | — | — | — | round-trip-conversion | 80.2 | 409382 |
| S · max-end-balance | $3024.9K | $3024.9K | — | — | — | — | — | — | ok | 17.3 | 63649 |
| S-owned · max-end-balance | $3260.7K | $3260.7K | — | — | — | — | — | — | round-trip-conversion | 57.9 | 289466 |
| T · max-end-balance | $1060.0K | $1060.0K | — | — | — | — | — | — | ok | 20.1 | 95756 |
| T-owned · max-end-balance | $1153.4K | $1153.4K | — | — | — | — | — | — | round-trip-conversion | 41.9 | 289965 |
| X-fireopt-2026-05-29 · max-end-balance | $5062.1K | $5062.1K | — | — | — | — | — | — | ok | 90.8 | 421830 |
| X-fireopt-optimized · max-end-balance | $12800.6K | $12800.6K | — | — | — | — | — | — | round-trip-conversion | 46.0 | 298054 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2849.6K | $2849.6K | — | — | — | — | — | — | round-trip-conversion | 80.9 | 308541 |
| Z58 · max-end-balance | $598.5K | $598.5K | — | — | — | — | — | — | round-trip-conversion | 7.7 | 116116 |
| Z65 · max-end-balance | $1135.2K | $1135.2K | — | — | — | — | — | — | ok | 35.8 | 95933 |
