# Scorecard — v2, core set

Generated 2026-11-28 22:08 by `pnpm scorecard`. 12 runs, 0 errors, 0 missing. Wall time median 20.7s, p95 73.7s, total 332s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 12 | 2 |  |
| G5 Floor | ✅ | 9 | 0 |  |
| G6 Start independence | ❌ | 12 | 7 |  |
| G7 Stability | ❌ | 12 | 8 |  |
| G8 Determinism | ✅ | 12 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ✅ | 12 | 0 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- F-owned · max-end-balance: gap $2.7K (0.038%) > $0.7K
- K-owned · max-end-balance: gap $2.6K (0.151%) > $0.2K

**G6 Start independence**

- B-owned · min-retirement-age: spread $37.4K (v1 $2612.8K, even $2575.4K, pretax $2612.8K)
- F-owned · max-end-balance: spread $16.8K (v1 $7016.9K, even $7017.7K, pretax $7000.8K)
- G · max-end-balance: spread $2.3K (v1 $6135.6K, even $6137.9K, pretax $6137.7K)
- K-owned · max-end-balance: spread $0.2K (v1 $1730.1K, even $1730.1K, pretax $1729.9K)
- O-owned · max-sustainable-spending: spread $0.7K (v1 $212.1K, even $212.1K, pretax $211.4K)
- P · max-sustainable-spending: spread $0.4K (v1 $98.5K, even $98.1K, pretax $98.2K)
- S · max-end-balance: spread $0.4K (v1 $3024.8K, even $3024.5K, pretax $3024.8K)

**G7 Stability**

- B-owned · min-retirement-age: spend×0.995 dist 0.957; spend×1.005 dist 0.083; ret−0.25pt dist 0.275; ret+0.25pt dist 0.058
- F-owned · max-end-balance: spend×0.995 dist 0.256; spend×1.005 dist 0.336; ret−0.25pt dist 0.459; ret+0.25pt dist 0.892; spend×0.995/spend×1.005 asymmetric $46.7K / -$38.4K
- G · max-end-balance: ret−0.25pt dist 0.124; ret+0.25pt dist 0.059
- K-owned · max-end-balance: spend×0.995 dist 0.117; spend×1.005 dist 0.135; ret−0.25pt dist 0.110; ret+0.25pt dist 0.108; spend×0.995/spend×1.005 asymmetric $37.2K / -$28.6K
- O-owned · max-sustainable-spending: ret+0.25pt dist 0.063; spend×0.995/spend×1.005 asymmetric -$0.0K / -$0.1K
- P · max-sustainable-spending: ret−0.25pt dist 0.180; ret+0.25pt dist 0.211
- R · max-end-balance: spend×1.005 dist 0.057; ret+0.25pt dist 0.054
- Z65 · min-retirement-age: ret+0.25pt dist 0.053

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-owned · min-retirement-age | age 55 | $2616.3K | $0.0K | 0.000% | -$200.0K | age 54: infeasible | 40 → 40 | 0.957 | ok | 20.0 | 115974 |
| D · max-sustainable-spending | $94.6K/yr | $0.0K | $0.0K | 0.000% | — | $95.1K: infeasible | 20 → 20 | 0.048 | ok | 9.7 | 36659 |
| D-owned · max-end-balance | $6102.8K | $6102.8K | $0.0K | 0.000% | -$417.0K | — | 32 → 32 | 0.045 | ok | 73.7 | 321583 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | $2.7K | 0.038% | -$277.4K | — | 12 → 12 | 0.892 | ok | 37.3 | 203557 |
| G · max-end-balance | $6137.8K | $6137.8K | $0.0K | 0.000% | -$12.7K | — | 0 → 0 | 0.124 | ok | 45.3 | 87619 |
| K-owned · max-end-balance | $1724.1K | $1724.1K | $2.6K | 0.151% | -$430.3K | — | 2 → 1 | 0.135 | ok | 45.4 | 350507 |
| O-owned · max-sustainable-spending | $212.1K/yr | $0.0K | $0.0K | 0.000% | — | $212.6K: infeasible | 21 → 21 | 0.063 | ok | 13.2 | 57638 |
| P · max-sustainable-spending | $98.3K/yr | $11.5K | $0.1K | 0.697% | — | $98.8K: infeasible | 26 → 27 | 0.211 | ok | 16.3 | 57921 |
| R · max-end-balance | $1965.4K | $1965.4K | $0.1K | 0.003% | -$9.5K | — | 17 → 16 | 0.057 | ok | 33.3 | 149712 |
| S · max-end-balance | $3024.9K | $3024.9K | $0.1K | 0.002% | -$14.1K | — | 13 → 13 | 0.036 | ok | 20.7 | 64544 |
| Z58 · max-end-balance | $598.2K | $598.2K | $0.0K | 0.000% | -$2.9K | — | 3 → 3 | 0.013 | ok | 10.0 | 161391 |
| Z65 · min-retirement-age | age 58 | $598.5K | $0.0K | 0.003% | -$10.7K | — | 7 → 7 | 0.053 | ok | 6.8 | 98657 |
