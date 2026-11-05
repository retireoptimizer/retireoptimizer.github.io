# Scorecard — crudeplus, full set

Generated 2026-11-05 22:23 by `pnpm scorecard`. 86 runs, 0 errors, 0 missing. Wall time median 25.4s, p95 99.8s, total 3416s.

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
| G-C Contracts | ❌ | 86 | 42 |  |

<details><summary>Gate failures</summary>

**G-C Contracts**

- A-owned · max-end-balance: round-trip-conversion
- A-owned · min-retirement-age: round-trip-conversion
- B-owned · max-end-balance: round-trip-conversion
- B-owned · min-retirement-age: round-trip-conversion
- D-owned · min-retirement-age: round-trip-conversion
- F-owned · min-retirement-age: round-trip-conversion
- G-owned · max-end-balance: round-trip-conversion
- H-owned · min-retirement-age: round-trip-conversion
- I-owned · min-retirement-age: round-trip-conversion
- J-owned · max-end-balance: round-trip-conversion
- J-owned · max-sustainable-spending: round-trip-conversion
- J-owned · min-retirement-age: round-trip-conversion
- K-owned · max-end-balance: round-trip-conversion
- K-owned · min-retirement-age: round-trip-conversion
- L-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: round-trip-conversion
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: round-trip-conversion
- M-owned · max-sustainable-spending: round-trip-conversion
- M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending: round-trip-conversion
- M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending: round-trip-conversion
- M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance: round-trip-conversion
- M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending: round-trip-conversion
- M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending: round-trip-conversion
- N-owned · max-end-balance: round-trip-conversion
- N-owned · max-sustainable-spending: round-trip-conversion
- O-owned · max-sustainable-spending: round-trip-conversion
- R-owned · max-end-balance: round-trip-conversion
- R-owned · max-sustainable-spending: round-trip-conversion
- S-owned · max-end-balance: round-trip-conversion
- S-owned · max-sustainable-spending: round-trip-conversion
- T-owned · max-end-balance: round-trip-conversion
- X-fireopt-optimized · max-end-balance: round-trip-conversion
- X-retirement-optimizer-2026-07-31 · max-sustainable-spending: round-trip-conversion
- X-retirement-optimizer-2026-07-31 · min-retirement-age: round-trip-conversion
- … 2 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2285.9K | $2285.9K | — | — | — | — | — | — | ok | 11.6 | 52763 |
| A · min-retirement-age | age 62 | $640.1K | — | — | — | — | — | — | ok | 25.2 | 137307 |
| A-owned · max-end-balance | $2297.5K | $2297.5K | — | — | — | — | — | — | round-trip-conversion | 36.5 | 191582 |
| A-owned · min-retirement-age | age 62 | $646.6K | — | — | — | — | — | — | round-trip-conversion | 58.5 | 323369 |
| B · min-retirement-age | age 55 | $2433.3K | — | — | — | — | — | — | ok | 17.5 | 102197 |
| B-owned · max-end-balance | $5679.9K | $5679.9K | — | — | — | — | — | — | round-trip-conversion | 18.7 | 208354 |
| B-owned · min-retirement-age | age 53 | $1848.8K | — | — | — | — | — | — | round-trip-conversion | 73.5 | 534954 |
| C · max-end-balance | $5425.0K | $5425.0K | — | — | — | — | — | — | ok | 5.6 | 44929 |
| D-owned · min-retirement-age | age 41 | $2564.3K | — | — | — | — | — | — | round-trip-conversion | 34.8 | 227407 |
| F · max-sustainable-spending | $252.0K/yr | $61.1K | — | — | — | — | — | — | ok | 9.8 | 52266 |
| F · min-retirement-age | age 59 | $3791.8K | — | — | — | — | — | — | ok | 11.6 | 55096 |
| F-owned · min-retirement-age | age 56 | $1922.2K | — | — | — | — | — | — | round-trip-conversion | 117.4 | 509558 |
| G · max-end-balance | $6130.8K | $6130.8K | — | — | — | — | — | — | ok | 4.8 | 26855 |
| G · max-sustainable-spending | $233.3K/yr | $71.7K | — | — | — | — | — | — | ok | 24.6 | 143919 |
| G-owned · max-end-balance | $6140.8K | $6140.8K | — | — | — | — | — | — | round-trip-conversion | 12.3 | 112276 |
| H · max-end-balance | $2827.0K | $2827.0K | — | — | — | — | — | — | ok | 7.1 | 57661 |
| H · max-sustainable-spending | $191.1K/yr | $28.4K | — | — | — | — | — | — | ok | 24.9 | 115253 |
| H · min-retirement-age | age 60 | $230.9K | — | — | — | — | — | — | ok | 15.5 | 106947 |
| H-owned · min-retirement-age | age 60 | $237.1K | — | — | — | — | — | — | round-trip-conversion | 39.6 | 225820 |
| I · max-end-balance | $2394.0K | $2394.0K | — | — | — | — | — | — | ok | 11.0 | 47903 |
| I · min-retirement-age | age 61 | $160.4K | — | — | — | — | — | — | ok | 23.8 | 93757 |
| I-owned · min-retirement-age | age 61 | $168.8K | — | — | — | — | — | — | round-trip-conversion | 24.9 | 168843 |
| J · max-end-balance | $11404.1K | $11404.1K | — | — | — | — | — | — | ok | 18.4 | 111447 |
| J-owned · max-end-balance | $11615.8K | $11615.8K | — | — | — | — | — | — | round-trip-conversion | 57.2 | 333495 |
| J-owned · max-sustainable-spending | $253.5K/yr | $4.7K | — | — | — | — | — | — | round-trip-conversion | 74.1 | 329216 |
| J-owned · min-retirement-age | age 52 | $7951.3K | — | — | — | — | — | — | round-trip-conversion | 56.0 | 454609 |
| K · max-end-balance | $1314.5K | $1314.5K | — | — | — | — | — | — | ok | 9.2 | 35318 |
| K · min-retirement-age | age 58 | $917.1K | — | — | — | — | — | — | ok | 14.4 | 63248 |
| K-owned · max-end-balance | $1392.0K | $1392.0K | — | — | — | — | — | — | round-trip-conversion | 43.9 | 246847 |
| K-owned · min-retirement-age | age 58 | $1317.9K | — | — | — | — | — | — | round-trip-conversion | 33.1 | 344001 |
| L-owned · max-sustainable-spending | $128.4K/yr | $25.8K | — | — | — | — | — | — | round-trip-conversion | 13.2 | 139736 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6026.5K | $6026.5K | — | — | — | — | — | — | round-trip-conversion | 44.0 | 297654 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3077.4K | — | — | — | — | — | — | round-trip-conversion | 66.7 | 448650 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7907.6K | $7907.6K | — | — | — | — | — | — | round-trip-conversion | 59.4 | 265085 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $5006.6K | — | — | — | — | — | — | round-trip-conversion | 52.6 | 301887 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2047.6K | $2047.6K | — | — | — | — | — | — | round-trip-conversion | 23.6 | 202470 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.7K/yr | $1.4K | — | — | — | — | — | — | round-trip-conversion | 50.2 | 283998 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $1021.0K | — | — | — | — | — | — | round-trip-conversion | 57.7 | 331615 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.0K | $1991.0K | — | — | — | — | — | — | ok | 11.1 | 84394 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $501.5K | — | — | — | — | — | — | ok | 99.8 | 686152 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.2K | $1638.2K | — | — | — | — | — | — | ok | 3.2 | 33848 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $126.8K/yr | $533.3K | — | — | — | — | — | — | ok | 52.7 | 391467 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $912.8K | $912.8K | — | — | — | — | — | — | ok | 8.5 | 67171 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.5K/yr | $13.1K | — | — | — | — | — | — | ok | 12.1 | 87973 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $122.9K | — | — | — | — | — | — | ok | 11.5 | 107305 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $139.6K | — | — | — | — | — | — | round-trip-conversion | 85.2 | 399090 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | — | — | — | — | — | — | ok | 2.7 | 28291 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5152.4K | $5152.4K | — | — | — | — | — | — | ok | 19.6 | 98662 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2313.3K | — | — | — | — | — | — | ok | 29.2 | 110055 |
| M-owned · max-sustainable-spending | $122.1K/yr | $36.8K | — | — | — | — | — | — | round-trip-conversion | 17.3 | 179920 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.0K/yr | $6.8K | — | — | — | — | — | — | ok | 13.8 | 116359 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.1K | $955.1K | — | — | — | — | — | — | ok | 5.2 | 62217 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.2K/yr | $13.7K | — | — | — | — | — | — | round-trip-conversion | 15.9 | 146478 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.3K | $4347.3K | — | — | — | — | — | — | ok | 6.3 | 46442 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2646.3K | — | — | — | — | — | — | ok | 13.2 | 113866 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.4K/yr | $62.7K | — | — | — | — | — | — | ok | 38.7 | 157925 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $78.1K/yr | $11.5K | — | — | — | — | — | — | round-trip-conversion | 129.1 | 601267 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $590.8K | $590.8K | — | — | — | — | — | — | ok | 18.1 | 87628 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.1K | $1224.1K | — | — | — | — | — | — | round-trip-conversion | 35.6 | 223334 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $116.6K/yr | $7.9K | — | — | — | — | — | — | round-trip-conversion | 33.3 | 267544 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6296.7K | $6296.7K | — | — | — | — | — | — | ok | 23.0 | 69622 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3434.2K | — | — | — | — | — | — | ok | 61.8 | 216568 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6596.0K | $6596.0K | — | — | — | — | — | — | ok | 29.5 | 106589 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 47 | $3417.8K | — | — | — | — | — | — | ok | 57.9 | 245869 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $61.0K | $61.0K | — | — | — | — | — | — | ok | 4.5 | 16099 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.5K/yr | $535.9K | — | — | — | — | — | — | round-trip-conversion | 445.8 | 1512884 |
| N · max-end-balance | $1271.3K | $1271.3K | — | — | — | — | — | — | ok | 18.3 | 77279 |
| N-owned · max-end-balance | $1379.3K | $1379.3K | — | — | — | — | — | — | round-trip-conversion | 38.9 | 311047 |
| N-owned · max-sustainable-spending | $119.9K/yr | $37.0K | — | — | — | — | — | — | round-trip-conversion | 49.5 | 271944 |
| O · max-end-balance | $4394.6K | $4394.6K | — | — | — | — | — | — | ok | 12.0 | 59778 |
| O · min-retirement-age | age 58 | $295.2K | — | — | — | — | — | — | ok | 27.9 | 150140 |
| O-owned · max-sustainable-spending | $210.9K/yr | $10.5K | — | — | — | — | — | — | round-trip-conversion | 48.3 | 307013 |
| Q-owned · max-end-balance | $3186.6K | $3186.6K | — | — | — | — | — | — | ok | 2.7 | 42508 |
| R · max-sustainable-spending | $108.4K/yr | $17.8K | — | — | — | — | — | — | ok | 26.9 | 139447 |
| R-owned · max-end-balance | $2131.5K | $2131.5K | — | — | — | — | — | — | round-trip-conversion | 91.6 | 342388 |
| R-owned · max-sustainable-spending | $109.0K/yr | $40.6K | — | — | — | — | — | — | round-trip-conversion | 78.3 | 406568 |
| S · max-end-balance | $3024.7K | $3024.7K | — | — | — | — | — | — | ok | 5.4 | 27921 |
| S-owned · max-end-balance | $3255.6K | $3255.6K | — | — | — | — | — | — | round-trip-conversion | 55.4 | 228099 |
| S-owned · max-sustainable-spending | $122.6K/yr | $82.9K | — | — | — | — | — | — | round-trip-conversion | 63.1 | 362151 |
| T · max-end-balance | $1057.0K | $1057.0K | — | — | — | — | — | — | ok | 6.7 | 47104 |
| T-owned · max-end-balance | $1151.9K | $1151.9K | — | — | — | — | — | — | round-trip-conversion | 25.4 | 221637 |
| X-fireopt-optimized · max-end-balance | $12800.6K | $12800.6K | — | — | — | — | — | — | round-trip-conversion | 36.8 | 255255 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $179.3K/yr | $14.0K | — | — | — | — | — | — | round-trip-conversion | 132.8 | 433056 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $406.4K | — | — | — | — | — | — | round-trip-conversion | 77.8 | 290130 |
| Z65 · max-end-balance | $1134.1K | $1134.1K | — | — | — | — | — | — | round-trip-conversion | 4.5 | 61964 |
| Z65 · max-sustainable-spending | $150.1K/yr | $12.2K | — | — | — | — | — | — | round-trip-conversion | 45.7 | 280595 |
