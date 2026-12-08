# MC-aware ("Optimize for Robustness") before / after study — 2026-12-07

Question (user): does the Monte Carlo page's robustness run change anything worth offering? Outcome: no. The UI step is removed in 2.4.0; the engine-side removal (D13 superseded) is P7.3 scope.

## Method

Runner: `src/engine/__study__/mcAware.study.test.ts` (HEAVY, 7 shards, ~25 min). Every full-set scenario with a Max End goal (87) plus the user's SP plan (`U-extra`) = 88 runs. Three arms per run, as the page sees them:

| Arm | Run |
|---|---|
| v2 | default optimizer result (the page's "before") |
| v1 | v1 deterministic, seeded with the v2 result as the page passes it (separates engine from MC effect) |
| v1mc | v1 `mcAware`, balanced posture, `mcSeed` 42, 60 % equity (the page's "after") |

Each arm scored with 5,000 historical trials at 60 % equity on seed 42 (the page's own scoring, shares the search seed) and seed 7 (out of sample).

`mcAware` only acts in v1's Max End branch (`optimizer.ts`, `opts.mcAware && opts.useNelderMead`). For Max Spending and Earliest Retire the robustness run was a deterministic v1 re-run: checked on P (MS) and Z65 (ER), policy and result identical with and without `mcAware`.

## Results (success-rate change, percentage points)

88 runs; 55 with room (v2 success 2–98 %), 33 at ≥ 98 %.

| Comparison | Median | Min | Max | ≥ +1 pt | ≤ −1 pt |
|---|---|---|---|---|---|
| Page view, v1mc − v2, seed 42 (what the UI showed) | 0.00 | −3.66 | +0.70 | **0** | 6 |
| Page view, v1mc − v2, seed 7 (out of sample) | 0.00 | −4.20 | +0.82 | 0 | 6 |
| MC effect alone, v1mc − v1, seed 7 | 0.00 | −1.06 | +1.10 | 1 | 1 |
| Engine effect, v1 − v2, seed 7 | 0.00 | −4.20 | +0.56 | 0 | 5 |

- The page would have offered a tuned strategy (≥ 1 pt, `MIN_GAIN_PTS`) on **0 of 88** runs.
- The MC objective itself moves success by more than a point on 1 run up and 1 down: noise.
- The six ≥ 1 pt losses are the engine, not MC: the "after" is a v1 result, and v1 does not avoid the pre-59½ penalty v2 avoids (e.g. `M-coupleDeath-rothHeavy-r50…aca` 91.5 → 87.3, `M-couple-tight-r50…qcd` 76.1 → 73.0, `K-owned` 92.3 → 90.7).
- SP plan: 88.7 % → 88.0 % (seed 42: 88.0 → 87.3).
- Median p10 and median end balance (seed 7): unchanged.

Why: the run only changes withdrawal order and conversion amounts. With one equity share across all accounts those change taxes, not market exposure; success rate is driven by spending, retirement age and allocation.

## Decision (user, 2026-12-07)

- 2.4.0: remove the "Optimize for Robustness" step from the Monte Carlo page, its help topic and How-To sections; `releases.ts` entry says why. Saved results with `optimizedBy: 'monte-carlo'` / `mcTuning` keep loading and keep their Dashboard provenance notice.
- P7.3: remove `mcAware` / `mcPosture` / `mcSeed`, the `mc` branch of `runOptimizerCore`, the robustness store fields (`robustnessPlan`, `robustnessComparison`, `mcRobustOutcome`), v1's MC path, and with it v1 entirely (D13 no longer holds v1 alive). Schema fields stay optional for saved plans.
