# Scorecard — v1, full set

Generated 2026-11-25 02:38 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 24.2s, p95 256.3s, total 24771s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 244 | 187 |  |
| G5 Floor | ❌ | 156 | 18 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | ❌ | 244 | 187 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ❌ | 244 | 75 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- A · max-end-balance: gap $1.8K (0.077%) > $0.2K
- A · max-sustainable-spending: gap $3.7K (17.153%) > $0.1K
- A · min-retirement-age: gap $5.9K (13.640%) > $0.1K
- A-owned · max-end-balance: gap $6.4K (0.277%) > $0.2K
- A-owned · max-sustainable-spending: gap $3.0K (15.244%) > $0.1K
- A-owned · min-retirement-age: gap $7.9K (18.617%) > $0.1K
- B · max-sustainable-spending: gap $1.0K (8.422%) > $0.1K
- B · min-retirement-age: gap $94.6K (5.726%) > $0.2K
- B-owned · max-end-balance: gap $36.0K (0.638%) > $0.6K
- B-owned · max-sustainable-spending: gap $0.9K (4.409%) > $0.1K
- B-owned · min-retirement-age: gap $43.0K (2.378%) > $0.2K
- C · max-sustainable-spending: gap $8.2K (57.475%) > $0.1K
- C · min-retirement-age: gap $69.2K (11.465%) > $0.1K
- C-owned · max-end-balance: gap $2.9K (0.052%) > $0.5K
- C-owned · max-sustainable-spending: gap $8.0K (52.407%) > $0.1K
- C-owned · min-retirement-age: gap $77.2K (11.816%) > $0.1K
- D · max-sustainable-spending: gap $20.9K (262.691%) > $0.1K
- D · min-retirement-age: gap $40.5K (2.044%) > $0.2K
- D-owned · max-end-balance: gap $30.1K (0.497%) > $0.6K
- D-owned · max-sustainable-spending: gap $14.7K (101.584%) > $0.1K
- D-owned · min-retirement-age: gap $75.4K (3.029%) > $0.2K
- F · max-end-balance: gap $15.1K (0.219%) > $0.7K
- F · max-sustainable-spending: gap $7.0K (44.488%) > $0.1K
- F-owned · max-end-balance: gap $41.1K (0.590%) > $0.7K
- F-owned · max-sustainable-spending: gap $1.2K (4.235%) > $0.1K
- F-owned · min-retirement-age: gap $0.9K (0.180%) > $0.1K
- G · max-end-balance: gap $13.6K (0.222%) > $0.6K
- G · max-sustainable-spending: gap $12.6K (121.517%) > $0.1K
- G · min-retirement-age: gap $132.4K (28.767%) > $0.1K
- G-owned · max-end-balance: gap $2.1K (0.034%) > $0.6K
- G-owned · max-sustainable-spending: gap $3.2K (13.608%) > $0.1K
- G-owned · min-retirement-age: gap $137.4K (25.956%) > $0.1K
- H · max-end-balance: gap $1.0K (0.036%) > $0.3K
- H · max-sustainable-spending: gap $11.1K (1035.596%) > $0.1K
- H · min-retirement-age: gap $3.6K (1.562%) > $0.1K
- H-owned · max-end-balance: gap $1.0K (0.036%) > $0.3K
- H-owned · max-sustainable-spending: gap $4.5K (40.409%) > $0.1K
- H-owned · min-retirement-age: gap $2.7K (1.109%) > $0.1K
- I · max-end-balance: gap $0.9K (0.036%) > $0.2K
- I · max-sustainable-spending: gap $2.5K (40.257%) > $0.1K
- … 147 more

**G5 Floor**

- B · min-retirement-age: floor beats result by $96.3K
- D · min-retirement-age: floor beats result by $210.0K
- F · max-end-balance: floor beats result by $1.6K
- G · max-end-balance: floor beats result by $3.0K
- M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending: floor beats result by $0.5K
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: floor beats result by $161.7K
- M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: floor beats result by $0.4K
- M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: floor beats result by $5.7K
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: floor beats result by $11.3K
- M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending: floor beats result by $13.0K
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending: floor beats result by $0.1K
- M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age: floor beats result by $3.4K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance: floor beats result by $25.5K
- M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age: floor beats result by $44.3K
- M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age: floor beats result by $50.4K
- M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age: floor beats result by $0.0K
- M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age: floor beats result by $100.1K
- M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending: floor beats result by $84.8K

**G7 Stability**

