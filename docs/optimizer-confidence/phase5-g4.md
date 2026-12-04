# P5.7 — G4 / G5 for v2 on the full set (P5.5 verifier)

Run 2026-11-28: `SCORECARD_V2_VERIFY=1 pnpm scorecard --set full --engines v2 --workers 2` (nice 19), 244 runs,
0 errors, 61 min wall (7,193 CPU-s; estimate was ~9,700). Output: `scorecard/v2-full.json`, `summary-v2-full.md`.

## Results

| Check | Result |
|---|---|
| G8 (vs previous `v2-full.json`, 2026-11-25) | 244/244 identical policy hash and metric |
| G-C | 244/244 |
| **G5 Floor** | ✅ 152/152 checked (others: no floor policy funds the plan, or ranOut); worst floor margin $0. v1: 18 fails (pre-fix) |
| **G4 Local optimality** | ❌ 175/244 (69 fail). Max End 78/89, Max Spending 56/89, Earliest Retire 41/66. Median gap $2 (all runs). v1 (pre-fix verifier, 2026-10-28): 57/244 |
| **G4, amended rule** (§0.7 2026-11-28: Max Spending by the boundary only) | ❌ 207/244: Max End 78/89, Max Spending 88/89, Earliest Retire 41/66 |
| Max Spending boundary | 88/89 infeasible at spend + tolerance; S feasible (spend $122,311, probe $122,811) |

v1 numbers are from the pre-P5.5 verifier (your call 2026-11-28: left as is). The fix moves v1 rows only where v1 breaks
the contract or has windows before A retires.

## Triage (§8.2)

| Group | Runs | Size | Mechanism | Class / proposal |
|---|---|---|---|---|
| Max End | 11 | all ≤ 0.16 % (max $2,668 F-owned); 2 > 0.1 % | small residual moves; v2 metric ≥ v1 on 10, the 11th is the accepted A loss (`…-aca-…` §0.5) | Real but small. v1's (pre-fix) gap is larger on all 11 (closest to C) |
| Max Spending, boundary closed | 32 | 23 > 1 % of the end balance (metric = end balance at the solved spend; often $2K–$20K, so % is large) | end-value slack at the solved spend; the verifier cannot fund spend + tolerance on any of them | Gate reading: §8.1 G4 says "Max Spending leftover ≤ one bisection tolerance". The boundary check is that test; the end-value gap is not. Proposal: judge Max Spending G4 by the boundary only (plan change, your call) |
| Max Spending, boundary open | 1 (S) | spend + $500 fundable | v2 stopped one tolerance short | A — small |
| Earliest Retire (a): owned conversions not sized at the solved age | B-owned $118,918, M-wideGap-…-r60-…-NY-none-owned $223,314, D-owned $6,742, M-couple-balanced-r60-…-aca-L0-owned $12,386 | up to 6.5 % | audit gains come from conversion anchors (standard deduction, bracket tops, 0 % LTCG); B-owned ships no conversion at 55–57 / 59–63 | **A — basin**: v2's end-balance refine at the solved age leaves conversion room unused. Not a verifier artefact (moves are contract-clean, lock respected) |
| Earliest Retire (b): pre-tax draw / taxable share sizing | X-fireopt-optimized $42,252, M-wideGap-…-r50-…-hsa $23,824, M-single-…-r55-…-lumpSum $16,758, C-owned $6,842, + smaller | up to 1.6 % | anchors of pre-tax draws to bracket tops (after 59), polish of the taxable share | **A — basin**, same stage |

Earliest Retire: 25 fails, 18 > 0.1 %, 9 > 1 %, 16 > $1K. The primary metric (age) is unaffected; the gap is in the end
balance at the solved age, which G3 uses at equal age.

## Failing runs

