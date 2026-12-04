# Scorecard — v1, core set

Generated 2026-11-05 18:29 by `pnpm scorecard`. 12 runs, 0 errors, 0 missing. Wall time median 41.8s, p95 323.4s, total 696s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 12 | 12 |  |
| G5 Floor | ❌ | 9 | 1 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | ❌ | 12 | 12 |  |
| G8 Determinism | ✅ | 12 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ❌ | 12 | 3 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- B-owned · min-retirement-age: gap $43.0K (2.378%) > $0.2K
- D · max-sustainable-spending: gap $20.9K (262.691%) > $0.1K
- D-owned · max-end-balance: gap $30.1K (0.497%) > $0.6K
- F-owned · max-end-balance: gap $41.1K (0.590%) > $0.7K
- G · max-end-balance: gap $13.6K (0.222%) > $0.6K
- K-owned · max-end-balance: gap $5.2K (0.372%) > $0.1K
- O-owned · max-sustainable-spending: gap $2.5K (10.535%) > $0.1K
- P · max-sustainable-spending: gap $2.4K (111.819%) > $0.1K
- R · max-end-balance: gap $3.1K (0.156%) > $0.2K
- S · max-end-balance: gap $1.1K (0.038%) > $0.3K
- Z58 · max-end-balance: gap $1.6K (0.273%) > $0.1K
- Z65 · min-retirement-age: gap $8.8K (1.498%) > $0.1K

**G5 Floor**

- G · max-end-balance: floor beats result by $3.0K

**G7 Stability**

- B-owned · min-retirement-age: spend×0.995 dist 0.550; spend×1.005 dist 0.439; ret−0.25pt dist 0.547; ret+0.25pt dist 0.466
- D · max-sustainable-spending: ret−0.25pt dist 0.126; ret+0.25pt dist 0.159
- D-owned · max-end-balance: spend×0.995 dist 0.407; spend×1.005 dist 0.084; ret−0.25pt dist 0.285; ret+0.25pt dist 0.360; spend×0.995/spend×1.005 asymmetric $73.7K / -$31.3K
- F-owned · max-end-balance: spend×0.995 dist 0.729; spend×1.005 dist 1.001; ret−0.25pt dist 0.961; ret+0.25pt dist 0.689; spend×0.995/spend×1.005 asymmetric $54.0K / -$43.5K
- G · max-end-balance: spend×1.005 dist 0.535; ret−0.25pt dist 0.114; ret+0.25pt dist 0.133; spend×0.995/spend×1.005 asymmetric $43.0K / -$35.3K
- K-owned · max-end-balance: spend×0.995 dist 0.593; spend×1.005 dist 0.415; ret−0.25pt dist 0.497; ret+0.25pt dist 0.395; spend×0.995/spend×1.005 asymmetric $23.0K / -$46.4K
- O-owned · max-sustainable-spending: ret−0.25pt dist 0.578; ret+0.25pt dist 0.975
- P · max-sustainable-spending: ret−0.25pt dist 0.070; ret+0.25pt dist 0.179
- R · max-end-balance: spend×0.995 dist 0.336; ret−0.25pt dist 0.320; ret+0.25pt dist 0.053
- S · max-end-balance: spend×0.995 dist 0.663; spend×1.005 dist 0.653; ret+0.25pt dist 0.654
- Z58 · max-end-balance: spend×0.995 dist 0.051; ret−0.25pt dist 0.067; ret+0.25pt dist 0.563; spend×0.995/spend×1.005 asymmetric $14.2K / -$11.2K
- Z65 · min-retirement-age: spend×0.995 dist 0.578; spend×1.005 dist 0.439; ret−0.25pt dist 0.402; ret+0.25pt dist 0.529

**G-C Contracts**

- B-owned · min-retirement-age: round-trip-conversion, pre-59-pre-tax
- O-owned · max-sustainable-spending: round-trip-conversion
- Z65 · min-retirement-age: round-trip-conversion

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-owned · min-retirement-age | age 53 | $1807.1K | $43.0K | 2.378% | -$57.9K | — | 42 → 28 | 0.550 | round-trip-conversion, pre-59-pre-tax | 323.4 | 866731 |
| D · max-sustainable-spending | $94.5K/yr | $7.9K | $20.9K | 262.691% | — | $95.0K: infeasible | 45 → 37 | 0.159 | ok | 20.0 | 51658 |
| D-owned · max-end-balance | $6064.1K | $6064.1K | $30.1K | 0.497% | -$378.3K | — | 37 → 39 | 0.407 | ok | 65.0 | 233776 |
| F-owned · max-end-balance | $6963.5K | $6963.5K | $41.1K | 0.590% | -$223.2K | — | 28 → 18 | 1.001 | ok | 41.8 | 191862 |
| G · max-end-balance | $6122.1K | $6122.1K | $13.6K | 0.222% | $3.0K | — | 7 → 1 | 0.535 | ok | 10.2 | 44033 |
| K-owned · max-end-balance | $1390.7K | $1390.7K | $5.2K | 0.372% | -$96.9K | — | 14 → 7 | 0.593 | ok | 44.6 | 182865 |
| O-owned · max-sustainable-spending | $211.5K/yr | $24.1K | $2.5K | 10.535% | — | $212.1K: infeasible | 19 → 19 | 0.975 | round-trip-conversion | 85.3 | 203653 |
| P · max-sustainable-spending | $98.4K/yr | $2.2K | $2.4K | 111.819% | — | $98.9K: infeasible | 32 → 29 | 0.179 | ok | 14.1 | 36641 |
| R · max-end-balance | $1962.4K | $1962.4K | $3.1K | 0.156% | -$6.4K | — | 21 → 15 | 0.336 | ok | 8.1 | 22813 |
| S · max-end-balance | $3023.7K | $3023.7K | $1.1K | 0.038% | -$12.9K | — | 15 → 13 | 0.663 | ok | 5.4 | 18601 |
| Z58 · max-end-balance | $596.6K | $596.6K | $1.6K | 0.273% | -$1.3K | — | 8 → 9 | 0.563 | ok | 27.7 | 192293 |
| Z65 · min-retirement-age | age 58 | $589.7K | $8.8K | 1.498% | -$1.8K | — | 13 → 2 | 0.578 | round-trip-conversion | 50.0 | 371755 |