- A · max-end-balance: spend×0.995 dist 0.126; spend×1.005 dist 0.066; ret−0.25pt dist 0.098; ret+0.25pt dist 0.058
- A · max-sustainable-spending: ret−0.25pt dist 0.090; ret+0.25pt dist 0.059
- A · min-retirement-age: spend×0.995 dist 0.144; spend×1.005 dist 0.145; ret−0.25pt dist 0.186; ret+0.25pt dist 0.108
- A-owned · max-end-balance: spend×0.995 dist 0.351; spend×1.005 dist 0.077; ret−0.25pt dist 0.228; ret+0.25pt dist 0.454
- A-owned · max-sustainable-spending: ret−0.25pt dist 0.658; ret+0.25pt dist 0.810
- A-owned · min-retirement-age: spend×0.995 dist 0.567; spend×1.005 dist 0.454; ret−0.25pt dist 0.698; ret+0.25pt dist 0.396
- B · max-sustainable-spending: ret−0.25pt dist 0.258; ret+0.25pt dist 0.219
- B-owned · max-end-balance: spend×0.995 dist 0.520; spend×1.005 dist 0.556; ret−0.25pt dist 0.278; ret+0.25pt dist 0.160; spend×0.995/spend×1.005 asymmetric $37.4K / -$6.5K
- B-owned · max-sustainable-spending: ret−0.25pt dist 0.674; ret+0.25pt dist 0.742
- B-owned · min-retirement-age: spend×0.995 dist 0.550; spend×1.005 dist 0.439; ret−0.25pt dist 0.547; ret+0.25pt dist 0.466
- C · max-end-balance: spend×1.005 dist 0.107; ret−0.25pt dist 0.084
- C · max-sustainable-spending: spend×0.995 dist 0.322; spend×1.005 dist 0.315; ret−0.25pt dist 0.341; ret+0.25pt dist 0.375
- C · min-retirement-age: spend×0.995 dist 0.234; spend×1.005 dist 0.237; ret−0.25pt dist 0.283; ret+0.25pt dist 0.394
- C-owned · max-end-balance: spend×0.995 dist 0.750; spend×1.005 dist 0.725; ret−0.25pt dist 0.466; ret+0.25pt dist 0.677; spend×0.995/spend×1.005 asymmetric $68.7K / -$14.7K
- C-owned · max-sustainable-spending: ret−0.25pt dist 0.946; ret+0.25pt dist 0.793
- C-owned · min-retirement-age: spend×0.995 dist 0.675; spend×1.005 dist 0.479; ret−0.25pt dist 0.762; ret+0.25pt dist 0.760
- D · max-end-balance: ret−0.25pt dist 0.135; ret+0.25pt dist 0.083
- D · max-sustainable-spending: ret−0.25pt dist 0.126; ret+0.25pt dist 0.159
- D · min-retirement-age: ret−0.25pt dist 0.094; ret+0.25pt dist 0.068
- D-owned · max-end-balance: spend×0.995 dist 0.407; spend×1.005 dist 0.084; ret−0.25pt dist 0.285; ret+0.25pt dist 0.360; spend×0.995/spend×1.005 asymmetric $73.7K / -$31.3K
- D-owned · max-sustainable-spending: ret−0.25pt dist 0.299; ret+0.25pt dist 0.223
- D-owned · min-retirement-age: spend×0.995 dist 0.223; spend×1.005 dist 0.194; ret−0.25pt dist 0.164; ret+0.25pt dist 0.296
- F · max-end-balance: spend×0.995 dist 0.670; spend×0.995/spend×1.005 asymmetric $49.7K / -$26.2K
- F · max-sustainable-spending: spend×0.995 dist 0.060; ret−0.25pt dist 0.184; ret+0.25pt dist 0.606
- F · min-retirement-age: spend×0.995 dist 0.078; spend×1.005 dist 0.079; ret−0.25pt dist 0.125; ret+0.25pt dist 0.193
- F-owned · max-end-balance: spend×0.995 dist 0.729; spend×1.005 dist 1.001; ret−0.25pt dist 0.961; ret+0.25pt dist 0.689; spend×0.995/spend×1.005 asymmetric $54.0K / -$43.5K
- F-owned · max-sustainable-spending: spend×0.995 dist 1.492; spend×1.005 dist 0.309; ret−0.25pt dist 1.920; ret+0.25pt dist 1.568
- F-owned · min-retirement-age: spend×0.995 dist 0.686; spend×1.005 dist 0.680; ret−0.25pt dist 0.523; ret+0.25pt dist 0.781
- G · max-end-balance: spend×1.005 dist 0.535; ret−0.25pt dist 0.114; ret+0.25pt dist 0.133; spend×0.995/spend×1.005 asymmetric $43.0K / -$35.3K
- G · max-sustainable-spending: ret−0.25pt dist 0.106; ret+0.25pt dist 0.161
- G · min-retirement-age: spend×0.995 dist 0.075; spend×1.005 dist 0.500; ret−0.25pt dist 0.281; ret+0.25pt dist 0.196
- G-owned · max-end-balance: spend×0.995 dist 0.567; spend×1.005 dist 0.561; ret−0.25pt dist 0.236; ret+0.25pt dist 0.116; spend×0.995/spend×1.005 asymmetric $33.0K / -$48.9K
- G-owned · max-sustainable-spending: spend×0.995 dist 0.193; spend×1.005 dist 0.193; ret−0.25pt dist 1.034; ret+0.25pt dist 1.132
- G-owned · min-retirement-age: spend×0.995 dist 0.462; spend×1.005 dist 0.577; ret−0.25pt dist 0.649; ret+0.25pt dist 0.741
- H · max-end-balance: spend×0.995 dist 0.073; spend×1.005 dist 0.098; ret−0.25pt dist 0.100; ret+0.25pt dist 0.107
- H · max-sustainable-spending: spend×1.005 dist 0.064; ret−0.25pt dist 0.087; ret+0.25pt dist 0.090
- H · min-retirement-age: spend×0.995 dist 0.069; spend×1.005 dist 0.051; ret−0.25pt dist 0.191; ret+0.25pt dist 0.083
- H-owned · max-end-balance: spend×0.995 dist 0.073; spend×1.005 dist 0.098; ret−0.25pt dist 0.100; ret+0.25pt dist 0.107
- H-owned · max-sustainable-spending: spend×1.005 dist 0.272; ret−0.25pt dist 0.508; ret+0.25pt dist 0.718
- H-owned · min-retirement-age: spend×0.995 dist 0.341; spend×1.005 dist 0.474; ret−0.25pt dist 0.352; ret+0.25pt dist 0.381
- … 147 more

**G-C Contracts**