| Run | metric | gap | gap % | boundary | v1 gap (pre-fix) | v2−v1 metric | tags |
|---|---|---|---|---|---|---|---|
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | $3,410,518 | $223,314 | 6.548 | — | $42,284 | $-271,888 | matrix,wideGap,tradHeavy,60,70,high,NY,none,25pct,owned |
| B-owned · min-retirement-age | $2,497,921 | $118,918 | 4.761 | ok | $42,980 | $690,843 | golden,owned,single,tradHeavy |
| X-fireopt-optimized · min-retirement-age | $2,684,622 | $42,252 | 1.574 | ok | $67,106 | $-24,566 | export |
| F · max-sustainable-spending | $14,239 | $27,858 | 195.655 | ok | $7,008 | $-1,513 | golden,modeOwned,couple,tradHeavy |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | $3,656,023 | $23,824 | 0.652 | ok | $87,566 | $1,918,829 | matrix,wideGap,tradHeavy,50,62,high,IL,hsa,25pct,modeOwned |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | $2,650,532 | $16,758 | 0.632 | — | $102,098 | $1,580 | matrix,single,tradHeavy,55,70,high,CUSTOM,lumpSum,25pct,modeOwned |
| N · max-sustainable-spending | $15,683 | $15,844 | 101.026 | ok | $8,980 | $6,157 | golden,modeOwned,coupleDeath |
| R-owned · max-sustainable-spending | $106,001 | $12,555 | 11.844 | ok | $16,868 | $90,205 | golden,owned,couple,hsa,aca,early |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | $996,211 | $12,386 | 1.243 | — | $246,012 | $209,692 | matrix,couple,balanced,60,70,mid,NONE,aca,0,owned |
| S · max-sustainable-spending | $123,305 | $7,811 | 6.335 | FEASIBLE 122811.13974879253 | $701 | $22,405 | golden,modeOwned,couple,tips,aca |
| C-owned · min-retirement-age | $33,803 | $6,842 | 20.242 | ok | $77,186 | $-619,455 | golden,owned,couple |
| C · max-sustainable-spending | $22,406 | $6,823 | 30.450 | ok | $8,194 | $8,149 | golden,modeOwned,couple |
| D-owned · min-retirement-age | $2,557,554 | $6,742 | 0.264 | — | $75,396 | $68,655 | golden,owned,single,early,taxableHeavy |
| G · max-sustainable-spending | $7,130 | $6,584 | 92.347 | ok | $12,564 | $-3,210 | golden,modeOwned,couple,CA |
| X-fireopt-optimized · max-sustainable-spending | $189,714 | $6,313 | 3.328 | ok | $12,506 | $-31,070 | export |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | $3,461,648 | $5,589 | 0.161 | — | $14,355 | $645 | matrix,wideGap,taxableHeavy,65,67,high,CUSTOM,aca,25pct,modeOwned |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-sustainable-spending | $500,218 | $5,322 | 1.064 | ok | $3,300 | $-16,025 | matrix,wideGap,taxableHeavy,65,67,high,CUSTOM,aca,25pct,modeOwned |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · max-sustainable-spending | $297,615 | $5,250 | 1.764 | ok | $14,686 | $-26,774 | matrix,coupleDeath,tight,55,70,high,NY,tips,25pct,modeOwned |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $505,055 | $4,821 | 0.955 | ok | $4,859 | $-26,761 | matrix,couple,balanced,55,70,high,CUSTOM,pension,25pct,owned |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $15,783 | $4,139 | 26.223 | ok | $14,643 | $14,517 | matrix,couple,balanced,60,70,mid,NONE,aca,0,owned |
| S-owned · max-sustainable-spending | $114,244 | $4,109 | 3.597 | ok | $1,931 | $24,909 | golden,owned,couple,tips,aca |
| X-fireopt-2026-05-29 · min-retirement-age | $548,486 | $3,408 | 0.621 | ok | $48,072 | $12,702 | export |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | $112,342 | $3,183 | 2.833 | ok | $24,057 | $-2,931 | matrix,couple,tradHeavy,60,67,flat,NY,tips,0,owned |
| F · min-retirement-age | $3,795,356 | $2,984 | 0.079 | ok | $0 | $3,290,766 | golden,modeOwned,couple,tradHeavy |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | $71,276 | $2,964 | 4.158 | ok | $0 | $71,276 | matrix,wideGap,tradHeavy,55,62,mid,IL,aca,25pct,modeOwned |
| A-owned · min-retirement-age | $41,189 | $2,827 | 6.864 | ok | $7,869 | $-1,076 | golden,owned,couple |
| F-owned · max-end-balance | $7,017,670 | $2,668 | 0.038 | — | $41,096 | $54,157 | golden,owned,couple,tradHeavy |
| K-owned · max-end-balance | $1,724,099 | $2,609 | 0.151 | — | $5,175 | $333,370 | golden,owned,wideGap |
| K-owned · max-sustainable-spending | $2,136 | $2,555 | 119.610 | ok | $12,187 | $-11,818 | golden,owned,wideGap |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $13,554 | $2,481 | 18.301 | ok | $3,570 | $4,961 | matrix,couple,tight,65,67,mid,IL,none,0,modeOwned |
| A · max-sustainable-spending | $10,531 | $1,847 | 17.534 | ok | $3,697 | $-11,024 | golden,modeOwned,couple |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | $4,916,090 | $1,817 | 0.037 | — | $81,890 | $-8,114 | matrix,couple,balanced,55,70,high,CUSTOM,pension,25pct,owned |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $375,013 | $1,536 | 0.410 | ok | $2,152 | $22,601 | matrix,single,tradHeavy,retired,70,high,CUSTOM,pension,25pct,owned |
| I · max-sustainable-spending | $17,807 | $1,514 | 8.503 | ok | $2,474 | $11,662 | golden,modeOwned,couple,pension |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-sustainable-spending | $526,347 | $1,376 | 0.261 | ok | $7,200 | $4,180 | matrix,coupleDeath,taxableHeavy,55,62,high,NONE,hsa,25pct,modeOwned |
| X-fireopt-optimized · max-end-balance | $12,801,770 | $1,371 | 0.011 | — | $53,227 | $52,400 | export |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5,194,683 | $1,330 | 0.026 | — | $7,827 | $16,640 | matrix,coupleDeath,taxableHeavy,55,62,high,NONE,hsa,25pct,modeOwned |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-sustainable-spending | $500,123 | $1,178 | 0.235 | ok | $8,598 | $-10,160 | matrix,wideGap,tradHeavy,55,62,mid,IL,aca,25pct,modeOwned |
| R-owned · max-end-balance | $2,145,272 | $1,125 | 0.052 | — | $17,836 | $39,096 | golden,owned,couple,hsa,aca,early |
| G-owned · min-retirement-age | $686,611 | $1,090 | 0.159 | ok | $137,427 | $157,145 | golden,owned,couple,CA |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $17,799 | $1,079 | 6.062 | ok | $19,884 | $4,567 | matrix,single,balanced,50,67,high,NONE,none,0,modeOwned |
| M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned · max-sustainable-spending | $524,816 | $1,062 | 0.202 | ok | $21,194 | $20,104 | matrix,wideGap,rothHeavy,retired,67,high,CA,tips,25pct,modeOwned |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-sustainable-spending | $400,852 | $996 | 0.249 | ok | $9,086 | $48,484 | matrix,single,tradHeavy,55,70,high,CUSTOM,lumpSum,25pct,modeOwned |
| A-owned · max-sustainable-spending | $2,750 | $850 | 30.892 | ok | $3,019 | $-17,053 | golden,owned,couple |
| A · min-retirement-age | $47,118 | $694 | 1.472 | ok | $5,886 | $3,967 | golden,modeOwned,couple |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | $2,311,622 | $691 | 0.030 | — | $42,654 | $42,356 | matrix,coupleDeath,taxableHeavy,55,62,high,NONE,hsa,25pct,modeOwned |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | $185,218 | $680 | 0.367 | ok | $41,043 | $68,121 | matrix,coupleDeath,tight,55,70,high,NY,tips,25pct,modeOwned |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | $107,732 | $614 | 0.570 | ok | $1,916 | $6,675 | matrix,wideGap,rothHeavy,55,70,mid,IL,qcd,25pct,modeOwned |
| S-owned · max-end-balance | $3,260,649 | $596 | 0.018 | — | $8,383 | $10,315 | golden,owned,couple,tips,aca |
| T · max-end-balance | $1,060,009 | $568 | 0.054 | — | $1,955 | $969 | golden,modeOwned,couple,qcd,CA |
| T-owned · max-end-balance | $1,153,436 | $452 | 0.039 | — | $2,665 | $3,852 | golden,owned,couple,qcd,CA |
| A-owned · max-end-balance | $2,301,664 | $356 | 0.015 | — | $6,363 | $8,031 | golden,owned,couple |
| B · min-retirement-age | $2,433,302 | $352 | 0.014 | ok | $94,643 | $780,431 | golden,modeOwned,single,tradHeavy |
| Z65 · min-retirement-age | $598,173 | $348 | 0.058 | — | $8,833 | $8,485 | export,owned,single,flat |
| I-owned · max-sustainable-spending | $20,740 | $326 | 1.571 | ok | $2,528 | $14,234 | golden,owned,couple,pension |
| T · max-sustainable-spending | $17,546 | $319 | 1.820 | ok | $4,950 | $15,660 | golden,modeOwned,couple,qcd,CA |
| M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance | $1,146,315 | $298 | 0.026 | — | $6,485 | $1,641 | matrix,couple,balanced,60,70,flat,IL,lumpSum,0,owned |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-sustainable-spending | $503,793 | $288 | 0.057 | ok | $4,442 | $911 | matrix,wideGap,tradHeavy,50,62,high,IL,hsa,25pct,modeOwned |
| X-fireopt-2026-05-29 · max-sustainable-spending | $370,969 | $274 | 0.074 | ok | $7,567 | $-24,273 | export |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-sustainable-spending | $4,868 | $257 | 5.286 | ok | $697 | $4,309 | matrix,single,tight,retired,67,flat,NONE,pension,0,owned |
| H · min-retirement-age | $235,356 | $204 | 0.087 | ok | $3,610 | $4,303 | golden,modeOwned,coupleDeath |
| K · max-sustainable-spending | $951 | $201 | 21.152 | ok | $1,725 | $-12,511 | golden,modeOwned,wideGap |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | $1,412,291 | $156 | 0.011 | — | $29,809 | $38,019 | matrix,couple,taxableHeavy,60,62,mid,IL,pension,25pct,modeOwned |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $500,684 | $152 | 0.030 | ok | $6,050 | $-9,370 | matrix,wideGap,tradHeavy,60,70,high,NY,none,25pct,owned |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | $124,840 | $145 | 0.116 | ok | $611 | $1,408 | matrix,couple,tight,65,67,mid,IL,none,0,modeOwned |
| T-owned · max-sustainable-spending | $4,868 | $138 | 2.832 | ok | $3,189 | $-13,876 | golden,owned,couple,qcd,CA |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $73,055 | $116 | 0.158 | — | $3,507 | $-16,767 | matrix,wideGap,tradHeavy,55,62,mid,IL,aca,25pct,modeOwned |
| J · max-sustainable-spending | $3,841 | $104 | 2.706 | ok | $4,738 | $-44,755 | golden,modeOwned,couple |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $507,663 | $102 | 0.020 | ok | $3,851 | $-564 | matrix,couple,taxableHeavy,60,62,mid,IL,pension,25pct,modeOwned |

