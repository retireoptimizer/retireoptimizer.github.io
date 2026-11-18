# P3.5 ACA — exact premium in the LP (§7.2)

Model: `model.ts` `addAca` / `acaRegimes`, `constants.ts` `YearConstants.aca`. Formulation approved 2026-11-17.

- ACA MAGI M = IRMAA MAGI + non-taxable SS (P:1432), linear in the model's variables.
- The premium as regimes of M (aca.ts): 0 up to M = 0, P below F, 0 in the Medicaid range [F, 1.33F),
  min(P, c_b(M)) across the five applicable-percentage bands (c_b convex quadratic, cut at M* where c = P), and P from
  min(M*, 4F) up. c is concave at 1.5F, 2F, 2.5F and 3F (its slope drops), so each kink needs a binary like each cliff.
- Incremental over the breakpoints M can reach: δ_j per segment, a cumulative binary `acz` per breakpoint pinned both
  ways (δ_{j−1} ≥ w·z, δ_j ≤ w·z). aca = f(M_lb) + Σ step·z + Σ π. Each π is bounded below by 5 tangents of the
  segment's convex increment, plus one at the reference MAGI, so fixed mode is exact. Tangents need no big-M (g(0) = 0).
  Cliff margins: strict (0.01) in fixed mode; $250 on the cheaper side in free mode (as IRMAA).
- `acz` joins the trust region's families. The column exists only in subsidized ACA years: elsewhere the premium is a
  constant (0, or P under `acaNoSubsidy`), so a plan without ACA keeps its LP text byte for byte (80/89 identical to
  `ddb31ef` at the crude reference; the 9 that differ are the plans whose reference pays a premium).

## Tests

- `pieces.test.ts`: `acaRegimes` = `acaNetPremium` on a grid of MAGI × 3 household sizes × 2 IFs × 5 premiums
  (capped and uncapped). A hand-plan walk (single and MFJ) visits below FPL, Medicaid, ≥ 4 band years, the P cap
  (single) and the 4F cliff (MFJ), premium exact per year.
- `fidelity.test.ts`: every full-set plan whose crude reference pays a premium (9) × 2 reference policies:
  pass, premium |Δ| ≤ $0.01 per year. Fidelity now includes the premium in the per-year tax check.

## LP-stage replay (`lpLimit.study.test.ts`, seeds fixed: the D11 session's `refs.json`)

| Run | Pass (v1 + verifier − $100) | LP s median | p95 | max | Solves optimal / node-limit | Max solve s |
|---|---|---|---|---|---|---|
| n200 (D11, before) | 82/89 | 6.8 | 25.8 | 43.8 | 191 / 87 | 14.9 |
| ACA, column in every year (first build) | 85/89 | 8.4 | 28.7 | 44.2 | 193 / 102 | 12.7 |
| **ACA, column only in subsidized years (committed)** | **83/89** | 8.0 | 24.6 | 43.9 | 188 / 93 | 13.8 |

- Committed build: one run changes, M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned −$458 → **+$240** (passes; LP
  candidate now wins, 320 → 376 integers). Every other plan is identical to n200 (score and policy hash).
- The first build added a fixed `aca_t = 0` column in every year of every plan. That alone moved ~20 plans
  **without ACA**: from −$4,926 (X-fireopt-2026-05-29) to +$4,684 (K-owned), with no change in integer count. A
  node-limited solve's incumbent depends on column order. Checkpoint margins of a few hundred dollars sit inside that
  noise (J's −$605 → +$136 was one of these moves).
- **The worst loss is not an ACA problem.** M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned is still −$20,273
  in the committed build. Pass 1 has model $106,220 vs engine $42,209 (gap $64K), realize residual $167K, conversion
  residual $84.9K. The plan is mode-owned bracket-fill (ceiling 100,800). The LP holds conversions at the reference,
  and the engine re-sizes them once draws move. A higher node limit does not help (500, 1,000, stall-50: no gain).
  The first build's +$27.9K on this plan was a pass that happened to land near the engine's conversions. → mode-owned
  conversions (next in P3.5).
- Node-limit probe on 4 ACA plans: only R-owned gains from more nodes (+$10.0K at 500, +$12.6K at 1,000, LP time 2.5–7×).
  Not adopted.