- A-owned · max-sustainable-spending: round-trip-conversion
- A-owned · min-retirement-age: round-trip-conversion
- B · min-retirement-age: pre-59-pre-tax
- B-owned · max-sustainable-spending: round-trip-conversion
- B-owned · min-retirement-age: round-trip-conversion, pre-59-pre-tax
- C-owned · max-sustainable-spending: round-trip-conversion
- C-owned · min-retirement-age: round-trip-conversion
- D-owned · max-sustainable-spending: round-trip-conversion
- D-owned · min-retirement-age: round-trip-conversion
- F · min-retirement-age: pre-59-pre-tax
- F-owned · max-sustainable-spending: round-trip-conversion
- F-owned · min-retirement-age: round-trip-conversion, pre-59-pre-tax
- G-owned · max-sustainable-spending: round-trip-conversion
- G-owned · min-retirement-age: round-trip-conversion
- H-owned · max-sustainable-spending: round-trip-conversion
- H-owned · min-retirement-age: round-trip-conversion
- I-owned · max-sustainable-spending: round-trip-conversion
- I-owned · min-retirement-age: round-trip-conversion
- J-owned · max-sustainable-spending: round-trip-conversion
- J-owned · min-retirement-age: round-trip-conversion
- K-owned · max-sustainable-spending: round-trip-conversion
- K-owned · min-retirement-age: round-trip-conversion
- L-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: round-trip-conversion
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age: pre-59-pre-tax
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age: round-trip-conversion
- M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age: pre-59-pre-tax
- M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: round-trip-conversion
- M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending: round-trip-conversion
- … 35 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2288.4K | $2288.4K | $1.8K | 0.077% | -$35.1K | — | 24 → 17 | 0.126 | ok | 7.8 | 17238 |
| A · max-sustainable-spending | $177.9K/yr | $21.6K | $3.7K | 17.153% | — | $178.4K: infeasible | 24 → 23 | 0.090 | ok | 12.9 | 30507 |
| A · min-retirement-age | age 61 | $43.2K | $5.9K | 13.640% | — | age 60: infeasible | 33 → 20 | 0.186 | ok | 19.7 | 46218 |
| A-owned · max-end-balance | $2293.6K | $2293.6K | $6.4K | 0.277% | -$40.3K | — | 20 → 14 | 0.454 | ok | 87.4 | 226997 |
| A-owned · max-sustainable-spending | $177.9K/yr | $19.8K | $3.0K | 15.244% | — | $178.4K: infeasible | 24 → 22 | 0.810 | round-trip-conversion | 70.2 | 218244 |
| A-owned · min-retirement-age | age 61 | $42.3K | $7.9K | 18.617% | — | age 60: infeasible | 20 → 31 | 0.698 | round-trip-conversion | 104.7 | 302714 |
| B · max-end-balance | $5518.2K | $5518.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 4.5 | 13667 |
| B · max-sustainable-spending | $171.1K/yr | $12.0K | $1.0K | 8.422% | — | $171.6K: infeasible | 20 → 20 | 0.258 | ok | 15.8 | 34173 |
| B · min-retirement-age | age 53 | $1652.9K | $94.6K | 5.726% | $96.3K | — | 17 → 17 | 0.000 | pre-59-pre-tax | 20.3 | 68731 |
| B-owned · max-end-balance | $5643.4K | $5643.4K | $36.0K | 0.638% | -$125.2K | — | 21 → 21 | 0.556 | ok | 58.4 | 205510 |
| B-owned · max-sustainable-spending | $171.1K/yr | $20.2K | $0.9K | 4.409% | — | $171.6K: infeasible | 22 → 22 | 0.742 | round-trip-conversion | 86.1 | 230590 |
| B-owned · min-retirement-age | age 53 | $1807.1K | $43.0K | 2.378% | -$57.9K | — | 42 → 28 | 0.550 | round-trip-conversion, pre-59-pre-tax | 329.0 | 866731 |
| C · max-end-balance | $5430.3K | $5430.3K | $0.1K | 0.002% | -$24.0K | — | 20 → 20 | 0.107 | ok | 12.5 | 36376 |
| C · max-sustainable-spending | $227.7K/yr | $14.3K | $8.2K | 57.475% | — | $228.3K: infeasible | 20 → 22 | 0.375 | ok | 16.3 | 42244 |
| C · min-retirement-age | age 57 | $603.4K | $69.2K | 11.465% | -$39.4K | age 56: infeasible | 25 → 26 | 0.394 | ok | 36.0 | 85472 |
| C-owned · max-end-balance | $5430.6K | $5430.6K | $2.9K | 0.052% | -$19.7K | — | 18 → 13 | 0.750 | ok | 83.2 | 232827 |
| C-owned · max-sustainable-spending | $228.3K/yr | $15.3K | $8.0K | 52.407% | — | $228.9K: infeasible | 23 → 23 | 0.946 | round-trip-conversion | 79.6 | 219877 |
| C-owned · min-retirement-age | age 57 | $653.3K | $77.2K | 11.816% | -$36.4K | age 56: infeasible | 37 → 37 | 0.762 | round-trip-conversion | 227.4 | 608138 |
| D · max-end-balance | $5689.9K | $5689.9K | $0.2K | 0.003% | -$4.1K | — | 2 → 25 | 0.135 | ok | 12.7 | 35320 |
| D · max-sustainable-spending | $94.5K/yr | $7.9K | $20.9K | 262.691% | — | $95.0K: infeasible | 45 → 37 | 0.159 | ok | 25.2 | 51658 |
| D · min-retirement-age | age 41 | $1979.1K | $40.5K | 2.044% | $210.0K | — | 8 → 11 | 0.094 | ok | 21.8 | 62590 |
| D-owned · max-end-balance | $6064.1K | $6064.1K | $30.1K | 0.497% | -$378.3K | — | 37 → 39 | 0.407 | ok | 82.9 | 233776 |
| D-owned · max-sustainable-spending | $94.5K/yr | $14.4K | $14.7K | 101.584% | — | $95.0K: infeasible | 40 → 33 | 0.299 | round-trip-conversion | 123.3 | 317943 |
| D-owned · min-retirement-age | age 41 | $2488.9K | $75.4K | 3.029% | -$299.8K | — | 25 → 0 | 0.296 | round-trip-conversion | 74.4 | 245521 |
| E · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 2.0 | 12065 |
| E · max-sustainable-spending | $241.3K/yr | $21.0K | $0.0K | 0.000% | $0.0K | $241.9K: infeasible | 0 → 0 | 0.000 | ok | 4.3 | 27735 |
| E · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 7.6 | 43901 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 5.1 | 25752 |
| E-owned · max-sustainable-spending | $241.3K/yr | $21.0K | $0.0K | 0.000% | $0.0K | $241.9K: infeasible | 0 → 0 | 0.000 | ok | 4.8 | 27735 |
| E-owned · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 6.4 | 43901 |
| F · max-end-balance | $6881.7K | $6881.7K | $15.1K | 0.219% | $1.6K | — | 2 → 3 | 0.670 | ok | 8.1 | 31234 |
| F · max-sustainable-spending | $252.7K/yr | $15.8K | $7.0K | 44.488% | — | $253.3K: infeasible | 29 → 29 | 0.606 | ok | 13.4 | 31819 |
| F · min-retirement-age | age 54 | $504.6K | $0.0K | 0.000% | -$10.4K | age 53: infeasible | 30 → 30 | 0.193 | pre-59-pre-tax | 27.7 | 75065 |
| F-owned · max-end-balance | $6963.5K | $6963.5K | $41.1K | 0.590% | -$223.2K | — | 28 → 18 | 1.001 | ok | 51.0 | 191862 |
| F-owned · max-sustainable-spending | $252.7K/yr | $28.5K | $1.2K | 4.235% | — | $253.3K: infeasible | 28 → 28 | 1.920 | round-trip-conversion | 111.6 | 305556 |
| F-owned · min-retirement-age | age 54 | $503.7K | $0.9K | 0.180% | -$15.8K | age 53: infeasible | 32 → 31 | 0.781 | round-trip-conversion, pre-59-pre-tax | 308.4 | 717006 |
| G · max-end-balance | $6122.1K | $6122.1K | $13.6K | 0.222% | $3.0K | — | 7 → 1 | 0.535 | ok | 13.0 | 44033 |
| G · max-sustainable-spending | $234.8K/yr | $10.3K | $12.6K | 121.517% | — | $235.4K: infeasible | 22 → 22 | 0.161 | ok | 16.3 | 44178 |
| G · min-retirement-age | age 56 | $460.4K | $132.4K | 28.767% | -$108.0K | age 55: infeasible | 14 → 33 | 0.500 | ok | 29.3 | 88683 |
| G-owned · max-end-balance | $6137.5K | $6137.5K | $2.1K | 0.034% | -$21.2K | — | 12 → 14 | 0.567 | ok | 52.3 | 184547 |
| G-owned · max-sustainable-spending | $235.4K/yr | $23.7K | $3.2K | 13.608% | — | $236.0K: infeasible | 18 → 25 | 1.132 | round-trip-conversion | 105.2 | 286910 |
| G-owned · min-retirement-age | age 56 | $529.5K | $137.4K | 25.956% | -$82.5K | age 55: infeasible | 26 → 8 | 0.741 | round-trip-conversion | 188.5 | 519833 |
| H · max-end-balance | $2825.6K | $2825.6K | $1.0K | 0.036% | -$52.1K | — | 24 → 19 | 0.107 | ok | 3.9 | 14816 |
| H · max-sustainable-spending | $191.8K/yr | $1.1K | $11.1K | 1035.596% | — | $192.3K: infeasible | 22 → 23 | 0.090 | ok | 14.4 | 35181 |
| H · min-retirement-age | age 60 | $231.1K | $3.6K | 1.562% | -$60.8K | age 59: infeasible | 25 → 13 | 0.191 | ok | 14.9 | 42420 |
| H-owned · max-end-balance | $2825.6K | $2825.6K | $1.0K | 0.036% | -$52.1K | — | 24 → 19 | 0.107 | ok | 50.0 | 169714 |
| H-owned · max-sustainable-spending | $191.8K/yr | $11.1K | $4.5K | 40.409% | — | $192.3K: infeasible | 15 → 24 | 0.718 | round-trip-conversion | 65.8 | 247884 |
| H-owned · min-retirement-age | age 60 | $243.1K | $2.7K | 1.109% | -$72.8K | age 59: infeasible | 16 → 8 | 0.474 | round-trip-conversion | 97.5 | 315785 |
| I · max-end-balance | $2393.2K | $2393.2K | $0.9K | 0.036% | -$25.8K | — | 22 → 18 | 0.136 | ok | 6.8 | 17130 |
| I · max-sustainable-spending | $179.7K/yr | $6.1K | $2.5K | 40.257% | — | $180.2K: infeasible | 22 → 22 | 0.125 | ok | 14.5 | 31748 |
| I · min-retirement-age | age 61 | $157.5K | $2.6K | 1.668% | -$60.0K | age 60: infeasible | 33 → 33 | 0.113 | ok | 17.7 | 45312 |
| I-owned · max-end-balance | $2393.2K | $2393.2K | $0.9K | 0.036% | -$25.8K | — | 22 → 18 | 0.125 | ok | 91.7 | 208630 |
| I-owned · max-sustainable-spending | $179.7K/yr | $6.5K | $2.5K | 38.860% | — | $180.2K: infeasible | 20 → 21 | 0.319 | round-trip-conversion | 89.8 | 219765 |
| I-owned · min-retirement-age | age 61 | $159.3K | $7.1K | 4.453% | -$61.9K | age 60: infeasible | 32 → 0 | 0.334 | round-trip-conversion | 42.5 | 312930 |
| J · max-end-balance | $11404.1K | $11404.1K | $4.0K | 0.035% | -$51.4K | — | 30 → 23 | 0.024 | ok | 10.6 | 24626 |
| J · max-sustainable-spending | $253.7K/yr | $48.6K | $4.7K | 9.750% | — | $254.4K: infeasible | 31 → 23 | 0.109 | ok | 18.8 | 39084 |
| J · min-retirement-age | age 52 | $7231.7K | $6.1K | 0.084% | -$11.3K | — | 28 → 21 | 0.122 | ok | 26.5 | 61010 |
| J-owned · max-end-balance | $11596.7K | $11596.7K | $25.6K | 0.220% | -$244.1K | — | 37 → 30 | 0.429 | ok | 148.3 | 333408 |
| J-owned · max-sustainable-spending | $254.8K/yr | $54.2K | $6.6K | 12.155% | — | $255.4K: infeasible | 22 → 33 | 1.124 | round-trip-conversion | 113.8 | 307840 |
| J-owned · min-retirement-age | age 52 | $7952.1K | $29.4K | 0.370% | -$731.7K | — | 24 → 26 | 0.251 | round-trip-conversion | 199.7 | 473178 |
| K · max-end-balance | $1314.8K | $1314.8K | $0.6K | 0.047% | -$21.0K | — | 13 → 3 | 0.066 | ok | 5.8 | 14906 |
| K · max-sustainable-spending | $168.3K/yr | $13.5K | $1.7K | 12.812% | -$12.7K | $168.8K: infeasible | 9 → 9 | 0.118 | ok | 10.6 | 27673 |
| K · min-retirement-age | age 58 | $916.6K | $1.0K | 0.107% | -$21.0K | — | 12 → 1 | 0.050 | ok | 20.0 | 54012 |
| K-owned · max-end-balance | $1390.7K | $1390.7K | $5.2K | 0.372% | -$96.9K | — | 14 → 7 | 0.593 | ok | 65.3 | 182865 |
| K-owned · max-sustainable-spending | $169.5K/yr | $14.0K | $12.2K | 87.338% | — | $170.0K: infeasible | 15 → 18 | 0.922 | round-trip-conversion | 57.0 | 186389 |
| K-owned · min-retirement-age | age 58 | $1315.3K | $4.7K | 0.359% | -$419.7K | — | 23 → 32 | 0.226 | round-trip-conversion | 99.7 | 336096 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 2.9 | 9653 |
| L · max-sustainable-spending | $127.9K/yr | $0.2K | $0.2K | 106.310% | — | $128.4K: infeasible | 7 → 7 | 0.046 | ok | 7.4 | 22957 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 17 → 17 | 0.000 | ok | 1.6 | 5474 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 20.9 | 83214 |
| L-owned · max-sustainable-spending | $129.0K/yr | $1.0K | $0.1K | 10.102% | — | $129.5K: infeasible | 23 → 23 | 0.475 | round-trip-conversion | 44.5 | 197417 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | 0.000 | ok | 9.6 | 35228 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 3.0 | 10457 |
| M · max-sustainable-spending | $121.5K/yr | $0.5K | $0.2K | 45.138% | — | $122.0K: infeasible | 11 → 11 | 0.132 | ok | 7.6 | 25095 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 15.7 | 41321 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.5K/yr | $0.7K | $0.5K | 70.162% | $0.5K | $66.0K: infeasible | 20 → 25 | 0.204 | ok | 8.2 | 42397 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 19 → 19 | 0.000 | ok | 1.8 | 10262 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6018.9K | $6018.9K | $7.9K | 0.131% | -$61.5K | — | 15 → 0 | 0.105 | ok | 159.6 | 354961 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $163.9K/yr | $501.8K | $45.2K | 9.017% | -$41.7K | $164.4K: **feasible** | 23 → 25 | 0.576 | round-trip-conversion | 157.8 | 403936 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $2960.0K | $135.4K | 4.574% | -$154.6K | — | 26 → 44 | 0.175 | round-trip-conversion | 2925.8 | 425448 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7902.5K | $7902.5K | $5.2K | 0.065% | -$40.0K | — | 17 → 15 | 0.320 | ok | 24.9 | 160903 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.4K/yr | $531.8K | $4.9K | 0.914% | -$93.4K | $163.9K: infeasible | 7 → 21 | 0.338 | round-trip-conversion | 62.0 | 248701 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $4924.2K | $81.9K | 1.663% | -$210.2K | — | 28 → 20 | 0.275 | round-trip-conversion | 965.3 | 190910 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1144.7K | $1144.7K | $6.5K | 0.567% | -$13.0K | — | 17 → 10 | 0.136 | ok | 29.9 | 293464 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $117.2K/yr | $8.8K | $5.0K | 56.778% | -$6.2K | $117.7K: infeasible | 28 → 12 | 0.241 | round-trip-conversion | 52.1 | 280469 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $513.6K | $23.2K | 4.522% | -$6.7K | — | 22 → 0 | 0.196 | round-trip-conversion | 71.3 | 416039 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2034.4K | $2034.4K | $16.4K | 0.804% | -$42.7K | — | 35 → 15 | 0.221 | ok | 88.9 | 240736 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.5K/yr | $1.3K | $14.6K | 1156.780% | — | $129.0K: infeasible | 33 → 27 | 0.229 | round-trip-conversion | 55.7 | 288115 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $786.5K | $246.0K | 31.279% | $161.7K | — | 23 → 4 | 0.205 | round-trip-conversion | 81.1 | 421514 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1990.5K | $1990.5K | $0.7K | 0.038% | -$5.5K | — | 20 → 10 | 0.078 | ok | 9.3 | 42283 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K/yr | $503.7K | $3.6K | 0.711% | -$25.5K | $131.3K: infeasible | 7 → 6 | 0.085 | ok | 14.4 | 37661 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $952.6K | $1.9K | 0.202% | -$19.3K | — | 0 → 0 | 0.054 | ok | 7.9 | 40345 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1636.1K | $1636.1K | $2.1K | 0.128% | -$1.1K | — | 1 → 10 | 0.067 | ok | 7.8 | 48091 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.2K/yr | $506.9K | $0.0K | 0.000% | -$18.5K | $127.7K: infeasible | 0 → 0 | 0.037 | ok | 9.6 | 34109 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $579.4K | $5.1K | 0.874% | $0.4K | — | 12 → 14 | 0.103 | ok | 8.1 | 56500 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | $0.0K | 0.000% | -$15.9K | — | 29 → 29 | 0.076 | ok | 32.7 | 243885 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $142.1K/yr | $513.3K | $0.0K | 0.000% | -$5.6K | $142.6K: infeasible | 22 → 22 | 0.114 | round-trip-conversion | 49.9 | 214212 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1568.6K | $0.4K | 0.027% | -$6.6K | — | 2 → 0 | 0.119 | round-trip-conversion | 32.4 | 324815 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2245.5K | $2245.5K | $0.7K | 0.031% | -$15.7K | — | 7 → 0 | 0.015 | ok | 8.7 | 47940 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $118.8K/yr | $511.4K | $3.2K | 0.632% | -$20.3K | $119.3K: infeasible | 16 → 18 | 0.037 | ok | 4.3 | 31443 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2440.6K | $2440.6K | $2.9K | 0.121% | -$0.8K | — | 4 → 5 | 0.011 | ok | 18.5 | 44348 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.4K/yr | $508.2K | $3.9K | 0.758% | -$21.6K | $127.9K: infeasible | 13 → 17 | 0.125 | ok | 24.4 | 59834 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1374.3K | $29.8K | 2.169% | $5.7K | — | 18 → 11 | 0.124 | ok | 23.2 | 59136 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 12.0 | 41321 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.6K/yr | $308.1K | $0.0K | 0.000% | -$0.6K | $55.1K: infeasible | 0 → 0 | 0.514 | ok | 6.0 | 37445 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 13 → 13 | 0.000 | pre-59-pre-tax | 3.1 | 10262 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $911.8K | $911.8K | $1.0K | 0.111% | -$12.4K | — | 5 → 4 | 0.050 | ok | 12.3 | 42318 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.8K/yr | $8.6K | $3.6K | 41.542% | — | $109.3K: infeasible | 11 → 3 | 0.029 | ok | 5.2 | 31684 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $123.4K | $0.6K | 0.495% | -$6.6K | age 60: infeasible | 0 → 0 | 0.092 | ok | 5.0 | 45379 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $603.2K | $603.2K | $0.7K | 0.120% | -$15.7K | — | 34 → 31 | 0.216 | ok | 95.6 | 245457 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $101.8K/yr | $12.8K | $4.8K | 37.755% | -$12.1K | $102.3K: infeasible | 35 → 32 | 0.428 | round-trip-conversion | 115.5 | 301059 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $115.3K | $24.1K | 20.870% | $11.3K | age 55: **feasible** | 32 → 31 | 0.284 | round-trip-conversion | 172.2 | 415758 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $516.0K | $516.0K | $0.2K | 0.039% | -$24.3K | — | 26 → 26 | 0.107 | ok | 41.5 | 208230 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.3K/yr | $506.0K | $1.7K | 0.328% | -$22.3K | $85.8K: infeasible | 26 → 26 | 0.091 | round-trip-conversion | 55.6 | 216723 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 12.2 | 39537 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $61.6K/yr | $633.0K | $0.8K | 0.130% | $13.0K | $62.1K: **feasible** | 15 → 15 | 0.474 | ok | 17.5 | 52930 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 29 → 29 | 0.000 | pre-59-pre-tax | 2.1 | 9814 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | $0.0K | 0.000% | -$0.6K | — | 1 → 1 | 0.794 | ok | 11.5 | 36590 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.1K/yr | $511.4K | $0.1K | 0.028% | $0.1K | $109.6K: infeasible | 1 → 1 | 0.100 | ok | 7.5 | 29756 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $690.9K | $4.0K | 0.576% | $3.4K | — | 7 → 7 | 0.187 | ok | 9.7 | 36951 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 10 → 10 | 0.000 | ok | 43.1 | 111582 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $80.9K/yr | $5.6K | $3.6K | 64.459% | — | $81.4K: infeasible | 31 → 23 | 0.154 | round-trip-conversion | 109.8 | 295489 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 10 → 10 | 0.023 | ok | 24.2 | 58352 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5178.0K | $5178.0K | $7.8K | 0.151% | -$78.0K | — | 23 → 18 | 0.119 | ok | 36.6 | 67945 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.2K/yr | $522.2K | $7.2K | 1.379% | -$75.7K | $144.7K: infeasible | 29 → 15 | 0.177 | ok | 27.1 | 58901 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2269.3K | $42.7K | 1.880% | -$118.4K | — | 21 → 3 | 0.167 | ok | 23.8 | 67260 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1235.7K | $1235.7K | $13.4K | 1.086% | $25.5K | — | 21 → 11 | 0.073 | ok | 28.1 | 68095 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $95.6K/yr | $324.4K | $14.7K | 4.527% | -$16.7K | $96.1K: infeasible | 5 → 9 | 0.104 | ok | 13.8 | 43638 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $117.1K | $41.0K | 35.050% | $44.3K | age 52: infeasible | 30 → 18 | 0.268 | ok | 12.2 | 35769 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 17 → 17 | 0.000 | ok | 913.6 | 93081 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $59.7K/yr | $510.3K | $0.8K | 0.166% | -$10.4K | $60.2K: infeasible | 27 → 27 | 0.480 | round-trip-conversion | 53.6 | 233266 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 15 → 15 | 0.000 | ok | 9.9 | 37706 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 6 → 6 | 0.000 | ok | 19.5 | 79335 |
| M-owned · max-sustainable-spending | $122.7K/yr | $5.6K | $3.1K | 56.195% | — | $123.2K: infeasible | 24 → 17 | 0.331 | round-trip-conversion | 63.8 | 243388 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | $0.0K | 0.000% | -$0.0K | — | 0 → 0 | 0.273 | ok | 19.9 | 67216 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.6K/yr | $13.2K | $19.9K | 150.278% | — | $102.1K: infeasible | 20 → 29 | 0.122 | ok | 10.4 | 56368 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2844.7K | $50.4K | 1.770% | $50.4K | — | 1 → 0 | 0.065 | ok | 909.7 | 56623 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.0K | $1024.0K | $0.3K | 0.030% | -$0.9K | — | 17 → 16 | 0.173 | ok | 57.8 | 227972 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $79.0K/yr | $353.0K | $1.2K | 0.326% | -$4.8K | $79.5K: infeasible | 17 → 19 | 0.161 | round-trip-conversion | 56.7 | 225161 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $632.3K | $1.9K | 0.303% | $0.0K | — | 8 → 0 | 0.078 | round-trip-conversion | 1925.3 | 337336 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | $0.0K | 0.000% | -$1.5K | — | 0 → 0 | 0.124 | ok | 18.9 | 208806 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.4K/yr | $353.1K | $0.6K | 0.165% | -$2.0K | $73.9K: infeasible | 4 → 0 | 0.148 | round-trip-conversion | 30.7 | 209714 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.3K | $207.3K | $0.2K | 0.112% | -$5.3K | — | 18 → 20 | 0.372 | ok | 10.6 | 40836 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.6K/yr | $351.4K | $0.0K | 0.007% | -$4.1K | $51.1K: infeasible | 0 → 0 | 0.041 | ok | 5.9 | 24555 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 9 → 9 | 0.000 | ok | 23.2 | 78146 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $43.0K/yr | $0.5K | $1.2K | 221.254% | — | $43.5K: infeasible | 34 → 35 | 0.208 | round-trip-conversion | 85.0 | 260579 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 8 → 8 | 0.000 | ok | 9.0 | 30600 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 12 → 12 | 0.000 | ok | 14.7 | 88395 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $56.9K/yr | $207.8K | $4.1K | 1.960% | -$3.8K | $57.4K: infeasible | 32 → 32 | 0.167 | round-trip-conversion | 86.0 | 241268 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | $0.0K | 0.000% | — | age 59: infeasible | 14 → 14 | 0.000 | ok | 11.8 | 38846 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $952.0K | $952.0K | $3.4K | 0.355% | -$10.9K | — | 7 → 0 | 1.108 | ok | 16.7 | 213649 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.8K/yr | $0.6K | $0.7K | 124.544% | — | $90.3K: infeasible | 18 → 21 | 0.387 | round-trip-conversion | 43.4 | 199601 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 7 → 7 | 0.000 | ok | 10.8 | 60219 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.3K/yr | $8.1K | $2.2K | 27.518% | -$1.6K | $35.8K: infeasible | 5 → 0 | 0.070 | round-trip-conversion | 13.9 | 161207 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4345.6K | $4345.6K | $2.1K | 0.049% | -$24.8K | — | 6 → 9 | 0.512 | ok | 6.8 | 43201 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.5K/yr | $352.4K | $9.1K | 2.579% | -$14.5K | $103.0K: infeasible | 27 → 26 | 0.205 | ok | 11.1 | 38852 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2649.0K | $102.1K | 3.854% | -$2.2K | — | 6 → 7 | 0.078 | pre-59-pre-tax | 18.7 | 58950 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | $0.0K | 0.000% | -$2.1K | — | 0 → 0 | 0.001 | ok | 7.8 | 29667 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.3K/yr | $2.1K | $1.7K | 82.629% | — | $104.8K: infeasible | 15 → 14 | 0.162 | ok | 10.1 | 27680 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $542.7K | $0.9K | 0.165% | -$29.2K | — | 5 → 8 | 0.122 | ok | 6.0 | 35556 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3223.3K | $3223.3K | $2.5K | 0.077% | -$16.1K | — | 2 → 0 | 0.891 | ok | 27.5 | 146467 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.9K/yr | $352.4K | $2.2K | 0.611% | -$11.8K | $116.4K: infeasible | 17 → 21 | 0.439 | round-trip-conversion | 58.3 | 247957 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.808 | ok | 36.7 | 70502 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K/yr | $13.6K | $0.2K | 1.127% | -$10.9K | $85.4K: infeasible | 8 → 8 | 0.147 | ok | 10.1 | 54302 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | $4.9K | age 49: infeasible | 43 → 43 | 0.231 | ok | 4.4 | 12086 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 10 → 10 | 0.000 | ok | 50.1 | 117507 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $77.9K/yr | $24.7K | $0.8K | 3.337% | -$17.7K | $78.4K: infeasible | 48 → 47 | 0.085 | round-trip-conversion | 229.2 | 541035 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | $0.0K | 0.000% | — | age 49: infeasible | 14 → 14 | 0.019 | ok | 23.1 | 52802 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $591.1K | $591.1K | $1.0K | 0.167% | -$10.9K | — | 25 → 28 | 0.028 | ok | 16.9 | 69476 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.5K/yr | $506.8K | $2.6K | 0.508% | -$15.8K | $87.0K: infeasible | 24 → 28 | 0.047 | ok | 21.2 | 46562 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $142.3K | $4.3K | 3.039% | -$24.7K | age 62: infeasible | 29 → 25 | 0.069 | ok | 7.7 | 40817 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.1K | $621.1K | $0.2K | 0.033% | -$16.2K | — | 0 → 1 | 0.047 | ok | 14.3 | 72781 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.8K/yr | $500.2K | $5.9K | 1.187% | -$7.1K | $102.3K: infeasible | 1 → 0 | 0.049 | ok | 20.7 | 59248 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $101.1K | $1.9K | 1.896% | -$4.7K | age 52: infeasible | 15 → 12 | 0.217 | ok | 7.4 | 44657 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.3K | $4573.3K | $0.1K | 0.002% | -$5.2K | — | 0 → 6 | 0.021 | ok | 12.5 | 54197 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.1K/yr | $504.7K | $21.2K | 4.199% | -$69.5K | $137.6K: infeasible | 17 → 1 | 0.313 | ok | 22.4 | 55837 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1217.0K | $1217.0K | $7.4K | 0.608% | -$31.8K | — | 4 → 1 | 0.083 | ok | 86.1 | 226248 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $116.6K/yr | $7.5K | $8.8K | 117.274% | — | $117.1K: infeasible | 34 → 34 | 0.168 | round-trip-conversion | 84.1 | 294230 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 7 → 7 | 0.000 | ok | 32.4 | 94047 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.0K/yr | $509.7K | $2.8K | 0.549% | -$1.1K | $33.5K: infeasible | 24 → 20 | 0.356 | ok | 1006.1 | 235750 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 5 → 5 | 0.021 | ok | 15.6 | 45398 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6291.6K | $6291.6K | $6.2K | 0.098% | -$97.3K | — | 19 → 3 | 0.054 | ok | 19.0 | 57132 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $149.8K/yr | $516.2K | $3.3K | 0.639% | -$49.7K | $150.3K: infeasible | 16 → 3 | 0.162 | ok | 18.0 | 41474 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3461.0K | $14.4K | 0.415% | -$152.0K | — | 32 → 27 | 0.150 | ok | 39.6 | 71617 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 8 → 8 | 0.956 | ok | 18.3 | 106071 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.1K/yr | $5.9K | $0.1K | 1.010% | -$0.3K | $99.6K: infeasible | 9 → 5 | 0.173 | round-trip-conversion | 35.7 | 218421 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 13 → 13 | 0.000 | ok | 41.7 | 115872 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $76.2K/yr | $299.7K | $4.5K | 1.507% | -$40.5K | $76.7K: infeasible | 34 → 14 | 0.165 | round-trip-conversion | 185.0 | 492752 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 17 → 17 | 0.000 | ok | 11.8 | 50096 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6591.7K | $6591.7K | $28.1K | 0.426% | -$60.3K | — | 5 → 0 | 0.075 | ok | 35.9 | 62787 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $128.0K/yr | $502.9K | $4.4K | 0.883% | -$44.8K | $128.5K: infeasible | 42 → 42 | 0.289 | ok | 42.8 | 61946 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 45 | $1737.2K | $87.6K | 5.041% | $100.1K | — | 15 → 31 | 0.146 | pre-59-pre-tax | 72.7 | 106346 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $89.8K | $89.8K | $3.5K | 3.904% | — | — | 28 → 28 | 0.643 | ok | 12.9 | 53515 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $74.5K/yr | $510.3K | $8.6K | 1.685% | $84.8K | $75.0K: infeasible | 15 → 19 | 0.435 | ok | 12.2 | 44527 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $0.0K | $0.0K | 0.000% | — | age 54: infeasible | 39 → 39 | 0.021 | pre-59-pre-tax | 3.0 | 10962 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6797.1K | $6797.1K | $10.0K | 0.147% | -$246.7K | — | 29 → 0 | 0.417 | ok | 46.1 | 244357 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.7K/yr | $510.1K | $6.1K | 1.186% | -$92.2K | $144.2K: infeasible | 38 → 14 | 0.841 | round-trip-conversion | 82.6 | 345551 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3682.4K | $42.3K | 1.148% | -$225.6K | — | 46 → 43 | 0.391 | round-trip-conversion | 2064.8 | 508162 |
| N · max-end-balance | $1268.7K | $1268.7K | $2.6K | 0.208% | -$55.5K | — | 17 → 17 | 0.194 | ok | 8.0 | 22642 |
| N · max-sustainable-spending | $119.5K/yr | $9.5K | $9.0K | 94.269% | — | $120.0K: infeasible | 17 → 17 | 0.140 | ok | 14.5 | 37540 |
| N-owned · max-end-balance | $1372.6K | $1372.6K | $4.6K | 0.332% | -$159.4K | — | 29 → 19 | 0.326 | ok | 101.5 | 293867 |
| N-owned · max-sustainable-spending | $120.8K/yr | $14.4K | $4.1K | 28.748% | — | $121.3K: infeasible | 26 → 28 | 0.586 | round-trip-conversion | 88.6 | 261671 |
| O · max-end-balance | $4397.0K | $4397.0K | $0.7K | 0.016% | -$34.3K | — | 14 → 14 | 0.349 | ok | 5.9 | 15624 |
| O · max-sustainable-spending | $211.5K/yr | $25.8K | $0.4K | 1.404% | — | $212.1K: infeasible | 21 → 21 | 0.124 | ok | 12.9 | 30164 |
| O · min-retirement-age | age 58 | $259.9K | $35.1K | 13.490% | -$57.8K | age 57: infeasible | 33 → 32 | 0.131 | ok | 33.9 | 74304 |
| O-owned · max-end-balance | $4397.0K | $4397.0K | $0.7K | 0.016% | -$34.3K | — | 14 → 14 | 0.350 | ok | 101.7 | 228736 |
| O-owned · max-sustainable-spending | $211.5K/yr | $24.1K | $2.5K | 10.535% | — | $212.1K: infeasible | 19 → 19 | 0.975 | round-trip-conversion | 81.2 | 203653 |
| O-owned · min-retirement-age | age 58 | $265.9K | $60.9K | 22.902% | -$63.8K | age 57: infeasible | 34 → 0 | 0.265 | round-trip-conversion | 253.5 | 552702 |
| P · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 4.0 | 13673 |
| P · max-sustainable-spending | $98.4K/yr | $2.2K | $2.4K | 111.819% | — | $98.9K: infeasible | 32 → 29 | 0.179 | ok | 14.2 | 36641 |
| P · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 14 → 14 | 0.000 | ok | 4.2 | 7754 |
| P-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 7 → 7 | 0.000 | ok | 18.2 | 69051 |
| P-owned · max-sustainable-spending | $98.8K/yr | $7.8K | $12.1K | 154.957% | — | $99.3K: infeasible | 26 → 10 | 0.628 | round-trip-conversion | 83.3 | 267523 |
| P-owned · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 10 → 10 | 0.000 | ok | 8.3 | 29678 |
| Q · max-end-balance | $3114.8K | $3114.8K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 2.3 | 12587 |
| Q · max-sustainable-spending | $221.2K/yr | $10.4K | $1.9K | 18.339% | — | $221.7K: infeasible | 19 → 21 | 0.049 | ok | 12.1 | 31517 |
| Q-owned · max-end-balance | $3185.6K | $3185.6K | $5.5K | 0.172% | -$70.8K | — | 16 → 0 | 0.489 | ok | 26.1 | 131351 |
| Q-owned · max-sustainable-spending | $221.6K/yr | $2.9K | $2.6K | 89.082% | — | $222.1K: infeasible | 21 → 15 | 0.245 | round-trip-conversion | 68.8 | 197946 |
| R · max-end-balance | $1962.4K | $1962.4K | $3.1K | 0.156% | -$6.4K | — | 21 → 15 | 0.336 | ok | 10.8 | 22813 |
| R · max-sustainable-spending | $108.2K/yr | $17.2K | $15.1K | 88.198% | — | $108.7K: infeasible | 27 → 25 | 0.110 | ok | 23.8 | 43398 |
| R-owned · max-end-balance | $2106.2K | $2106.2K | $17.8K | 0.847% | -$150.2K | — | 32 → 29 | 0.529 | ok | 159.4 | 330952 |
| R-owned · max-sustainable-spending | $108.6K/yr | $15.8K | $16.9K | 106.784% | — | $109.1K: infeasible | 30 → 33 | 0.442 | round-trip-conversion | 139.8 | 280400 |
| S · max-end-balance | $3023.7K | $3023.7K | $1.1K | 0.038% | -$12.9K | — | 15 → 13 | 0.663 | ok | 6.9 | 18601 |
| S · max-sustainable-spending | $122.7K/yr | $100.9K | $0.7K | 0.694% | — | $123.2K: infeasible | 35 → 27 | 0.201 | ok | 19.1 | 39074 |
| S-owned · max-end-balance | $3250.3K | $3250.3K | $8.4K | 0.258% | -$239.6K | — | 33 → 36 | 0.483 | ok | 150.2 | 323607 |
| S-owned · max-sustainable-spending | $123.5K/yr | $89.3K | $1.9K | 2.161% | — | $124.0K: infeasible | 37 → 36 | 0.282 | round-trip-conversion | 151.4 | 354335 |
| T · max-end-balance | $1059.0K | $1059.0K | $2.0K | 0.185% | -$75.3K | — | 17 → 17 | 0.245 | ok | 9.1 | 22668 |
| T · max-sustainable-spending | $265.4K/yr | $1.9K | $4.9K | 262.372% | — | $266.1K: infeasible | 17 → 17 | 0.251 | ok | 13.1 | 32378 |
| T-owned · max-end-balance | $1149.6K | $1149.6K | $2.7K | 0.232% | -$165.9K | — | 13 → 0 | 0.340 | ok | 72.4 | 211943 |
| T-owned · max-sustainable-spending | $268.9K/yr | $18.7K | $3.2K | 17.011% | — | $269.5K: infeasible | 24 → 24 | 0.197 | round-trip-conversion | 91.7 | 269362 |
| X-fireopt-2026-05-29 · max-end-balance | $5041.9K | $5041.9K | $1.6K | 0.032% | -$67.0K | — | 37 → 3 | 0.616 | ok | 195.4 | 392286 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $194.2K/yr | $395.2K | $7.6K | 1.915% | — | $194.7K: infeasible | 4 → 1 | 0.635 | round-trip-conversion | 174.6 | 322071 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $535.8K | $48.1K | 8.972% | -$10.0K | age 54: infeasible | 35 → 9 | 0.407 | round-trip-conversion | 272.8 | 460802 |
| X-fireopt-optimized · max-end-balance | $12749.4K | $12749.4K | $53.2K | 0.417% | $0.0K | — | 10 → 10 | 0.049 | ok | 1937.8 | 268813 |
| X-fireopt-optimized · max-sustainable-spending | $227.9K/yr | $220.8K | $12.5K | 5.664% | — | $228.5K: infeasible | 36 → 14 | 0.870 | round-trip-conversion | 256.3 | 377638 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2709.2K | $67.1K | 2.477% | -$79.0K | age 53: infeasible | 36 → 41 | 0.402 | round-trip-conversion | 337.1 | 561725 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2821.4K | $2821.4K | $8.8K | 0.313% | -$57.6K | — | 44 → 36 | 0.241 | ok | 239.7 | 404231 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $180.9K/yr | $25.9K | $9.2K | 35.475% | — | $181.4K: infeasible | 28 → 9 | 0.406 | round-trip-conversion | 242.5 | 414842 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $278.4K | $110.7K | 39.772% | -$78.6K | age 55: infeasible | 31 → 4 | 0.431 | round-trip-conversion | 228.8 | 398013 |
| Z58 · max-end-balance | $596.6K | $596.6K | $1.6K | 0.273% | -$1.3K | — | 8 → 9 | 0.563 | ok | 39.9 | 192293 |
| Z58 · max-sustainable-spending | $122.2K/yr | $5.2K | $2.3K | 45.300% | — | $122.7K: infeasible | 22 → 20 | 0.637 | round-trip-conversion | 79.4 | 250268 |
| Z65 · max-end-balance | $1132.7K | $1132.7K | $1.7K | 0.153% | -$9.4K | — | 8 → 7 | 0.348 | ok | 29.7 | 149648 |
| Z65 · max-sustainable-spending | $150.1K/yr | $8.4K | $7.3K | 86.362% | — | $150.6K: infeasible | 23 → 24 | 0.790 | round-trip-conversion | 59.5 | 208779 |
| Z65 · min-retirement-age | age 58 | $589.7K | $8.8K | 1.498% | -$1.8K | — | 13 → 2 | 0.578 | round-trip-conversion | 72.1 | 371755 |
