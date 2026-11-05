# Scorecard — crude, full set

Generated 2026-11-05 19:24 by `pnpm scorecard`. 244 runs, 0 errors, 0 missing. Wall time median 10.9s, p95 61.0s, total 4345s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 83 | 49 |  |
| G5 Floor | ❌ | 51 | 1 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | ❌ | 83 | 62 |  |
| G8 Determinism | — | 0 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ❌ | 244 | 99 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- A · min-retirement-age: gap $14.0K (2.235%) > $0.1K
- A-owned · max-end-balance: gap $1.2K (0.053%) > $0.2K
- A-owned · max-sustainable-spending: gap $0.9K (5.112%) > $0.1K
- A-owned · min-retirement-age: gap $0.8K (0.128%) > $0.1K
- B · max-sustainable-spending: gap $3.0K (15.387%) > $0.1K
- B · min-retirement-age: gap $96.9K (4.055%) > $0.2K
- B-owned · min-retirement-age: gap $0.6K (0.033%) > $0.2K
- C · max-sustainable-spending: gap $1.7K (16.105%) > $0.1K
- C-owned · max-end-balance: gap $2.7K (0.050%) > $0.5K
- C-owned · max-sustainable-spending: gap $1.8K (9.375%) > $0.1K
- C-owned · min-retirement-age: gap $0.7K (0.092%) > $0.1K
- D · max-sustainable-spending: gap $4.6K (11.205%) > $0.1K
- D-owned · min-retirement-age: gap $2.5K (0.096%) > $0.3K
- F · max-sustainable-spending: gap $2.5K (4.081%) > $0.1K
- F · min-retirement-age: gap $4.6K (0.122%) > $0.4K
- F-owned · max-end-balance: gap $12.9K (0.185%) > $0.7K
- F-owned · max-sustainable-spending: gap $1.0K (5.580%) > $0.1K
- F-owned · min-retirement-age: gap $1.3K (0.041%) > $0.3K
- G · max-end-balance: gap $1.1K (0.019%) > $0.6K
- G · max-sustainable-spending: gap $40.4K (56.326%) > $0.1K
- G-owned · max-end-balance: gap $2.4K (0.039%) > $0.6K
- G-owned · max-sustainable-spending: gap $2.9K (8.744%) > $0.1K
- G-owned · min-retirement-age: gap $0.7K (0.096%) > $0.1K
- H · max-end-balance: gap $2.0K (0.070%) > $0.3K
- H · max-sustainable-spending: gap $12.1K (42.604%) > $0.1K
- H · min-retirement-age: gap $0.5K (0.203%) > $0.1K
- H-owned · min-retirement-age: gap $1.5K (0.614%) > $0.1K
- I · max-sustainable-spending: gap $0.3K (1.226%) > $0.1K
- I · min-retirement-age: gap $12.6K (8.653%) > $0.1K
- I-owned · max-sustainable-spending: gap $1.3K (6.476%) > $0.1K
- I-owned · min-retirement-age: gap $7.4K (6.205%) > $0.1K
- J · min-retirement-age: gap $0.8K (0.011%) > $0.7K
- J-owned · max-end-balance: gap $11.8K (0.102%) > $1.2K
- J-owned · max-sustainable-spending: gap $0.2K (4.892%) > $0.1K
- K · max-end-balance: gap $0.6K (0.042%) > $0.1K
- K · max-sustainable-spending: gap $0.9K (11.529%) > $0.1K
- K-owned · max-end-balance: gap $9.6K (0.696%) > $0.1K
- K-owned · min-retirement-age: gap $1.3K (0.097%) > $0.1K
- N · max-end-balance: gap $0.1K (0.011%) > $0.1K
- N · max-sustainable-spending: gap $0.2K (1.757%) > $0.1K
- … 9 more

**G5 Floor**

- B · min-retirement-age: floor beats result by $96.9K

**G7 Stability**