## Decisions (2026-11-28)

- Earliest Retire class A: fix before the Phase 5 exit (P5.8).
- Max Spending G4: boundary only (gates.ts; §8.1 amended).
- Max End 11 and S: recorded; re-checked after P5.8.

## P5.8 — Earliest Retire refine (2026-11-28)

**Cause.** v2's final locked ER solve found the value (B-owned $2,652,535, M-wideGap-…-r60-owned $3,738,896,
X-fireopt-optimized $2,776,076), but its improves are not round-trip-aware: every improved candidate had a round-trip, the
P4.6 proof rule (owned conversions) rejected them, and a raw seed or an un-reimproved normalized candidate shipped.
Mode-owned plans: the reduced `RETIRE_SOLVE` budgets leave the shipped proof short of converged.

**Tried.** (A, your first call) `noRoundTrip` on every ER improve: 11 better, **8 worse** (A-owned −$20.4K,
M-couple-balanced-r55-…-qcd-owned −$37.3K), G4 ER 39/66: not adopted. (B, owned only) clean re-improve of the shipped
proof: 13 better, 0 worse, 47/66, but B-owned and M-wideGap-r60 unchanged: the re-improve broke the *realized* lock
(fallback pre-tax draws before 59), so the result was refused. (B + `holdLock`, owned only): 49/66.

