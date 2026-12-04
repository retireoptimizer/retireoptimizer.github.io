# Scorecard — crude, core set

Generated 2026-11-05 18:29 by `pnpm scorecard`. 12 runs, 0 errors, 0 missing. Wall time median 13.4s, p95 71.6s, total 243s.

- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.
- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.
- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).

## Gates

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | — | 0 | 0 | needs a baseline engine |
| G2 Max Spending quality | — | 0 | 0 | needs a baseline engine |
| G3 Earliest Retire quality | — | 0 | 0 | needs a baseline engine |
| G4 Local optimality | ❌ | 12 | 8 |  |
| G5 Floor | ✅ | 9 | 0 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | ❌ | 12 | 12 |  |
| G8 Determinism | ✅ | 12 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ❌ | 12 | 6 |  |

<details><summary>Gate failures</summary>

**G4 Local optimality**

- B-owned · min-retirement-age: gap $0.6K (0.033%) > $0.2K
- D · max-sustainable-spending: gap $4.6K (11.205%) > $0.1K
- F-owned · max-end-balance: gap $12.9K (0.185%) > $0.7K
- G · max-end-balance: gap $1.1K (0.019%) > $0.6K
- K-owned · max-end-balance: gap $9.6K (0.696%) > $0.1K
- O-owned · max-sustainable-spending: gap $0.2K (2.432%) > $0.1K
- P · max-sustainable-spending: gap $1.5K (33.540%) > $0.1K
- S · max-end-balance: gap $0.4K (0.014%) > $0.3K

**G7 Stability**

- B-owned · min-retirement-age: spend×0.995 dist 0.262; spend×1.005 dist 0.147; ret−0.25pt dist 0.298; ret+0.25pt dist 0.368
- D · max-sustainable-spending: ret−0.25pt dist 0.168; ret+0.25pt dist 0.083
- D-owned · max-end-balance: spend×1.005 dist 0.078; ret+0.25pt dist 0.077
- F-owned · max-end-balance: spend×0.995 dist 0.204; spend×1.005 dist 0.226; ret−0.25pt dist 0.677; ret+0.25pt dist 0.896
- G · max-end-balance: spend×0.995 dist 0.128; spend×1.005 dist 0.158; ret−0.25pt dist 0.178; ret+0.25pt dist 0.511
- K-owned · max-end-balance: spend×0.995 dist 0.181; spend×1.005 dist 0.182; ret−0.25pt dist 0.150; ret+0.25pt dist 0.306; spend×0.995/spend×1.005 asymmetric $36.9K / -$31.3K
- O-owned · max-sustainable-spending: spend×1.005 dist 0.784; ret−0.25pt dist 0.677; ret+0.25pt dist 0.747
- P · max-sustainable-spending: ret−0.25pt dist 0.118; ret+0.25pt dist 0.094
- R · max-end-balance: spend×0.995 dist 0.173; spend×1.005 dist 0.262; ret−0.25pt dist 0.160; ret+0.25pt dist 0.157; spend×0.995/spend×1.005 asymmetric $35.6K / -$66.0K
- S · max-end-balance: ret−0.25pt dist 0.661
- Z58 · max-end-balance: spend×1.005 dist 0.078; ret−0.25pt dist 0.133; ret+0.25pt dist 1.170
- Z65 · min-retirement-age: ret−0.25pt dist 0.116; ret+0.25pt dist 0.768

**G-C Contracts**

- B-owned · min-retirement-age: round-trip-conversion
- F-owned · max-end-balance: round-trip-conversion
- K-owned · max-end-balance: round-trip-conversion
- O-owned · max-sustainable-spending: round-trip-conversion
- Z58 · max-end-balance: round-trip-conversion
- Z65 · min-retirement-age: round-trip-conversion

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-owned · min-retirement-age | age 53 | $1848.8K | $0.6K | 0.033% | -$99.6K | — | 27 → 27 | 0.368 | round-trip-conversion | 71.6 | 258335 |
| D · max-sustainable-spending | $94.2K/yr | $41.2K | $4.6K | 11.205% | — | $94.7K: infeasible | 32 → 32 | 0.168 | ok | 32.3 | 118120 |
| D-owned · max-end-balance | $6101.2K | $6101.2K | $0.1K | 0.002% | -$415.4K | — | 26 → 26 | 0.078 | ok | 9.5 | 39800 |
| F-owned · max-end-balance | $7005.9K | $7005.9K | $12.9K | 0.185% | -$265.6K | — | 2 → 2 | 0.896 | round-trip-conversion | 13.4 | 60283 |
| G · max-end-balance | $6130.6K | $6130.6K | $1.1K | 0.019% | -$5.5K | — | 0 → 0 | 0.511 | ok | 2.8 | 9912 |
| K-owned · max-end-balance | $1383.5K | $1383.5K | $9.6K | 0.696% | -$89.7K | — | 8 → 7 | 0.306 | round-trip-conversion | 13.4 | 58211 |
| O-owned · max-sustainable-spending | $210.9K/yr | $7.7K | $0.2K | 2.432% | — | $211.5K: infeasible | 16 → 16 | 0.784 | round-trip-conversion | 60.4 | 196960 |
| P · max-sustainable-spending | $98.2K/yr | $4.5K | $1.5K | 33.540% | — | $98.7K: infeasible | 20 → 19 | 0.118 | ok | 15.5 | 64910 |
| R · max-end-balance | $1965.4K | $1965.4K | $0.0K | 0.002% | -$9.4K | — | 15 → 16 | 0.262 | ok | 6.4 | 20374 |
| S · max-end-balance | $3024.5K | $3024.5K | $0.4K | 0.014% | -$13.7K | — | 14 → 13 | 0.661 | ok | 3.3 | 10681 |
| Z58 · max-end-balance | $598.5K | $598.5K | $0.0K | 0.001% | -$3.2K | — | 0 → 0 | 1.170 | round-trip-conversion | 4.0 | 23423 |
| Z65 · min-retirement-age | age 58 | $598.5K | $0.0K | 0.000% | -$10.7K | — | 0 → 0 | 0.768 | round-trip-conversion | 10.7 | 67277 |
