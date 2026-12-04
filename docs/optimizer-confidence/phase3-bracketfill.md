# P3.5 mode-owned bracket-fill sizing in the LP (§7.2)

Model: `propose/lp/convSizing.ts` (`bracketFillSizing`), `model.ts` `addConvSizing`, `passes.ts` `modelAt` (`eb7cce9`).
Headroom H and ∂H/∂pctTraditional, ∂H/∂pctRoth are measured through the engine at the split `realize` writes for the
reference draws (deviation from a copy of P:700-790, approved 2026-11-17, §0.7). cv = max(0, H) (`cvz0`) or min(cap, H)
(`cvz1`).

## LP-stage replay (`lpLimit.study.test.ts`, seeds fixed: `lplimit/refs.json`, ran alone)

| Run | Pass (v1 + verifier − $100) | LP s median | p95 | max | Solves optimal / node-limit / infeasible | Max solve s |
|---|---|---|---|---|---|---|
| ACA (`run-aca2.json`, before) | 83/89 | 8.0 | 26.4 | 43.9 | 188 / 93 / 0 | 13.8 |
| **Bracket-fill sizing (`run-bf.json`)** | **85/89** | 8.9 | 28.6 | 43.7 | 187 / 99 / 2 | 11.5 |

- 25 plans are mode-owned bracket-fill. All 18 runs that moved are among them; the 64 other plans are identical to
  `run-aca2` (score, policy hash, every solve's status, nodes and integer count): their LP text is unchanged.
- Flips: **G −$1,375 → +$2,068** (LP candidate, 3 passes, converged) and **M-wideGap-balanced-r65-ssnone-mid-CA-pension-
  L25pct-modeOwned −$998 → +$1,293** (LP, 3 passes). Exactly the pass diagnostic's prediction.
- Other movers on the score: M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned +$424 → +$144 (pass 2
  infeasible at 1 node → noProposal; the seed wins; still passes), M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned
  +$157 → +$149. The rest moved only in integer count or policy hash at the same score.
- 2 infeasible solves (both a later pass, both plans keep a passing result): M-single-balanced-r50-ss67-high-NONE-none-
  L0-modeOwned (15 nodes) and the tips plan above (1 node). The sizing's linearization plus the trust region can exclude
  every point; the pass loop stops as on noProposal.
- Still failing (4): M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned −$20,273, X-fireopt-optimized −$1,975,
  T −$1,007, J −$605: all identical to `run-aca2`.
- LP s median +0.9 s (sizing projections + 6 more node-limited solves): watch D3 (pool-4 re-time).