**Shipped (B + `holdLock`, every plan).** Step 7 of `earliestRetire.ts`: one improve of the shipped proof
(`CLEAN_BUDGET` 30K, pre-59 share lock, `holdLock` = no move may make the projection draw pre-tax before 59,
`noRoundTrip` when the optimizer owns conversions); adopted only when it still proves the age and gains > $1.

| ER (66 runs, verifier on) | P5.7 | P5.8 |
|---|---|---|
| G4 | 41/66 | **53/66** |
| gaps > 0.1 % / > 1 % | 18 / 9 | 8 / 3 |
| better / worse at the same age (> $1) | — | 25 / 0 |
| age rose / G-C / G5 | — | 0 / 66/66 / 0 fails |
| G3 vs v1 | 8 triaged (v1 breaks the contract) | same 8, v2 end balance up on 4 |
| G12 (same-status 63) conv. years / TV | 6 / 2.81 (v1 9 / 3.07) | unchanged |
| median seconds (scorecard, workers 2) | 10.6 | 12.1 (per-run v2 / v1 0.38×) |

Full set G4 (amended rule): 207/244 → **219/244**. Remaining ER fails, all ≤ $7,058:

| Run | metric | gap | gap % | P5.7 gap |
|---|---|---|---|---|
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | $3,466,526 | $7,058 | 0.204 | $5,589 |
| C-owned · min-retirement-age | $33,805 | $6,859 | 20.291 | $6,842 |
| F · min-retirement-age | $3,795,356 | $2,984 | 0.079 | $2,984 |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | $113,489 | $1,988 | 1.752 | $3,183 |
| G-owned · min-retirement-age | $686,615 | $1,086 | 0.158 | $1,090 |
| M-wideGap-rothHeavy-r55-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age | $107,980 | $888 | 0.822 | $614 |
| M-coupleDeath-tight-r55-ss70-high-NY-tips-L25pct-modeOwned · min-retirement-age | $185,246 | $839 | 0.453 | $680 |
| A · min-retirement-age | $47,118 | $694 | 1.472 | $694 |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | $2,314,101 | $332 | 0.014 | $691 |
| H · min-retirement-age | $235,356 | $204 | 0.087 | $204 |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age | $1,412,291 | $156 | 0.011 | $156 |
| X-fireopt-2026-05-29 · min-retirement-age | $553,770 | $133 | 0.024 | $3,408 |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · min-retirement-age | $73,624 | $107 | 0.145 | $2,964 |