- A · max-end-balance: spend×0.995 dist 0.059
- A · max-sustainable-spending: ret+0.25pt dist 0.109
- A · min-retirement-age: spend×0.995 dist 0.643; spend×1.005 dist 0.108; ret−0.25pt dist 0.149; ret+0.25pt dist 0.160
- A-owned · max-end-balance: spend×0.995 dist 0.185; spend×1.005 dist 0.170; ret−0.25pt dist 0.297; ret+0.25pt dist 0.138
- A-owned · max-sustainable-spending: ret−0.25pt dist 0.254; ret+0.25pt dist 0.187
- A-owned · min-retirement-age: spend×0.995 dist 1.008; spend×1.005 dist 0.442; ret−0.25pt dist 0.380; ret+0.25pt dist 0.327
- B · max-sustainable-spending: ret−0.25pt dist 0.078
- B-owned · max-end-balance: spend×0.995 dist 1.604; spend×1.005 dist 1.576; ret−0.25pt dist 1.434; ret+0.25pt dist 1.579
- B-owned · max-sustainable-spending: ret−0.25pt dist 0.167; ret+0.25pt dist 0.170
- B-owned · min-retirement-age: spend×0.995 dist 0.262; spend×1.005 dist 0.147; ret−0.25pt dist 0.298; ret+0.25pt dist 0.368
- C · max-end-balance: spend×1.005 dist 0.550; ret−0.25pt dist 0.528
- C · max-sustainable-spending: ret−0.25pt dist 0.209; ret+0.25pt dist 0.245
- C-owned · max-end-balance: spend×0.995 dist 1.054; spend×1.005 dist 0.988; ret−0.25pt dist 0.977; ret+0.25pt dist 0.114
- C-owned · max-sustainable-spending: ret−0.25pt dist 0.531; ret+0.25pt dist 0.948
- C-owned · min-retirement-age: spend×0.995 dist 0.371; spend×1.005 dist 0.329; ret−0.25pt dist 0.295; ret+0.25pt dist 0.363
- D · max-end-balance: spend×1.005 dist 0.498; ret−0.25pt dist 0.512; ret+0.25pt dist 0.465
- D · max-sustainable-spending: ret−0.25pt dist 0.168; ret+0.25pt dist 0.083
- D-owned · max-end-balance: spend×1.005 dist 0.078; ret+0.25pt dist 0.077
- F · max-sustainable-spending: spend×1.005 dist 0.069; ret−0.25pt dist 0.106; ret+0.25pt dist 0.760
- F · min-retirement-age: spend×1.005 dist 0.052; ret−0.25pt dist 0.074
- F-owned · max-end-balance: spend×0.995 dist 0.204; spend×1.005 dist 0.226; ret−0.25pt dist 0.677; ret+0.25pt dist 0.896
- F-owned · max-sustainable-spending: spend×1.005 dist 0.509; ret−0.25pt dist 0.524; ret+0.25pt dist 1.453
- F-owned · min-retirement-age: spend×0.995 dist 0.182; spend×1.005 dist 0.433; ret−0.25pt dist 0.281; ret+0.25pt dist 0.299
- G · max-end-balance: spend×0.995 dist 0.128; spend×1.005 dist 0.158; ret−0.25pt dist 0.178; ret+0.25pt dist 0.511
- G · max-sustainable-spending: ret−0.25pt dist 0.171; ret+0.25pt dist 0.167
- G-owned · max-end-balance: spend×0.995 dist 0.126; spend×1.005 dist 0.102; ret−0.25pt dist 0.183; ret+0.25pt dist 0.677
- G-owned · max-sustainable-spending: ret−0.25pt dist 0.781; ret+0.25pt dist 0.404
- G-owned · min-retirement-age: spend×0.995 dist 0.082; spend×1.005 dist 0.054; ret−0.25pt dist 0.233; ret+0.25pt dist 0.219
- H · max-end-balance: spend×0.995 dist 0.198; spend×1.005 dist 0.121; ret−0.25pt dist 0.102; ret+0.25pt dist 0.172; spend×0.995/spend×1.005 asymmetric $40.3K / -$36.1K
- H · max-sustainable-spending: ret−0.25pt dist 0.170; ret+0.25pt dist 0.182
- H · min-retirement-age: spend×0.995 dist 0.174; spend×1.005 dist 0.246; ret−0.25pt dist 0.155; ret+0.25pt dist 0.261
- H-owned · max-end-balance: spend×0.995 dist 0.446; spend×1.005 dist 0.332; ret−0.25pt dist 0.357; ret+0.25pt dist 0.290; spend×0.995/spend×1.005 asymmetric $38.4K / -$44.8K
- H-owned · min-retirement-age: spend×0.995 dist 0.107; spend×1.005 dist 0.131; ret−0.25pt dist 0.218; ret+0.25pt dist 0.274
- I · max-end-balance: spend×0.995 dist 0.052
- I · max-sustainable-spending: ret−0.25pt dist 0.266; ret+0.25pt dist 0.150
- I · min-retirement-age: spend×0.995 dist 0.117; spend×1.005 dist 0.542; ret−0.25pt dist 0.140; ret+0.25pt dist 0.097
- I-owned · max-sustainable-spending: ret−0.25pt dist 0.174; ret+0.25pt dist 0.145
- I-owned · min-retirement-age: spend×0.995 dist 0.564; ret−0.25pt dist 0.846; ret+0.25pt dist 0.670
- J · max-sustainable-spending: ret+0.25pt dist 0.069
- J-owned · max-end-balance: spend×0.995 dist 0.569; spend×1.005 dist 0.561; ret−0.25pt dist 0.654; ret+0.25pt dist 0.598
- … 22 more

**G-C Contracts**

