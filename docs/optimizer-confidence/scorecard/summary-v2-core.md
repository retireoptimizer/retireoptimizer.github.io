# Scorecard — v2, core set

Generated 2026-11-16 23:08 by `pnpm scorecard`. 7 runs, 0 errors, 0 missing. Wall time median 11.3s, p95 42.4s, total 112s.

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
| G8 Determinism | ❌ | 7 | 1 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ❌ | 7 | 1 |  |

<details><summary>Gate failures</summary>

**G8 Determinism**

- K-owned · max-end-balance: two runs differ

**G-C Contracts**

- K-owned · max-end-balance: round-trip-conversion

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| D-owned · max-end-balance | $6102.8K | $6102.8K | — | — | — | — | — | — | ok | 23.3 | 23950 |
| F-owned · max-end-balance | $7021.7K | $7021.7K | — | — | — | — | — | — | ok | 14.4 | 18558 |
| G · max-end-balance | $6134.4K | $6134.4K | — | — | — | — | — | — | ok | 8.9 | 10637 |
| K-owned · max-end-balance | $1729.1K | $1729.1K | — | — | — | — | — | — | round-trip-conversion | 42.4 | 21295 |
| R · max-end-balance | $1964.7K | $1964.7K | — | — | — | — | — | — | ok | 11.3 | 13787 |
| S · max-end-balance | $3024.7K | $3024.7K | — | — | — | — | — | — | ok | 9.6 | 14049 |
| Z58 · max-end-balance | $598.5K | $598.5K | — | — | — | — | — | — | ok | 1.8 | 13159 |
