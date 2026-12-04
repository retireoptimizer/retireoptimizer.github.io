# Scorecard — v2, core set

Generated 2026-11-29 03:09 by `pnpm scorecard`. 12 runs, 0 errors, 0 missing. Wall time median 32.4s, p95 76.4s, total 386s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 12 | 1 |  |
| G5 Floor | ✅ | 9 | 0 |  |
| G6 Start independence | ❌ | 12 | 1 |  |
| G7 Stability | ❌ | 12 | 4 |  |
| G8 Determinism | ✅ | 12 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 12 | 0 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- F-owned · max-end-balance: gap $2.7K (0.038%) > $0.7K

**G6 Start independence**

- K-owned · max-end-balance: start beats shipped: v1 +$0.6K, even +$0.5K, pretax +$0.3K

**G7 Stability**

- B-owned · min-retirement-age: spend×0.995 dist 0.957; ret−0.25pt dist 0.275
- F-owned · max-end-balance: spend×0.995 dist 0.256; spend×1.005 dist 0.336; ret−0.25pt dist 0.459; ret+0.25pt dist 0.892; spend×0.995/spend×1.005 asymmetric $46.7K / -$38.4K
- G · max-end-balance: ret−0.25pt dist 0.124
- P · max-sustainable-spending: ret−0.25pt dist 0.180; ret+0.25pt dist 0.211

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-owned · min-retirement-age | age 55 | $2616.3K | $0.0K | 0.000% | -$200.0K | age 54: infeasible | 40 → 40 | 0.957 | ok | 17.6 | 115974 |
| D · max-sustainable-spending | $94.6K/yr | $0.0K | $0.0K | 0.000% | — | $95.1K: infeasible | 20 → 20 | 0.048 | ok | 8.7 | 36659 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | $0.0K | 0.000% | -$417.0K | — | 32 → 32 | 0.045 | ok | 76.4 | 321585 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | $2.7K | 0.038% | -$277.4K | — | 12 → 12 | 0.892 | ok | 43.9 | 203559 |
| G · max-end-balance | $6137.8K | $6137.8K | $0.0K | 0.000% | -$12.7K | — | 0 → 0 | 0.124 | ok | 55.4 | 87621 |
| K-owned · max-end-balance | $1729.6K | $1729.6K | $0.1K | 0.003% | -$435.8K | — | 32 → 32 | 0.039 | ok | 57.9 | 359454 |
| O-owned · max-sustainable-spending | $212.1K/yr | $0.0K | $0.0K | 0.000% | — | $212.6K: infeasible | 21 → 21 | 0.063 | ok | 13.1 | 57638 |
| P · max-sustainable-spending | $98.3K/yr | $11.5K | $0.1K | 0.697% | — | $98.8K: infeasible | 26 → 27 | 0.211 | ok | 16.4 | 57921 |
| R · max-end-balance | $1965.4K | $1965.4K | $0.1K | 0.003% | -$9.5K | — | 17 → 16 | 0.057 | ok | 46.2 | 149714 |
| S · max-end-balance | $3024.9K | $3024.9K | $0.1K | 0.002% | -$14.1K | — | 13 → 13 | 0.036 | ok | 32.4 | 64546 |
| Z58 · max-end-balance | $598.2K | $598.2K | $0.0K | 0.000% | -$2.9K | — | 3 → 3 | 0.013 | ok | 10.4 | 163440 |
| Z65 · min-retirement-age | age 58 | $598.5K | $0.0K | 0.003% | -$10.7K | — | 7 → 7 | 0.053 | ok | 7.3 | 98657 |
