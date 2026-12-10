# v2 full scorecard on today's code (2026-12-09, session 32)

Run from `7cad9e6`: `caffeinate -i env SCORECARD_V2_VERIFY=1 SCORECARD_V2_STARTS=1 pnpm scorecard --set full --engines v2
--workers 2` (nice 19). 244/244 runs, 0 errors, wall 3 h 54 m. Verifier and the 3 starts (v1 / even / pretax) on every
run. G7 nudges not run. v1 not re-run: its cache is invalid since `36830f8` changed `projection.ts` and `bitExact.snap.json`,
so G1–G3 / G12 need a fresh v1 (~7 h) and aren't reported. Baseline: `v2-full.json` at `7cad9e6` (= P7.1, 2026-12-02,
results of `f2c8ead`).

## 1. Movement vs 2026-12-02

| | Runs |
|---|---|
| Identical (policy hash and headline) | 91 |
| Policy changed, headline equal | 38 |
| Better | 53 (ME 12 · MS 32 · ER 9) |
| Worse | 62 (ME 22 · MS 26 · ER 14) |

Moves > max($500, 0.1 %): better: X-fireopt-optimized ER +$45.2K (1.7 %), C-owned ER +$6.8K, r50-hsa MS spend +$6,013/yr
(5.1 %), A ER +$4.2K, O-owned ER +$1.6K, D MS +$1,044/yr, S-owned MS +$886/yr, R-owned MS +$646/yr. Worse:
r55-aca-modeOwned ME and ER −$28.9K (−39 %; $74.0K → $45.1K), its MS −$908/yr, wideGap-taxableHeavy-r65-aca ER −$11.7K, S-owned ME
−$7.3K, D-owned ER −$7.6K, X-fireopt-optimized ME −$7.3K, X-2026-05-29 / X-optimized MS −$655 / −$769/yr, and smaller ones.

**Attribution of the 62 worse runs:** the old shipped policies were regenerated on the old engine (worktree at `9534a33`,
`--backfill-policy --only`, 52/62 hash-matched; 10 `hash-mismatch`, i.e. already different there) and re-scored on today's
engine (same plan, old spend / old age, lock and funding checked):

| Verdict | Runs | Meaning |
|---|---|---|
| Model | 11 (ME 7 · MS 1 · ER 3) | The old policy scores no better today, or no longer funds the old spend. The new result is right. All are `aca` plans or `R` / `S` / `A` (ACA FPL and gains fix, `36830f8`). The −39 % r55-aca plan: its old policy scores $0 today (the corrected ACA cliff removes the subsidy it relied on) |
| Search | 41 (ME 13 · MS 17 · ER 11) | The old policy is still valid and better today: v2's path moved to another basin after the engine change. Median ~$70; largest J-owned ME $9.4K, D-owned ER $7.6K, X-fireopt-optimized ME $7.3K, H-owned ME $1.7K, T-owned ME $1.4K; MS ≤ $769/yr (X-fireopt-optimized), the rest ≤ $142/yr |
| Not attributed | 10 | `hash-mismatch` at `9534a33`: already different on the old engine, either from the 2.3.1 merge (`4a19d72`, SS claim age from streams) or from HiGHS wall-clock (§11 item 9); not separated. Largest S-owned ME −$7.3K, wideGap-balanced-r65 ME −$1.8K, r55-aca MS −$908/yr |

Search regressions of this kind are basin flips, the same thing G6 measures. §11 item 8 (restart from the best start) is
the fix. The 41 old policies count as found plans in §2.

## 2. Best-found shortfall

Best = max(shipped, verifier audit / perturb, the 3 starts, the 41 valid old policies). Shortfall = (best − shipped) /
shipped. ME / ER metric = end balance (ER at the shipped age); MS = annual spend.

| Goal | Runs | ≤ 0.01 % | ≤ 0.1 % | ≤ 1 % | > 1 % | Median | p90 |
|---|---|---|---|---|---|---|---|
| Max End | 89 | 64 | 76 | 86 | 3 | 0.000 % | 0.16 % |
| Max Spending | 89 | 33 | 59 | **89** | **0** | 0.049 % | 0.31 % |
| Earliest Retire | 66 | 36 | 41 | 58 | 8 | 0.006 % | 1.65 % |
| **All** | **244** | **133** | **176 (72 %)** | **233 (95 %)** | **11** | | |

* No start finds an earlier retirement age (0 of 198 ER starts).
* Where a better plan was found (ME + ER, 92 runs): median $368, p75 $2.3K, p90 $7.6K. MS (65 runs): median $117/yr, max $1,030/yr.
* Largest by $: ME r55-pension $84.9K (1.09 % of $7.8M), r55-qcd $62.8K (1.06 %), r50-hsa $30.1K (0.47 %); ER X-fireopt-optimized $43.7K
  (1.6 %); MS r60-aca-owned $1,030/yr (0.81 %).
* Largest by %: small end balances: ME r55-aca $7.2K of $45.1K (16 %); ER A-owned $10.9K of $47.0K, C-owned $6.1K of $40.9K.
* vs 12-02 (same method, without old policies): ME 63/79/86 → 64/76/86; MS 34/57/88 → 33/59/89; ER 39/44/58 → 36/41/58.

## 3. Gates (v2-only)

| Gate | 2026-12-02 | Today | Notes |
|---|---|---|---|
| G4 local optimality | 218/244 | **213/244** (ME 76/89 · MS 89/89 · ER 48/66) | MS boundary now closed on every plan (S-owned closed). Same r55 CUSTOM ME outliers ($84.9K / $62.8K) |
| G5 floor | 150/152 | **152/154** | Only r50-hsa: ME +$0.2K, MS +$121.9K end balance at the new $123,767/yr. Cause in §11 items 10–11 (preset convert-and-withdraw route, penalty-free without a Roth basis) |
| G6 start independence | 194/244 | **195/244** | No start finds an earlier age |
| G8 determinism / idempotence | ✅ | ✅ 244/244 | |
| G-C contracts | 244/244 | **244/244** | |

## 4. Wording (user-facing, numbers from §2)

> The optimizer searches thousands of combinations of withdrawals and Roth conversions and recommends the best one it
> finds. We tested it on 244 varied retirement plans. On about 7 in 10, we couldn't improve its answer by more than 0.1 %,
> even with much longer searches from different starting points. On 19 in 20 we couldn't improve it by more than 1 %.
> When we did find something better, it was typically worth a few hundred to a few thousand dollars over a lifetime. We
> can't guarantee it's the single best plan possible (no method can for plans this complex), but it reliably lands at
> or very near the best we know how to find.

Caveats to keep beside it: "best we found", not "best possible"; under current tax rules and the user's inputs; the
Roth-contributions hint ("if you're under 59½ and plan to withdraw from Roth accounts, enter your Roth contributions")
until §11 item 10 ships.
