# Phase 4 — Earliest Retire (P4.2)

`goals/earliestRetire.ts`, routed by `__scorecard__/v2.ts`; tests in `optimizer2.goals.test.ts` (opt tier).
Design approved 2026-11-23 (§0.7): a projection walk instead of a per-age LP feasibility answer.

## Algorithm

1. **Walk** down from Person A's retirement age to the floor max(current age, 40). Feasible = some policy funds the
   plan (`!ranOut`) with no pre-59 pre-tax draw (`lockHolds` at 59, v1's row test). An age is proven by the first
   policy that funds it: the next-older age's proof (v1's warm start: new first year taxable-first), then every locked
   seed.
2. **Locked probe** at the first age the walk can't prove: one 8K improve (lock on) from the known policy closest to
   funded (not running out first, then the smallest shortfall).
3. **Stop reason** at the failing age: unlocked seeds and known policies, then one unlocked 8K improve only if none
   funds the plan. Funded → `early-trad`, else `ran-out`; reaching the floor → `floor`. An unlocked policy that holds
   the lock anyway proves the age.
4. **Solve and retry**: at the failing age f, one full locked solve at f + 1 (the lock is in the LP: model `lockAge`
   fixes `wTr_t = 0` in pre-59 decision years; passes move any realized pre-lock pre-tax share to Roth). Then f is
   retried from the solve's policy, with its projection first and one locked 8K improve if needed. A proven f resumes
   the walk.
   Found on A: the seed that first proved 62 was a poor start at 61, while v1 starts 61 from its optimized policy at 62.
5. **Ship** the better of the last solve's best and the walk's proof at the earliest proven age. If the start age is
   unproven, the locked solve runs there: if it funds the plan the walk resumes below it, otherwise v1's "earlier ages
   infeasible" headline.

Final solve budgets (`RETIRE_SOLVE`): seedBudget 8K, 1 grid seed at 4K, lpBudget 8K, one width-1 LP pass. The full Max
End budgets measured 1.87× v1 per run (paired median, same 18 plans) for at most $4.3K more end value at equal age.

## Paired sample (18 full-set plans, Node, v2 on pool 4, v1 and v2 alternating)

v1 seconds are re-measured in the same session. The recorded `v1-full.json` timings ran under load (A 19.7 s there vs
6.3 s here), which is why the pre-build estimate (0.67–0.83×) used the wrong denominator. Δ metric is shown at equal age.

| Plan | v1 age | v2 age | Δ metric | v2 label | v1 s | v2 full-solve s | v2 s (shipped) | v2 / v1 |
|---|---|---|---|---|---|---|---|---|
| A | 61 | 61 | +$3,966 | Earliest feasible retirement | 6.3 | 24.8 | 8.9 | 1.43 |
| B | 53 | 55 | — | Earliest retirement on penalty-free assets | 7.0 | 8.7 | 3.1 | 0.44 |
| E | 56 | 56 | +$0 | Earliest feasible retirement | 2.7 | 0.3 | 0.3 | 0.10 |
| F | 54 | 59 | — | Earliest retirement on penalty-free assets | 9.8 | 6.8 | 3.0 | 0.31 |
| H | 60 | 60 | +$4,303 | Earliest feasible retirement | 5.0 | 9.3 | 5.9 | 1.18 |
| I | 61 | 61 | +$5,656 | Earliest feasible retirement | 6.8 | 21.0 | 4.2 | 0.62 |
| K | 58 | 58 | +$992 | Earliest feasible retirement — age 58 floor reached | 7.2 | 9.3 | 4.6 | 0.64 |
| L | 65 | 65 | +$0 | Earliest feasible retirement | 0.5 | 0.7 | 0.7 | 1.38 |
| O | 58 | 58 | +$37,234 | Earliest feasible retirement | 10.8 | 41.8 | 4.5 | 0.41 |
| P | 62 | 62 | +$0 | Earliest feasible retirement | 0.8 | 0.9 | 0.7 | 0.90 |
| D | 41 | 41 | +$252,656 | Earliest feasible retirement — age 41 floor reached | 7.8 | 9.6 | 4.8 | 0.62 |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned | 61 | 61 | +$1,218 | Earliest feasible retirement | 3.2 | 9.7 | 4.2 | 1.34 |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned | 45 | 47 | — | Earliest retirement on penalty-free assets | 21.3 | 9.5 | 7.1 | 0.33 |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned | 50 | 50 | +$9,103 | Earliest feasible retirement | 1.5 | 7.3 | 4.9 | 3.26 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned | 53 | 53 | +$68,093 | Earliest feasible retirement | 3.9 | 13.1 | 6.9 | 1.75 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned | 53 | 53 | +$6,369 | Earliest feasible retirement | 5.2 | 9.9 | 4.3 | 0.83 |
| I-owned | 61 | 61 | +$10,571 | Earliest feasible retirement | 49.4 | 27.5 | 8.5 | 0.17 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned | 55 | 55 | +$66,126 | Earliest feasible retirement | 1.4 | 24.5 | 16.8 | 12.06 |

- **G3:** age ≤ v1 on 15/18 runs, and the metric is ≥ v1 at every equal age, by up to +$252,656 (D). The 3 later ages
  (B 55 vs 53, F 59 vs 54, M-wideGap-tradHeavy-r50 47 vs 45) are runs where v1's own row fails `pre-59-pre-tax`. They
  are §0.5 triage entries at P4.6, per the 2026-11-23 rule.
- M-wideGap-tradHeavy-r55: v1 runs out at its start age 55 (fallback headline), while v2 proves 55 (+$66,126).
- **No pre-59 pre-tax draw** in any shipped row (contract `pre-59-pre-tax` clean on all 18).
- **Runtime:** per-run v2 / v1 median **0.83×** (D3 ≤ 1.0×). Max 16.8 s, so 0 per-case breaches of max(1.2× v1, 60 s).
  Slowest ratios are on plans where v1 finishes in 1–3 s (start-age fallback or a 2-age walk), with v2's floor
  being one HiGHS solve.

The full-set G3 and D3 gates run at P4.6.
