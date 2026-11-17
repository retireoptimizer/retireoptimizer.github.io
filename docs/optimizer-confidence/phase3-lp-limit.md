# D11 spike — deterministic HiGHS limit for the LP stage (P3.4a)

Generated from `src/engine/__study__/lpLimit.study.test.ts` (2026-11-17). Max End, full set (89 plans). The seeds stage ran
once (`LPLIMIT_MODE=refs`, 4-worker pool) and fixed each plan's LP reference (best improved seed); each config then replays
only the LP stage (linearization passes → improve the LP's best with 20K, as `core/solve.ts`), and the final metric is the
best of the seeds and the LP candidates. Pass = v1 + verifier − $100 (the P3.4 checkpoint rule). The wall-clock replay
matches `v2-full.json` on 87/89 (K-owned, F-owned: timing-dependent LP solves). Seconds = LP stage per plan; wall5 ran alone,
the others two at a time (slightly inflated).

| Config | Pass | LP s median | p95 | max | Solves: optimal / node-limit / time-limit | Max solve s | vs wall5 (> $1) |
|---|---|---|---|---|---|---|---|
| `time_limit` 5 s (before) | 82/89 | 10.1 | 28.3 | 40.1 | 199 / 0 / 97 | 5.0 | — |
| `maxNodes` 100, backstop 30 s | 81/89 | 8.7 | 28.6 | 43.2 | 187 / 87 / 0 | 13.9 | better 0, worse 6 (worst -5,637) |
| **`maxNodes` 200, backstop 30 s (chosen)** | 82/89 | 9.6 | 30.6 | 43.8 | 191 / 87 / 0 | 14.9 | better 0, worse 6 (worst -5,637) |
| `maxStallNodes` 50, `maxNodes` 500, backstop 30 s | 83/89 | 11.2 | 43.3 | 54.0 | 206 / 81 / 0 | 16.2 | better 3, worse 3 (worst -5,637) |
| same as s50, re-run under other load | 83/89 | 11.1 | 42.2 | 53.0 | 206 / 81 / 0 | 17.6 | better 3, worse 3 (worst -5,637) |

## Findings

- **Deterministic:** no node-limited config ever hit its 30 s backstop, so no result depends on the clock. s50 vs its re-run under different load: final policy and score identical on 89/89, every solve's node count identical.
- Wall clock (before): 97 of 296 solves ended on the 5 s limit; their node counts ran from 2 (q10) to 399 (q90), and the slowest spent 5 s without finishing the root node. That spread is why a 5 s solve is machine-dependent (G8: K-owned, F-owned, H-owned differed between runs).
- A node limit cannot bound the root phase (presolve, root LP, cuts): the slowest 200-node solve took 14.9 s. A backstop of ~8 s (D11 as first written) would bind and bring timing back; 30 s never bound.
- Changes vs wall5 are small and mostly the wall-clock replay's own luck: F-owned (−$3,485) and K-owned (−$5,637) are lower than the replay in every node config, but the replay itself was above run 2 there by $3,485 and $922.
- n100 loses Z65 (margin $793 → −$277); s50 adds J (+$1,492, the run passes) but costs ~1 s of LP median and 15 s of p95, more than D3's 0.1 s median margin (`phase3-timing-pool4.md`).

## Decision

`PROPOSE_DEFAULTS`: `maxNodes` 200, `timeLimitSec` 30 (backstop). Same pass count as the wall clock (82/89), LP time about the same, deterministic. Confirm with a full scorecard run (checkpoint) and a pool re-time (D3).