- A-owned · max-end-balance: round-trip-conversion
- A-owned · max-sustainable-spending: round-trip-conversion
- A-owned · min-retirement-age: round-trip-conversion
- B-owned · max-end-balance: round-trip-conversion
- B-owned · max-sustainable-spending: round-trip-conversion
- B-owned · min-retirement-age: round-trip-conversion
- C-owned · max-end-balance: round-trip-conversion
- C-owned · max-sustainable-spending: round-trip-conversion
- C-owned · min-retirement-age: round-trip-conversion
- D-owned · max-sustainable-spending: round-trip-conversion
- D-owned · min-retirement-age: round-trip-conversion
- F-owned · max-end-balance: round-trip-conversion
- F-owned · max-sustainable-spending: round-trip-conversion
- F-owned · min-retirement-age: round-trip-conversion
- G-owned · max-end-balance: round-trip-conversion
- G-owned · max-sustainable-spending: round-trip-conversion
- G-owned · min-retirement-age: round-trip-conversion
- H-owned · max-end-balance: round-trip-conversion
- H-owned · max-sustainable-spending: round-trip-conversion
- H-owned · min-retirement-age: round-trip-conversion
- I-owned · max-end-balance: round-trip-conversion
- I-owned · max-sustainable-spending: round-trip-conversion
- I-owned · min-retirement-age: round-trip-conversion
- J-owned · max-end-balance: round-trip-conversion
- J-owned · max-sustainable-spending: round-trip-conversion
- J-owned · min-retirement-age: round-trip-conversion
- K-owned · max-end-balance: round-trip-conversion
- K-owned · max-sustainable-spending: round-trip-conversion
- K-owned · min-retirement-age: round-trip-conversion
- L-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: round-trip-conversion
- M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age: round-trip-conversion
- M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: round-trip-conversion
- … 59 more

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A · max-end-balance | $2285.9K | $2285.9K | $0.0K | 0.001% | -$32.5K | — | 6 → 6 | 0.059 | ok | 12.5 | 20064 |
| A · max-sustainable-spending | $177.9K/yr | $21.0K | $0.1K | 0.413% | — | $178.4K: infeasible | 9 → 9 | 0.109 | ok | 27.6 | 53679 |
| A · min-retirement-age | age 62 | $626.6K | $14.0K | 2.235% | -$24.1K | age 61: **feasible** | 24 → 24 | 0.643 | ok | 28.7 | 51837 |
| A-owned · max-end-balance | $2296.2K | $2296.2K | $1.2K | 0.053% | -$42.8K | — | 18 → 18 | 0.297 | round-trip-conversion | 18.6 | 38030 |
| A-owned · max-sustainable-spending | $177.9K/yr | $17.2K | $0.9K | 5.112% | — | $178.4K: infeasible | 7 → 7 | 0.254 | round-trip-conversion | 62.8 | 132424 |
| A-owned · min-retirement-age | age 62 | $630.1K | $0.8K | 0.128% | -$27.5K | age 61: **feasible** | 28 → 28 | 1.008 | round-trip-conversion | 40.5 | 79987 |
| B · max-end-balance | $5518.2K | $5518.2K | — | — | — | — | — | — | ok | 1.1 | 6875 |
| B · max-sustainable-spending | $170.9K/yr | $19.6K | $3.0K | 15.387% | — | $171.4K: infeasible | 6 → 6 | 0.078 | ok | 20.8 | 34223 |
| B · min-retirement-age | age 55 | $2389.5K | $96.9K | 4.055% | $96.9K | age 54: **feasible** | 16 → 16 | 0.000 | ok | 19.3 | 61031 |
| B-owned · max-end-balance | $5678.2K | $5678.2K | $0.0K | 0.000% | -$160.0K | — | 18 → 18 | 1.604 | round-trip-conversion | 15.7 | 45432 |
| B-owned · max-sustainable-spending | $170.9K/yr | $18.0K | $0.0K | 0.000% | — | $171.4K: infeasible | 4 → 4 | 0.170 | round-trip-conversion | 51.1 | 111598 |
| B-owned · min-retirement-age | age 53 | $1848.8K | $0.6K | 0.033% | -$99.6K | — | 27 → 27 | 0.368 | round-trip-conversion | 113.7 | 258335 |
| C · max-end-balance | $5424.7K | $5424.7K | $0.1K | 0.001% | -$18.4K | — | 22 → 22 | 0.550 | ok | 5.5 | 15314 |
| C · max-sustainable-spending | $227.5K/yr | $10.6K | $1.7K | 16.105% | — | $228.1K: infeasible | 24 → 24 | 0.245 | ok | 36.8 | 78607 |
| C · min-retirement-age | age 57 | $673.3K | — | — | — | — | — | — | ok | 16.7 | 90867 |
| C-owned · max-end-balance | $5460.3K | $5460.3K | $2.7K | 0.050% | -$49.4K | — | 22 → 22 | 1.054 | round-trip-conversion | 15.5 | 39210 |
| C-owned · max-sustainable-spending | $228.1K/yr | $19.4K | $1.8K | 9.375% | — | $228.6K: infeasible | 25 → 25 | 0.948 | round-trip-conversion | 60.8 | 148147 |
| C-owned · min-retirement-age | age 57 | $740.1K | $0.7K | 0.092% | -$123.2K | age 56: infeasible | 11 → 11 | 0.371 | round-trip-conversion | 80.4 | 198822 |
| D · max-end-balance | $5690.1K | $5690.1K | $0.0K | 0.000% | -$4.2K | — | 21 → 21 | 0.512 | ok | 5.9 | 13752 |
| D · max-sustainable-spending | $94.2K/yr | $41.2K | $4.6K | 11.205% | — | $94.7K: infeasible | 32 → 32 | 0.168 | ok | 59.4 | 118120 |
| D · min-retirement-age | age 41 | $2231.8K | $0.0K | 0.000% | -$42.6K | — | 12 → 12 | 0.002 | ok | 4.3 | 10861 |
| D-owned · max-end-balance | $6101.2K | $6101.2K | $0.1K | 0.002% | -$415.4K | — | 26 → 26 | 0.078 | ok | 19.2 | 39800 |
| D-owned · max-sustainable-spending | $94.0K/yr | $10.3K | — | — | — | — | — | — | round-trip-conversion | 12.4 | 117575 |
| D-owned · min-retirement-age | age 41 | $2561.8K | $2.5K | 0.096% | -$372.7K | — | 7 → 7 | 0.049 | round-trip-conversion | 31.4 | 94582 |
| E · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 0.2 | 816 |
| E · max-sustainable-spending | $241.2K/yr | $22.8K | $0.0K | 0.000% | $0.0K | $241.8K: infeasible | 0 → 0 | 0.000 | ok | 1.4 | 7298 |
| E · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 1.3 | 5837 |
| E-owned · max-end-balance | $6207.2K | $6207.2K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 0.2 | 1086 |
| E-owned · max-sustainable-spending | $241.2K/yr | $22.8K | $0.0K | 0.000% | $0.0K | $241.8K: infeasible | 0 → 0 | 0.000 | ok | 1.8 | 9728 |
| E-owned · min-retirement-age | age 56 | $386.7K | $0.0K | 0.000% | $0.0K | age 55: infeasible | 0 → 0 | 0.000 | ok | 1.7 | 7820 |
| F · max-end-balance | $6897.6K | $6897.6K | — | — | — | — | — | — | ok | 0.6 | 5925 |
| F · max-sustainable-spending | $252.0K/yr | $61.1K | $2.5K | 4.081% | — | $252.6K: infeasible | 26 → 27 | 0.760 | ok | 26.2 | 50076 |
| F · min-retirement-age | age 59 | $3791.8K | $4.6K | 0.122% | -$14.6K | age 58: **feasible** | 12 → 12 | 0.074 | ok | 19.6 | 43240 |
| F-owned · max-end-balance | $7005.9K | $7005.9K | $12.9K | 0.185% | -$265.6K | — | 2 → 2 | 0.896 | round-trip-conversion | 21.2 | 60283 |
| F-owned · max-sustainable-spending | $252.6K/yr | $17.4K | $1.0K | 5.580% | — | $253.2K: infeasible | 20 → 20 | 1.453 | round-trip-conversion | 61.0 | 112196 |
| F-owned · min-retirement-age | age 58 | $3256.2K | $1.3K | 0.041% | -$148.0K | age 57: **feasible** | 32 → 32 | 0.433 | round-trip-conversion | 111.9 | 237890 |
| G · max-end-balance | $6130.6K | $6130.6K | $1.1K | 0.019% | -$5.5K | — | 0 → 0 | 0.511 | ok | 3.5 | 9912 |
| G · max-sustainable-spending | $233.3K/yr | $71.7K | $40.4K | 56.326% | -$8.7K | $233.9K: infeasible | 28 → 29 | 0.171 | ok | 54.0 | 92825 |
| G · min-retirement-age | age 56 | $598.1K | — | — | — | — | — | — | ok | 12.2 | 83498 |
| G-owned · max-end-balance | $6133.5K | $6133.5K | $2.4K | 0.039% | -$17.2K | — | 4 → 4 | 0.677 | round-trip-conversion | 11.8 | 29193 |
| G-owned · max-sustainable-spending | $235.0K/yr | $33.2K | $2.9K | 8.744% | — | $235.6K: infeasible | 10 → 25 | 0.781 | round-trip-conversion | 81.8 | 165582 |
| G-owned · min-retirement-age | age 56 | $676.9K | $0.7K | 0.096% | -$229.9K | age 55: infeasible | 0 → 0 | 0.233 | round-trip-conversion | 78.1 | 188175 |
| H · max-end-balance | $2819.0K | $2819.0K | $2.0K | 0.070% | -$45.4K | — | 18 → 18 | 0.198 | ok | 7.1 | 16051 |
| H · max-sustainable-spending | $191.1K/yr | $28.4K | $12.1K | 42.604% | — | $191.6K: infeasible | 20 → 20 | 0.182 | ok | 23.4 | 64849 |
| H · min-retirement-age | age 60 | $230.9K | $0.5K | 0.203% | -$60.7K | age 59: infeasible | 24 → 23 | 0.261 | ok | 30.8 | 61457 |
| H-owned · max-end-balance | $2835.2K | $2835.2K | $0.0K | 0.001% | -$61.7K | — | 8 → 8 | 0.446 | round-trip-conversion | 16.4 | 44903 |
| H-owned · max-sustainable-spending | $191.9K/yr | $11.1K | — | — | — | — | — | — | round-trip-conversion | 11.9 | 99815 |
| H-owned · min-retirement-age | age 60 | $237.1K | $1.5K | 0.614% | -$66.9K | age 59: infeasible | 6 → 6 | 0.274 | round-trip-conversion | 48.8 | 112729 |
| I · max-end-balance | $2384.3K | $2384.3K | $0.1K | 0.006% | -$17.0K | — | 3 → 3 | 0.052 | ok | 7.9 | 14804 |
| I · max-sustainable-spending | $179.4K/yr | $23.4K | $0.3K | 1.226% | — | $179.9K: infeasible | 20 → 20 | 0.266 | ok | 21.1 | 46839 |
| I · min-retirement-age | age 61 | $145.3K | $12.6K | 8.653% | -$47.8K | age 60: infeasible | 30 → 30 | 0.542 | ok | 27.6 | 56093 |
| I-owned · max-end-balance | $2400.6K | $2400.6K | — | — | — | — | — | — | round-trip-conversion | 11.5 | 46267 |
| I-owned · max-sustainable-spending | $179.4K/yr | $19.6K | $1.3K | 6.476% | — | $179.9K: infeasible | 11 → 11 | 0.174 | round-trip-conversion | 49.2 | 99083 |
| I-owned · min-retirement-age | age 61 | $119.8K | $7.4K | 6.205% | -$22.4K | age 60: infeasible | 10 → 10 | 0.846 | round-trip-conversion | 38.2 | 77257 |
| J · max-end-balance | $11404.1K | $11404.1K | — | — | — | — | — | — | ok | 6.0 | 37535 |
| J · max-sustainable-spending | $253.5K/yr | $42.7K | $0.0K | 0.000% | — | $254.2K: infeasible | 19 → 19 | 0.069 | ok | 35.9 | 79171 |
| J · min-retirement-age | age 52 | $7240.6K | $0.8K | 0.011% | -$20.2K | — | 21 → 19 | 0.043 | ok | 50.3 | 94683 |
| J-owned · max-end-balance | $11610.5K | $11610.5K | $11.8K | 0.102% | -$257.8K | — | 22 → 22 | 0.654 | round-trip-conversion | 22.5 | 50395 |
| J-owned · max-sustainable-spending | $253.5K/yr | $4.7K | $0.2K | 4.892% | — | $254.2K: infeasible | 8 → 8 | 0.473 | round-trip-conversion | 65.2 | 157821 |
| J-owned · min-retirement-age | age 52 | $7951.3K | — | — | — | — | — | — | round-trip-conversion | 30.5 | 192395 |
| K · max-end-balance | $1314.5K | $1314.5K | $0.6K | 0.042% | -$20.7K | — | 9 → 9 | 0.064 | ok | 9.0 | 18662 |
| K · max-sustainable-spending | $168.5K/yr | $8.2K | $0.9K | 11.529% | — | $169.0K: infeasible | 15 → 15 | 0.376 | ok | 21.5 | 44414 |
| K · min-retirement-age | age 58 | $917.1K | — | — | — | — | — | — | ok | 5.0 | 33996 |
| K-owned · max-end-balance | $1383.5K | $1383.5K | $9.6K | 0.696% | -$89.7K | — | 8 → 7 | 0.306 | round-trip-conversion | 23.4 | 58211 |
| K-owned · max-sustainable-spending | $169.8K/yr | $13.6K | $0.0K | 0.287% | — | $170.3K: infeasible | 20 → 20 | 0.427 | round-trip-conversion | 44.3 | 129020 |
| K-owned · min-retirement-age | age 58 | $1316.3K | $1.3K | 0.097% | -$420.7K | — | 31 → 31 | 0.177 | round-trip-conversion | 40.2 | 132003 |
| L · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 0.6 | 877 |
| L · max-sustainable-spending | $127.5K/yr | $15.1K | — | — | — | — | — | — | ok | 3.1 | 23393 |
| L · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | 0.000 | ok | 0.8 | 1754 |
| L-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 1.1 | 2818 |
| L-owned · max-sustainable-spending | $128.4K/yr | $11.4K | — | — | — | — | — | — | round-trip-conversion | 5.3 | 58578 |
| L-owned · min-retirement-age | age 65 | $0.0K | $0.0K | 0.000% | — | age 64: infeasible | 0 → 0 | 0.000 | ok | 1.9 | 5636 |
| M · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 0.4 | 880 |
| M · max-sustainable-spending | $121.3K/yr | $8.3K | $0.0K | 0.017% | -$7.7K | $121.8K: infeasible | 9 → 9 | 0.169 | ok | 7.3 | 25884 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.3 | 1397 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65.4K/yr | $5.1K | — | — | — | — | — | — | ok | 5.3 | 26208 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 0.6 | 2668 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6026.5K | $6026.5K | — | — | — | — | — | — | round-trip-conversion | 10.1 | 50895 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending | $164.0K/yr | $504.5K | — | — | — | — | — | — | round-trip-conversion | 56.9 | 376668 |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | age 50 | $3049.2K | — | — | — | — | — | — | round-trip-conversion | 26.8 | 127050 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7907.6K | $7907.6K | — | — | — | — | — | — | round-trip-conversion | 8.3 | 46197 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $163.3K/yr | $509.3K | — | — | — | — | — | — | round-trip-conversion | 31.8 | 190608 |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50 | $5002.7K | — | — | — | — | — | — | round-trip-conversion | 14.1 | 104898 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1151.2K | $1151.2K | — | — | — | — | — | — | round-trip-conversion | 5.5 | 53051 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $116.9K/yr | $13.7K | — | — | — | — | — | — | round-trip-conversion | 22.5 | 142913 |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 55 | $536.8K | — | — | — | — | — | — | round-trip-conversion | 12.8 | 149433 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2044.2K | $2044.2K | — | — | — | — | — | — | round-trip-conversion | 5.2 | 34169 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $127.9K/yr | $8.9K | — | — | — | — | — | — | round-trip-conversion | 21.5 | 145747 |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | age 55 | $1020.2K | — | — | — | — | — | — | round-trip-conversion | 20.4 | 141104 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1990.8K | $1990.8K | — | — | — | — | — | — | ok | 4.6 | 28487 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $129.9K/yr | $505.4K | — | — | — | — | — | — | ok | 28.6 | 174098 |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age | age 60 | $954.6K | — | — | — | — | — | — | ok | 8.9 | 54320 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1638.0K | $1638.0K | — | — | — | — | — | — | ok | 1.4 | 11920 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $127.0K/yr | $513.3K | — | — | — | — | — | — | ok | 11.4 | 99691 |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 55 | $585.0K | — | — | — | — | — | — | ok | 3.0 | 24105 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3654.1K | $3654.1K | — | — | — | — | — | — | round-trip-conversion | 3.2 | 30824 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending | $141.7K/yr | $502.6K | — | — | — | — | — | — | round-trip-conversion | 19.1 | 185294 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · min-retirement-age | age 60 | $1569.0K | — | — | — | — | — | — | round-trip-conversion | 10.9 | 93320 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance | $2246.2K | $2246.2K | — | — | — | — | — | — | ok | 1.6 | 12383 |
| M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending | $118.9K/yr | $510.8K | — | — | — | — | — | — | ok | 11.0 | 109369 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance | $2443.4K | $2443.4K | — | — | — | — | — | — | ok | 4.0 | 22779 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $126.8K/yr | $533.3K | — | — | — | — | — | — | ok | 26.6 | 157447 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | age 55 | $1411.6K | — | — | — | — | — | — | ok | 9.6 | 61216 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.2 | 1229 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $54.7K/yr | $300.3K | — | — | — | — | — | — | ok | 7.0 | 56417 |
| M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 0.4 | 2262 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $912.5K | $912.5K | — | — | — | — | — | — | ok | 2.1 | 18432 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.1K/yr | $1.7K | — | — | — | — | — | — | ok | 6.1 | 46824 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | age 61 | $118.6K | — | — | — | — | — | — | ok | 5.8 | 41023 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-end-balance | $604.6K | $604.6K | — | — | — | — | — | — | round-trip-conversion | 3.3 | 20632 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · max-sustainable-spending | $101.6K/yr | $14.3K | — | — | — | — | — | — | round-trip-conversion | 19.0 | 139620 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56 | $139.5K | — | — | — | — | — | — | round-trip-conversion | 26.8 | 159507 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-end-balance | $516.4K | $516.4K | — | — | — | — | — | — | round-trip-conversion | 3.9 | 33072 |
| M-coupleDeath-balanced-rretired-ss62-flat-CUSTOM-none-L25pct-owned · max-sustainable-spending | $85.3K/yr | $508.0K | — | — | — | — | — | — | round-trip-conversion | 24.4 | 204960 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.2 | 1478 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $63.9K/yr | $512.7K | — | — | — | — | — | — | ok | 9.4 | 91718 |
| M-coupleDeath-rothHeavy-r50-ssnone-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 0.6 | 2784 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1303.3K | $1303.3K | — | — | — | — | — | — | ok | 1.2 | 6841 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-sustainable-spending | $109.2K/yr | $507.5K | — | — | — | — | — | — | ok | 8.4 | 72715 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · min-retirement-age | age 55 | $695.4K | — | — | — | — | — | — | ok | 2.1 | 15254 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 1.1 | 4105 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending | $80.6K/yr | $10.6K | — | — | — | — | — | — | round-trip-conversion | 24.0 | 144658 |
| M-coupleDeath-taxableHeavy-r50-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 2.3 | 11196 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5145.7K | $5145.7K | — | — | — | — | — | — | ok | 10.0 | 41676 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $144.4K/yr | $503.8K | — | — | — | — | — | — | ok | 27.5 | 159681 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | age 50 | $2307.6K | — | — | — | — | — | — | ok | 12.9 | 63894 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-end-balance | $1258.5K | $1258.5K | — | — | — | — | — | — | ok | 3.5 | 23266 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $96.1K/yr | $302.4K | — | — | — | — | — | — | ok | 20.8 | 158920 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | age 53 | $182.0K | — | — | — | — | — | — | ok | 4.1 | 25058 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 1.3 | 3798 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · max-sustainable-spending | $60.0K/yr | $504.1K | — | — | — | — | — | — | round-trip-conversion | 16.1 | 155139 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned · min-retirement-age | age 65 | $0.0K | — | — | — | — | — | — | ok | 0.8 | 7596 |
| M-owned · max-end-balance | $0.0K | $0.0K | $0.0K | 0.000% | — | — | 0 → 0 | 0.000 | ok | 1.0 | 2773 |
| M-owned · max-sustainable-spending | $122.1K/yr | $16.9K | — | — | — | — | — | — | round-trip-conversion | 6.6 | 61808 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-end-balance | $5091.3K | $5091.3K | — | — | — | — | — | — | ok | 2.4 | 16425 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.0K/yr | $6.8K | — | — | — | — | — | — | ok | 17.9 | 84007 |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · min-retirement-age | age 45 | $2895.1K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.019 | ok | 5.5 | 21469 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-end-balance | $1024.3K | $1024.3K | — | — | — | — | — | — | round-trip-conversion | 5.0 | 42104 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · max-sustainable-spending | $79.0K/yr | $352.4K | — | — | — | — | — | — | round-trip-conversion | 29.2 | 259711 |
| M-single-rothHeavy-r65-ss62-flat-NY-lumpSum-L25pct-owned · min-retirement-age | age 60 | $634.4K | — | — | — | — | — | — | round-trip-conversion | 15.4 | 116124 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-end-balance | $851.0K | $851.0K | — | — | — | — | — | — | round-trip-conversion | 1.5 | 18903 |
| M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned · max-sustainable-spending | $73.3K/yr | $356.3K | — | — | — | — | — | — | round-trip-conversion | 18.5 | 243184 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-end-balance | $207.6K | $207.6K | — | — | — | — | — | — | ok | 1.3 | 11636 |
| M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned · max-sustainable-spending | $50.3K/yr | $363.1K | — | — | — | — | — | — | ok | 5.4 | 62935 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 2710 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · max-sustainable-spending | $42.7K/yr | $10.3K | — | — | — | — | — | — | round-trip-conversion | 13.3 | 103625 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 0.9 | 6030 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.7 | 3682 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · max-sustainable-spending | $56.8K/yr | $213.8K | — | — | — | — | — | — | round-trip-conversion | 60.5 | 379605 |
| M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned · min-retirement-age | age 60 | $0.0K | — | — | — | — | — | — | ok | 1.0 | 7364 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.0K | $955.0K | — | — | — | — | — | — | round-trip-conversion | 1.4 | 18557 |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $89.4K/yr | $10.2K | — | — | — | — | — | — | round-trip-conversion | 13.3 | 119967 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.2 | 2349 |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $34.7K/yr | $25.0K | — | — | — | — | — | — | round-trip-conversion | 5.8 | 59008 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4345.2K | $4345.2K | — | — | — | — | — | — | ok | 1.7 | 13847 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $102.3K/yr | $366.8K | — | — | — | — | — | — | ok | 32.1 | 154226 |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | age 50 | $2646.3K | — | — | — | — | — | — | ok | 10.6 | 74963 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-end-balance | $1087.6K | $1087.6K | — | — | — | — | — | — | ok | 1.7 | 9553 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · max-sustainable-spending | $104.3K/yr | $1.9K | — | — | — | — | — | — | ok | 5.9 | 36622 |
| M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned · min-retirement-age | age 60 | $543.5K | — | — | — | — | — | — | ok | 5.5 | 37169 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $3225.8K | $3225.8K | — | — | — | — | — | — | ok | 1.4 | 15562 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115.6K/yr | $357.2K | — | — | — | — | — | — | round-trip-conversion | 39.1 | 225786 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.4 | 1716 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.4K/yr | $62.7K | — | — | — | — | — | — | ok | 12.7 | 69657 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 0.8 | 3262 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.7 | 4303 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $76.9K/yr | $15.6K | — | — | — | — | — | — | round-trip-conversion | 32.9 | 192128 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · min-retirement-age | age 50 | $0.0K | — | — | — | — | — | — | ok | 2.9 | 13066 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $590.6K | $590.6K | — | — | — | — | — | — | ok | 5.3 | 30196 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-sustainable-spending | $86.5K/yr | $511.4K | — | — | — | — | — | — | ok | 47.9 | 283025 |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · min-retirement-age | age 63 | $153.5K | — | — | — | — | — | — | ok | 9.1 | 53099 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $621.3K | $621.3K | — | — | — | — | — | — | ok | 3.2 | 22124 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending | $101.7K/yr | $508.5K | — | — | — | — | — | — | ok | 17.8 | 120913 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | age 53 | $108.2K | — | — | — | — | — | — | ok | 5.7 | 34292 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-end-balance | $4573.4K | $4573.4K | — | — | — | — | — | — | ok | 1.2 | 8476 |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $137.0K/yr | $525.6K | — | — | — | — | — | — | ok | 21.5 | 138746 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1223.7K | $1223.7K | — | — | — | — | — | — | round-trip-conversion | 6.8 | 43954 |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $115.4K/yr | $58.0K | — | — | — | — | — | — | round-trip-conversion | 14.2 | 64871 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 3301 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · max-sustainable-spending | $33.2K/yr | $504.0K | — | — | — | — | — | — | ok | 48.7 | 239756 |
| M-wideGap-taxableHeavy-r55-ssnone-flat-CA-none-L25pct-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 1.1 | 7092 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6296.7K | $6296.7K | — | — | — | — | — | — | ok | 6.8 | 25544 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $149.5K/yr | $532.3K | — | — | — | — | — | — | ok | 33.9 | 137645 |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | age 60 | $3434.2K | — | — | — | — | — | — | ok | 22.5 | 91259 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.8 | 4723 |
| M-wideGap-taxableHeavy-rretired-ss67-flat-NY-qcd-L0-owned · max-sustainable-spending | $99.2K/yr | $3.2K | — | — | — | — | — | — | round-trip-conversion | 15.9 | 111147 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.9 | 4117 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · max-sustainable-spending | $75.9K/yr | $319.2K | — | — | — | — | — | — | round-trip-conversion | 63.5 | 385271 |
| M-wideGap-tight-r55-ss67-mid-NONE-lumpSum-L25pct-owned · min-retirement-age | age 55 | $0.0K | — | — | — | — | — | — | ok | 1.8 | 9614 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6596.0K | $6596.0K | — | — | — | — | — | — | ok | 6.8 | 31150 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $127.6K/yr | $576.7K | — | — | — | — | — | — | ok | 66.2 | 223437 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 49 | $5315.1K | — | — | — | — | — | — | ok | 19.2 | 70463 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $61.0K | $61.0K | — | — | — | — | — | — | ok | 1.2 | 5815 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $76.6K/yr | $501.6K | — | — | — | — | — | — | ok | 23.4 | 105597 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | age 55 | $61.0K | — | — | — | — | — | — | ok | 3.4 | 18015 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-end-balance | $6807.2K | $6807.2K | — | — | — | — | — | — | round-trip-conversion | 4.5 | 23655 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.1K/yr | $526.8K | — | — | — | — | — | — | round-trip-conversion | 47.0 | 216723 |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55 | $3725.2K | — | — | — | — | — | — | round-trip-conversion | 38.7 | 172173 |
| N · max-end-balance | $1271.2K | $1271.2K | $0.1K | 0.011% | -$58.0K | — | 17 → 17 | 0.077 | ok | 11.4 | 26215 |
| N · max-sustainable-spending | $119.6K/yr | $10.8K | $0.2K | 1.757% | — | $120.1K: infeasible | 21 → 21 | 0.122 | ok | 31.8 | 72821 |
| N-owned · max-end-balance | $1368.5K | $1368.5K | — | — | — | — | — | — | round-trip-conversion | 5.1 | 45012 |
| N-owned · max-sustainable-spending | $119.9K/yr | $37.0K | $0.0K | 0.031% | — | $120.4K: infeasible | 21 → 21 | 0.377 | round-trip-conversion | 53.5 | 142284 |
| O · max-end-balance | $4394.6K | $4394.6K | $0.1K | 0.001% | -$31.9K | — | 11 → 11 | 0.191 | ok | 7.7 | 21977 |
| O · max-sustainable-spending | $211.2K/yr | $19.4K | — | — | — | — | — | — | ok | 21.3 | 83113 |
| O · min-retirement-age | age 58 | $294.7K | $1.1K | 0.377% | -$92.6K | age 57: infeasible | 35 → 36 | 0.257 | ok | 31.7 | 71257 |
| O-owned · max-end-balance | $4416.1K | $4416.1K | — | — | — | — | — | — | round-trip-conversion | 8.1 | 53844 |
| O-owned · max-sustainable-spending | $210.9K/yr | $7.7K | $0.2K | 2.432% | — | $211.5K: infeasible | 16 → 16 | 0.784 | round-trip-conversion | 95.1 | 196960 |
| O-owned · min-retirement-age | age 58 | $331.7K | $2.4K | 0.722% | -$129.6K | age 57: infeasible | 27 → 27 | 0.239 | round-trip-conversion | 63.3 | 142380 |
| P · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.2 | 1133 |
| P · max-sustainable-spending | $98.2K/yr | $4.5K | $1.5K | 33.540% | — | $98.7K: infeasible | 20 → 19 | 0.118 | ok | 25.1 | 64910 |
| P · min-retirement-age | age 62 | $0.0K | $0.0K | 0.000% | — | age 61: infeasible | 0 → 0 | 0.000 | ok | 0.7 | 2266 |
| P-owned · max-end-balance | $0.0K | $0.0K | — | — | — | — | — | — | ok | 0.5 | 2644 |
| P-owned · max-sustainable-spending | $98.4K/yr | $9.6K | $0.0K | 0.000% | — | $98.9K: infeasible | 13 → 13 | 0.539 | round-trip-conversion | 39.8 | 124789 |
| P-owned · min-retirement-age | age 62 | $0.0K | — | — | — | — | — | — | ok | 0.6 | 5288 |
| Q · max-end-balance | $3114.8K | $3114.8K | $0.0K | 0.000% | $0.0K | — | 0 → 0 | 0.000 | ok | 0.8 | 3473 |
| Q · max-sustainable-spending | $220.9K/yr | $18.7K | $0.6K | 3.281% | — | $221.5K: infeasible | 17 → 17 | 0.049 | ok | 13.0 | 32170 |
| Q-owned · max-end-balance | $3186.6K | $3186.6K | — | — | — | — | — | — | ok | 1.2 | 18995 |
| Q-owned · max-sustainable-spending | $221.5K/yr | $2.7K | $0.2K | 8.763% | — | $222.0K: infeasible | 13 → 12 | 0.278 | round-trip-conversion | 22.5 | 75135 |
| R · max-end-balance | $1965.4K | $1965.4K | $0.0K | 0.002% | -$9.4K | — | 15 → 16 | 0.262 | ok | 9.4 | 20374 |
| R · max-sustainable-spending | $106.6K/yr | $176.1K | — | — | — | — | — | — | ok | 15.7 | 74116 |
| R-owned · max-end-balance | $2062.2K | $2062.2K | — | — | — | — | — | — | round-trip-conversion | 12.5 | 60281 |
| R-owned · max-sustainable-spending | $107.5K/yr | $170.6K | — | — | — | — | — | — | round-trip-conversion | 31.9 | 162892 |
| S · max-end-balance | $3024.5K | $3024.5K | $0.4K | 0.014% | -$13.7K | — | 14 → 13 | 0.661 | ok | 4.1 | 10681 |
| S · max-sustainable-spending | $122.9K/yr | $81.0K | — | — | — | — | — | — | ok | 17.4 | 87683 |
| S-owned · max-end-balance | $3236.5K | $3236.5K | — | — | — | — | — | — | round-trip-conversion | 8.5 | 56405 |
| S-owned · max-sustainable-spending | $122.6K/yr | $82.8K | — | — | — | — | — | — | round-trip-conversion | 29.1 | 158176 |
| T · max-end-balance | $1056.4K | $1056.4K | $1.6K | 0.155% | -$72.7K | — | 13 → 13 | 0.097 | ok | 5.6 | 13814 |
| T · max-sustainable-spending | $265.2K/yr | $2.1K | — | — | — | — | — | — | ok | 8.1 | 49926 |
| T-owned · max-end-balance | $1150.9K | $1150.9K | — | — | — | — | — | — | round-trip-conversion | 7.0 | 47266 |
| T-owned · max-sustainable-spending | $269.1K/yr | $3.0K | — | — | — | — | — | — | round-trip-conversion | 17.0 | 120556 |
| X-fireopt-2026-05-29 · max-end-balance | $5048.9K | $5048.9K | — | — | — | — | — | — | round-trip-conversion | 10.9 | 57105 |
| X-fireopt-2026-05-29 · max-sustainable-spending | $193.7K/yr | $373.7K | — | — | — | — | — | — | round-trip-conversion | 33.1 | 137545 |
| X-fireopt-2026-05-29 · min-retirement-age | age 55 | $585.3K | — | — | — | — | — | — | round-trip-conversion | 40.3 | 134834 |
| X-fireopt-optimized · max-end-balance | $12774.4K | $12774.4K | $7.7K | 0.060% | -$25.0K | — | 10 → 11 | 0.464 | round-trip-conversion | 21.7 | 50670 |
| X-fireopt-optimized · max-sustainable-spending | $227.7K/yr | $195.1K | — | — | — | — | — | — | round-trip-conversion | 66.9 | 239826 |
| X-fireopt-optimized · min-retirement-age | age 54 | $2779.1K | — | — | — | — | — | — | round-trip-conversion | 37.7 | 192410 |
| X-retirement-optimizer-2026-07-31 · max-end-balance | $2841.0K | $2841.0K | — | — | — | — | — | — | round-trip-conversion | 10.0 | 42278 |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $179.3K/yr | $34.0K | — | — | — | — | — | — | round-trip-conversion | 27.2 | 116860 |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | age 56 | $342.2K | — | — | — | — | — | — | round-trip-conversion | 17.1 | 85405 |
| Z58 · max-end-balance | $598.5K | $598.5K | $0.0K | 0.001% | -$3.2K | — | 0 → 0 | 1.170 | round-trip-conversion | 5.5 | 23423 |
| Z58 · max-sustainable-spending | $122.0K/yr | $13.6K | — | — | — | — | — | — | round-trip-conversion | 11.9 | 88563 |
| Z65 · max-end-balance | $1132.6K | $1132.6K | — | — | — | — | — | — | round-trip-conversion | 1.1 | 15740 |
| Z65 · max-sustainable-spending | $148.8K/yr | $13.5K | — | — | — | — | — | — | round-trip-conversion | 11.8 | 90959 |
| Z65 · min-retirement-age | age 58 | $598.5K | — | — | — | — | — | — | round-trip-conversion | 6.6 | 67277 |
