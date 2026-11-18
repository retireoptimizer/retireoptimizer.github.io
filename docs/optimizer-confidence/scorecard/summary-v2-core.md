# Scorecard — v2, core set

Generated 2026-11-18 00:38 by `pnpm scorecard`. 7 runs, 0 errors, 0 missing. Wall time median 33.1s, p95 59.6s, total 209s.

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
| G8 Determinism | ✅ | 7 | 0 |  |
| G9 Runtime | — | 0 | 0 | needs a baseline engine |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | — | 0 | 0 | needs a baseline engine |
| G-C Contracts | ❌ | 7 | 3 |  |

<details><summary>Gate failures</summary>

**G-C Contracts**

- F-owned · max-end-balance: round-trip-conversion
- K-owned · max-end-balance: round-trip-conversion
- Z58 · max-end-balance: round-trip-conversion

</details>

## Runs

| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |
|---|---|---|---|---|---|---|---|---|---|---|---|
| D-owned · max-end-balance | $6102.8K | $6102.8K | — | — | — | — | — | — | ok | 59.6 | 258478 |
| F-owned · max-end-balance | $7017.7K | $7017.7K | — | — | — | — | — | — | round-trip-conversion | 38.7 | 196933 |
| G · max-end-balance | $6134.4K | $6134.4K | — | — | — | — | — | — | ok | 14.0 | 50837 |
| K-owned · max-end-balance | $1724.2K | $1724.2K | — | — | — | — | — | — | round-trip-conversion | 37.5 | 293762 |
| R · max-end-balance | $1965.5K | $1965.5K | — | — | — | — | — | — | ok | 33.1 | 148203 |
| S · max-end-balance | $3024.9K | $3024.9K | — | — | — | — | — | — | ok | 17.9 | 63649 |
| Z58 · max-end-balance | $598.5K | $598.5K | — | — | — | — | — | — | round-trip-conversion | 7.9 | 116116 |