Residuals accepted 2026-11-28 (your call): the 8 ER runs above (max \$7,058 = 0.20 %; largest % C-owned, 20.3 % of a \$33,805 end balance).

## P5.10 — K-owned Max End: the LP reference (2026-11-28, measured, no code changed)

**Cause.** Stage trace of the default K-owned solve (in process, pinned date): best improved seed `improved:taxable`
$1,724,151 is the LP reference; pass 1 hits the 200-node limit and realizes $1,720,572 (model $1,724,507) → `noGain`,
best pass 0, the LP improve never runs; canonicalize −$52 (round-trip 12, smooth 13), no `capBound`; shipped
$1,724,099. Not budget, not canonicalize, not the pick. The same solve's `improved:pretax` ($1,723,875) as reference:
pass 1 $1,729,353 → p4 $1,729,900 (= the G6 `pretax` start exactly); `improved:roth` → $1,728,684;
`improved:screen:convfill-100800` → no gain. F-owned is **not** this cause: no top-4 reference beats its shipped
$7,017,670 (best $7,016,909); its G6 starts agree (+$17); its $2,668 gap is a local residual.

**Scope.** 41/70 Max End runs where the LP ran stop at pass 1 with `noGain` (`v2-full.json`).

**Replay (option 1, your call): second LP chain from the next-best improved seed on the 41**, continuing only while a
pass beats the solve's best; adopted when the improved result beats the best by > canonicalize's budget. Data:
`experiments/p510-lp-reference-replay.jsonl` (script `…replay.test.ts.txt`). 2 shards, nice 19, 23 min.

