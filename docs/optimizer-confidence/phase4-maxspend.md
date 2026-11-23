# P4.1 — v2 Max Spending: paired sample vs v1

Scratch study (deleted after the run, as the session rules require): 13 full-set plans, Node, one process, v1 (`optimizeStrategy` with the scorecard options) and v2 (`v2OptimizeParallel`, seed stage on a 4-worker pool) back to back on each plan, alternating which goes first. Date pinned. Run 2026-11-23 on `goals/maxSpend.ts` as committed with this file.

G2 = v2 spend ≥ v1 spend − max($500, 0.25% of v1). D3 = per-run v2 / v1 median ≤ 1.0×, per-case max(1.2× v1, 60 s).

| Plan | v1 s | v2 s | v2/v1 | v1 spend | Δ spend | G2 | v2 shipped | v2 LP s |
|---|---|---|---|---|---|---|---|---|
| D | 7.6 | 7.2 | 0.95 | 94,472 | +85 | pass | lp | 4.2 |
| O-owned | 29.1 | 9.0 | 0.31 | 211,533 | +529 | pass | lp | 4.4 |
| P | 5.3 | 14.8 | 2.78 | 98,417 | -148 | pass | final | 8.6 |
| G | 8.6 | 18.9 | 2.19 | 234,777 | +40 | pass | probe | 12.2 |
| K-owned | 21.0 | 21.3 | 1.01 | 169,487 | +8,111 | pass | final | 12.6 |
| R | 8.0 | 23.0 | 2.87 | 108,185 | +280 | pass | final | 14.8 |
| Z58 | 24.6 | 15.9 | 0.65 | 122,197 | +228 | pass | final | 9.9 |
| X-fireopt-optimized | 77.4 | 32.9 | 0.42 | 227,900 | -431 | pass | guard | 16.5 |
| M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned | 17.1 | 2.9 | 0.17 | 59,702 | +418 | pass | probe | 0.3 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned | 8.2 | 16.5 | 2.02 | 127,422 | +102 | pass | final | 7.1 |
| M-single-tight-r55-ss62-flat-CA-aca-L0-owned | 28.8 | 11.0 | 0.38 | 43,031 | +21 | pass | final | 7.6 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned | 38.2 | 16.2 | 0.42 | 101,753 | +471 | pass | probe | 10.4 |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned | 78.3 | 13.2 | 0.17 | 77,891 | +356 | pass | lp | 0.3 |

- G2 13/13; v2 spends more on 11/13 (median Δ +228, max +8,111); none runs out.
- Seconds: v1 median 21.0, v2 median 15.9, v2 max 32.9; per-run v2/v1 median 0.65×, v2 faster on 8/13; 0 per-case breaches (every v2 run < 60 s).
- A sample, not the full set: the D3 and G2 gates are measured on the full set at P4.6.

## Design choices made while building (all general, no plan-named logic)

- **LP reference at the seed policy's own boundary.** Pass 1 at s₀ linearized a projection that runs out (D: proposed 84,588 with $1.18M left over). `policyBoundary` finds where the seed policy stops meeting the goal (regula falsi, projections only, ~8 runs) and the LP starts there.
- **One trust-region solve (width 1) per LP pass.** Widths 1 → 2 took 17–36 s for the LP stage on D / O-owned / P (3 passes) vs 4–8 s, for about +$100 of spending; the engine probes recover the rest.
- **Only improved probes bound the bracket from above.** A single fixed policy failing (the seed's, an LP pass's) proves nothing about other policies: with it as hi, P stopped at 97,712 (G2 floor 97,925). Any real projection that meets the goal is a valid lo.
- **Spend-mode end-value tie-break** (`model.ts`, 1e-4): with m fixed or at its bound, the end value above the legacy floor was unpriced and HiGHS overpaid a convex tax row. Max End LP text identical on 89/89 full-set plans.
- Without the LP (seeds + engine bracket only) D reaches 93,518 (v1 94,472: G2 fail), so the LP stage is load-bearing.
