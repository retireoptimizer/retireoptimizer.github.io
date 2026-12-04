# P3.5 D3 option 1 — making the sizing / ACA pieces cheaper in HiGHS: profile and feasibility

Your call 2026-11-21: option 1. Before building, profiled the slow solves and checked how much of the added cost
option 1 must remove for the D3 median to pass. **Result: it must remove essentially all of it**, which the profile
says it cannot do without giving up the bracket-fill sizing. Stopped before any code change (session rule: a gate that
cannot be met is reported, not worked around).

## What D3 needs (pool-4 reports, D11 `63806a6` vs ACA + bracket-fill `9bd6454`)

Counterfactual v2 medians when each plan keeps a fraction of its own added seconds (v1 median 9.3 s):

| Added cost retained | 0 | 2% | 5% | 10% | 25% | 50% | 100% |
|---|---|---|---|---|---|---|---|
| v2 median s | 9.1 | 9.6 | 10.0 | 10.2 | 10.4 | 11.0 | 11.8 |

- The D11 pass sat on a sparse middle: v2 sorted around the median 8.4, 8.9, **9.1**, 10.0, 10.6 vs v1 9.4–9.6. A
  couple of plans moving 1 s flip the verdict; today v2 has 10.0–12.3 s across the middle (indices 40–48).
- Robust measures did not move: per-run median v2 / v1 0.77× (D11) → 0.78× (now); total v2 1,066 → 1,185 s vs v1
  1,297 → 1,299 s; p95 32.4 → 33.6 s vs v1 ~49 s; 0 per-case breaches both times.

## Profile (dumped HiGHS models, same refs; before = `d2a1f40`, after = `eb7cce9`)

| Solve | before: status / nodes / s | after | Note |
|---|---|---|---|
| lumpSum-r55 pass 1 | optimal / 1 / 0.9 | node-limit / 200 / 5.2 | true optimum needs 240 nodes (+$2.1K over the 200-node incumbent) |
| lumpSum-r55 pass 2 | optimal / 1 / 2.3 | node-limit / 200 / 5.9 | |
| tips-rretired pass 1 | optimal / 3 / 2.3 | optimal / 1 / 4.8 | **no sizing binaries** (H ≥ 0 over its range) |
| G pass 2 | node-limit / 200 / 6.9 | node-limit / 200 / 6.8 | G now runs 3 LP passes (7 solves), 8.0 → 32.4 s |

- **Not the start.** Pass 1's warm start is infeasible in both builds (detected in presolve); later passes' starts are
  accepted. Completing `cvz0` in the start changes nothing.
- **Not the binaries in general.** The tips plan doubles with zero sizing binaries; lumpSum has 2. Sizing makes cv a
  function of the draws (cv ≈ H₀ + 1.0·wT, coefficients ~0.4–1.6), so presolve keeps ~20 more binaries of other
  families (204 → 225 on tips) and root cuts close less (lumpSum: root bound 4,355 before vs 4,493 after cuts, optimum
  4,355). Fixing any one of `ssz`/`ltz`/`irz`/`suz`/`tbz` at the optimum helps; fixing `cvz` does not. The extra
  difficulty is spread over the whole model.
- **Big-Ms are loose but not the lumpSum cause.** H's range comes from wealth bounds (G: [−$5.4M, $3.0M] around
  H ≈ $90K; lumpSum M₀ $4.4M). Tightening lumpSum's M₀ to $400K: still 200 nodes.
- **Where option 1(a) works:** G-type plans, whose sizing years cross zero. Fixing G's 9 `cvz` at the start halves
  passes 2–4 (6.7 → 3.4 s, 5.5 → 2.6, 6.9 → 3.1) at the same objective. That is ~50% retained on a few plans: median
  ≈ 11 s.
- **HiGHS heuristics are where the time goes but also where the incumbents come from.** Root RINS/RENS/ZI/reduced-cost
  off: −30…−65% time, but lumpSum pass 1 loses $91K of model objective (RINS or RENS alone −$10…12K). A global option,
  not a targeted fix: rejected.

## Conclusion

Option 1 can make G-type solves about half as expensive. The D3 median then stays ≈ 10–11 s against v1's 9.3. To pass,
the 25 bracket-fill and 7 ACA plans would need their D11 times back (≤ ~2% of the added cost kept), and the profile
shows that cost is the sizing model itself, not removable overhead. Needs your call (option 4 / amend D3, or a
different trade-off).