| Run | 2nd reference | gain | per pass Δ vs best (s) | verifier gap (P5.7) |
|---|---|---|---|---|
| R-owned | screen:bracketfill-100800 | +$11,356 | p1 +2,796 (18.5), p2 +11,356 (18.0), p3 +11,225 (15.2) | $1,125 |
| K-owned | pretax | +$5,749 | p1 +5,202 (10.1), p2 +5,499, p3 +5,711, p4 +5,749 | $2,609 |
| S-owned | taxable | +$5,748 | p1 +5,620 (13.5), p2 +4,115 | $596 |
| T | split:6/2/0 | +$2,414 | p1 +2,376 (5.9), p2 +1,245 | $568 |
| H-owned | screen:tradfirst | +$1,697 | p1 +1,697 (7.3), p2 +1,697 | $12 |
| J | screen:proportional | +$1,536 | p1 +1,516 (12.0), p2 +1,516 | $221 |
| T-owned | screen:bracketfill-100800 | +$1,526 | p1 +73, p2 +1,071, p3 +343 | $452 |

7/41 gain (total +$30.0K; 6 of 7 already found by pass 1, +$19.3K of it at pass 1 before the LP improve), 33 no gain
(chain 2 stops after one pass), 1 no 2nd reference. Gains exceed the verifier's gap on 6 of 7: the verifier's moves
can't reach these basins either. F-owned, X-fireopt-optimized, M-coupleDeath-…-hsa: no gain.

**D3 projection** (per-run times of `phase4-timing-pool4.md`, chain-2 seconds scaled to that run's LP time; Max End
median v2 / v1 today 0.977×; the middle of the distribution is sparse: … 0.97 0.97 0.98 | 1.02 1.03 1.05 1.14 …):

| Variant | median v2 / v1 | p95 v2 (v1 51.7 s) | breaches |
|---|---|---|---|
| today | 0.977× | 43.1 s | 0 |
| chain 2 sequential, rule as replayed | 1.271× | 52.6 s | 3 (r50-hsa, K-owned, R-owned) |
| chain 2 concurrent (pool), rule as replayed | 1.161× | 45.3 s | 1 (R-owned 73.1 vs cap 64.0) |
| chain 2 concurrent, pass 1 + LP improve only | ≈ 0.98–1.0× (extra wall ≈ improve + max(0, p1 − chain 1)) | ≈ 43 s | 0 |

The extra passes on the 7 winning runs (10–36 s) push ~7 runs across the sparse middle. Pass 1 alone keeps D3 but
leaves K-owned at ≈ $1,729,353 + improve vs the G6 bar $1,729,933 (best start $1,730,106 − $173): likely still short.

### P5.10 option A — built and measured (2026-11-28)

Your call: option A. `SolveOptions.secondReference` (step 4b in `core/solve.ts`): one LP pass from the best improved seed
other than the reference, started before the main chain (on the pool's `passes` runner, HiGHS in pool workers; in
process otherwise); improved with `lpBudget` when it beats the best by > $1; both candidates join only when the improved
one beats the best by > min($250, 0.01 %). Max End's main solve only (baseline, Earliest Retire, Max Spending unchanged).

**Max End full re-run** (verifier on, `--only` 89 runs, workers 2, nice 19, 38 min, in process): 0 errors, **0 worse**
than P5.7, 11 better, 78 identical; G-C 244/244; G1 86/89 (the same 3 triaged); G4 ME 78 → 80/89 (full 219 → 221/244).

