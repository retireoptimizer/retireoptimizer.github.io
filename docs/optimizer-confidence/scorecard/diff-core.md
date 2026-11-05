# Scorecard diff — crude vs v1, core set

Generated 2026-11-05 18:29. 12 paired runs.

## Win / tie / loss (goal headline)

| goal | wins | ties | losses | median Δ | worst Δ |
|---|---|---|---|---|---|
| max-end-balance | 6 | 0 | 1 | $3.0K | -$7.2K |
| max-sustainable-spending | 0 | 3 | 0 | — | — |
| min-retirement-age | 0 | 2 | 0 | NaN yr | NaN yr |

## Losses (triage each in redesign-plan §0.5)

| run | base | candidate | Δ | candidate gap | base gap |
|---|---|---|---|---|---|
| K-owned · max-end-balance | $1390.7K | $1383.5K | -$7.2K | $9.6K | $5.2K |

## Runtime (Node)

| | median | p95 | max | total |
|---|---|---|---|---|
| v1 | 41.8s | 323.4s | 323.4s | 696s |
| crude | 13.4s | 71.6s | 71.6s | 243s |

## Gates (candidate)

| Gate | Status | Checked | Failures | Note |
|---|---|---|---|---|
| G1 Max End quality | ❌ | 7 | 1 |  |
| G2 Max Spending quality | ❌ | 3 | 3 |  |
| G3 Earliest Retire quality | ✅ | 2 | 0 |  |
| G4 Local optimality | ❌ | 12 | 8 |  |
| G5 Floor | ✅ | 9 | 0 |  |
| G6 Start independence | — | 0 | 0 | needs v2 start hooks |
| G7 Stability | ❌ | 12 | 12 |  |
| G8 Determinism | ✅ | 12 | 0 |  |
| G9 Runtime | ❌ | 12 | 1 | Node wall time; browser timing is §9.3 |
| G10 MC-aware | — | 0 | 0 | MC subset not built yet |
| G11 Engine untouched | — | 0 | 0 | judged by test:fast (bitExact, golden CSVs) |
| G12 Presentation | ❌ | 12 | 4 |  |
| G-C Contracts | ❌ | 12 | 6 |  |

<details><summary>Gate failures</summary>

**G1 Max End quality**

- K-owned · max-end-balance: $1383.5K < v-base $1390.7K (-$7.2K)

**G2 Max Spending quality**

- D · max-sustainable-spending: spend $94.2K < $94.5K
- O-owned · max-sustainable-spending: spend $210.9K < $211.5K
- P · max-sustainable-spending: spend $98.2K < $98.4K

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

**G9 Runtime**

- D · max-sustainable-spending: 32.3s > 1.2 × 20.0s

**G12 Presentation**

- max-end-balance: median conversion years 9 > 6
- max-end-balance: median total variation 3.61 > 2.15
- max-sustainable-spending: median total variation 5.54 > 3.92
- min-retirement-age: median total variation 11.71 > 6.63

**G-C Contracts**

- B-owned · min-retirement-age: round-trip-conversion
- F-owned · max-end-balance: round-trip-conversion
- K-owned · max-end-balance: round-trip-conversion
- O-owned · max-sustainable-spending: round-trip-conversion
- Z58 · max-end-balance: round-trip-conversion
- Z65 · min-retirement-age: round-trip-conversion

</details>
