# P4.4 — certificate

Scratch studies (deleted after the run, as the session rules require), Node, date pinned, run 2026-11-23 on the code
committed with this file.

## Design (your calls 2026-11-23)

`optimizer2/certify.ts` measures the shipped policy with v2's own seeds, moves and rates. It never calls the scorecard's
verifier (§1.5). Diagnostic only: not persisted and not part of the metric. Dollars are engine `endTaxAdjustedReal`
on the plan the policy is scored on (Max Spending: the shipped spend; Earliest Retire: the answer age).

| Field | Meaning | Cost |
|---|---|---|
| `gapBound` | What one budgeted round of v2's moves (anchor, shift, polish; 2K projections) still gains from the shipped policy while meeting the goal. Measured, not adopted. A round that ends breaking the lock in a row reports 0 (the moves hold the lock in the policy only) | ≤ 2K projections |
| `floorMargin` | Best raw constant-split / preset seed that meets the goal (funded, lock in every row, legacy floor) − metric; > 0 = a hand-set policy wins (G5). None meets the goal: −metric | ~20–40 projections |
| `seedSpread` | Range of the top three improved candidates (funded, lock-valid) of the solve behind the shipped policy (G6). Max Spending: its seed stage, at the amortization level | 0 |
| `inversions` | `bracketInversions` count on the shipped policy (`rates.ts`) | 2 projections per year |
| `lpBound` | Max End and Earliest Retire only, when the LP ran with no frozen features: the best LP pass's MILP dual bound in engine $ (`bound × LP_SCALE + scoreOffset`). A bound on the model inside that pass's trust region at its linearization, not on the engine; the drift penalty and 1e-6 tie-breaks (≲ $1 per year) are not added back. `lpBound − metric` = model-side gap (spec G3) | 0 (from the solve) |

Plumbing: `PassRecord.bound` (engine units, each pass) and `SolveResult.lp.bound` (best pass, else the first). `model.ts`
is unchanged. `OptimizeResult` lives in the frozen `optimizer.ts`, so `certificate` rides on `V2Result` until the engine
switch (P4.5); the scorecard records it in `info` (`certLpBound`, `certGap`, `certInversions`, `certFloorMargin`,
`certSeedSpread`).

## Cost (17 cached Max End plans, canonical form)

Certify takes 0.14–0.43 s (414–2,133 projections). On the 13 plans that are also in P4.3's paired timing sample, the
per-run v2 / v1 median goes from 0.821× to 0.833×. No HiGHS solve is added.

## Fields on the sample

| Plan | Goal | Metric | lpBound − metric | gapBound | floorMargin | seedSpread | inversions |
|---|---|---|---|---|---|---|---|
| Z58 | Max End | 598,207 | +316 | 0 | −2,892 | 2 | 3 |
| M-couple-rothHeavy-r65 | Max End | 3,654,053 | (frozen features) | 41 | −15,874 | 0 | 28 |
| M-single-rothHeavy-rretired | Max End | 851,000 | 0 | 0 | −1,470 | 0 | 0 |
| T-owned | Max End | 1,153,436 | (frozen features) | 4 | −169,743 | 661 | 0 |
| G-owned | Max End | 6,140,060 | +2,370 | 37 | −23,781 | 639 | 9 |
| A | Max End | 2,291,102 | +19,491 | 0 | −37,725 | 447 | 15 |
| P | Max Spending | 11,503 | — | 0 | −11,503 | 0 | 26 |
| H | Earliest Retire | 235,356 | +687 | 0 | −65,104 | 3,781 | 18 |
| B | Earliest Retire | 2,433,302 | +35,284 | 0 | 0 | 0 | 16 |

- Max End and Max Spending rows are from the first run; the fix below changes nothing for them (no lock, legacy 0).
- The first run reported B at `floorMargin` +$53K and `gapBound` $12.8K. Both came from policies that draw pre-tax before
  59 (a seed whose taxable runs out refills from pre-tax; the moves only stop a pre-59 pre-tax share from growing).
  Certify now counts only policies that meet the goal; the table is after that fix. B's floor ties the metric because B
  ships the walk's locked seed.
- B's model-side gap (+$35K) is the largest. B ships the walk's seed rather than the locked solve's best (that best
  either broke the lock in a row or did not beat the walk; not traced this session). A P4.6 triage candidate
  (Earliest Retire value left at the answer age).
- On the raw-solve sample (before goal packaging) the gap round found $1.1K–$1.4K on K-owned and
  M-couple-balanced-r60. On M-couple the moves very likely re-find the round-trip gain the contract forbids; the field
  can count gains v2 may not take.