| Run | Δ metric | verifier gap P5.7 → now |
|---|---|---|
| S-owned | +$5,815 | $596 → $12 |
| K-owned | +$5,455 | $2,609 → $57 |
| R-owned | +$3,984 | $1,125 → $2,312 |
| T | +$2,388 | $568 → $84 |
| H-owned | +$1,687 | $12 → $0 |
| X-retirement-optimizer-2026-07-31 | +$1,600 | $111 → $433 |
| J | +$1,498 | $221 → $0 |
| T-owned | +$1,421 | $452 → $450 |
| A-owned | +$728 | $356 → $300 |
| X-fireopt-2026-05-29 | +$547 | $273 → $33 |
| C-owned | +$443 | $437 → $0 |

K-owned $1,729,553 vs the G6 bar $1,729,933 (best start $1,730,106 − $173): **G6 still fails by $380** (as predicted
for pass 1 only). Ratchet: K-owned re-recorded (gap $2,609 → $57, cert inversions 2 → 32, as the G6 starts' policies).

**D3, paired pool-4 re-time (Max End, 1 process, alone, `phase3-timing-pool4.md`):** outputs match the scorecard v1
89/89, v2 89/89; v1 median 9.3 s / p95 48.3; v2 16.7 / 43.4; **per-run v2 / v1 median 1.09× → FAIL** (was 0.977× on
2026-11-27); p95 pass; 0 per-case breaches. Cost by group (v2 s vs 2026-11-27, median): LP ran, no gain (59) +0.44 s;
gained (11) +1.13 s; no LP (19) −0.02 s; v1 0.98× of its 2026-11-27 times. The 11 gainers sit in the sparse middle
(their ratio 0.88× → 1.00×), so a ~1 s cost on them moves the median by 11 %: … 1.00 1.05 1.07 1.07 **1.09** 1.09 1.10 1.16 …

## P5.10 D3 — baseline scheduling and close-out (2026-11-28)

**Your call: option 1** (win the time back by scheduling, output unchanged). Measured first (pool 4, 89 Max End runs,
58 with a baseline; scratch study, deleted): today 1.06×; projected median with the baseline solve hidden beside the
main LP stage — (a) whole baseline solve in one pool worker, its seed improves serial there: **0.94×**; (b) main thread as
a pure scheduler over a shared job queue: 0.87×. (a) built (`b4f4614`): `ImproveRunner.solve` (`SolveRunner`, pool worker
1, HiGHS in the worker); `maxEndParallel` starts the baseline solve when step 1's seed improves return, awaits it at step 2,
discards it when the trigger (lifetime conversion > $1,000) is false. In-process `maxEnd` unchanged.
`improvePool.test.ts` `maxEndParallel`: a baseline run and a discarded run equal `maxEnd` (candidates, windows, score,
certificate, evaluations).

**Paired pool-4 re-time (alone, `phase3-timing-pool4.md`):** outputs 89/89 match (v1 and v2); v1 median 9.0 s / p95
48.7; v2 14.4 / 37.4 (was 16.7 / 43.4); **per-run median 1.09× → 1.01×**; 0 breaches; v2 faster on 44/89. The
projection missed by 0.07: the median run (G-owned) is 19.1 s vs v1 19.0; its baseline (3.2 s) is hidden (2.7 s saved),
and the rest of its post-solve tail is the warm improve (0.3 s, needs step 1's best) and certify (0.1 s). Nothing left to
schedule. **Your call: D3 amended for Max End** (median ≤ 1.02×, §0.7 2026-11-28; `gates.ts` `D3_MEDIAN_MAX_END`) → pass.

**Core close-out** (`SCORECARD_V2_VERIFY=1 SCORECARD_V2_STARTS=1 SCORECARD_V2_STABILITY=1`, 35 min, `v2-core.json`):
G4 10 → 11/12 (K-owned gap $2,609 → $57; F-owned $2,668 remains), **G6 11/12** (K-owned starts v1 / even / pretax
+$0.6K / +$0.5K / +$0.3K over the shipped $1,729,553, was +$6.0K; recorded as a §0.5 residual), G7 7 → 8/12
(K-owned distance 0.135 → 0.039, no asymmetry), G5 / G8 / G-C ✅. P5.10 ✅.
