# Phase 1 — crude seeds + audit moves vs v1 + verifier

Generated 2026-11-05 by `src/engine/__study__/phase1/phase1Report.study.test.ts` from `scorecard/v1-full.json` and `scorecard/crude-full.json` (redesign-plan §5).

**Crude** = fixed seeds (taxable-, pre-tax-, Roth-first; no conversions), each improved by `auditPolicy` at its default configuration; outer goals by v1-style loops (`src/engine/__scorecard__/crude/`).
**v1 + verifier** = Max End: v1 metric + verifier gap. Max Spending: v1 spend, or spend + tolerance when the verifier funds it. Earliest Retire: v1 age, or age − 1 when the verifier funds it (then the verifier's end value at that age); otherwise v1 metric + gap at equal age.

Ties: Max End and Earliest Retire metrics within $100; Max Spending within one bisection tolerance (max($500, 0.25%)), the grid both searches stop on. Earliest Retire compares age first.

## §5 threshold

| Measure | Runs | At or above v1 + verifier − $100 | Share | Threshold |
|---|---|---|---|---|
| All runs (spend within one tolerance) | 244 | 158 | 64.8% | ≥ 95% |
| All runs (spend strictly within $100) | 244 | 122 | 50.0% | |
| Excluding v1 runs that ship pre-59 pre-tax draws | 235 | 155 | 66.0% | |
| Max End | 89 | 51 | 57.3% | |
| Max Spending | 89 | 66 | 74.2% | |
| Earliest Retire | 66 | 41 | 62.1% | |

## Wins / ties / losses per goal

| Goal | Runs | Wins | Ties | Losses | Errors | Median Δ vs v1 + verifier | Median Δ vs v1 alone |
|---|---|---|---|---|---|---|---|
| Max End | 89 | 13 | 38 | 38 | 0 | −$0.0K | $0.0K |
| Max Spending | 89 | 3 | 63 | 23 | 0 | −$0.2K | −$0.2K |
| Earliest Retire | 66 | 19 | 22 | 25 | 0 | 0 yr | 0 yr |

## Budget-capped vs converged (crude)

A run is *capped* when at least one seed's audit in the final solve stopped on its 20K-evaluation budget or round cap instead of converging. Losses concentrated in capped runs point at budget, not at a missing move.

| Group | Runs | Losses | Loss rate |
|---|---|---|---|
| capped | 76 | 40 | 52.6% |
| converged | 168 | 46 | 27.4% |

## Losses, largest first

### Max End (38)

| Run | v1 | v1 + verifier | Crude | Δ | Capped | Note |
|---|---|---|---|---|---|---|
| R-owned · max-end-balance | $2106.2K | $2124.0K | $2062.2K | −$61.8K | yes |  |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5178.0K | $5185.9K | $5145.7K | −$40.1K | yes |  |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $89.8K | $93.3K | $61.0K | −$32.4K |  |  |
| X-fireopt-optimized · max-end-balance | $12749.4K | $12802.6K | $12774.4K | −$28.2K | yes |  |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6591.7K | $6619.8K | $6596.0K | −$23.8K |  |  |
| S-owned · max-end-balance | $3250.3K | $3258.7K | $3236.5K | −$22.2K | yes |  |
| K-owned · max-end-balance | $1390.7K | $1395.9K | $1383.5K | −$12.4K | yes |  |
| J-owned · max-end-balance | $11596.7K | $11622.3K | $11610.5K | −$11.8K | yes |  |
| I · max-end-balance | $2393.2K | $2394.0K | $2384.3K | −$9.7K |  |  |
| N-owned · max-end-balance | $1372.6K | $1377.2K | $1368.5K | −$8.7K | yes |  |
| H · max-end-balance | $2825.6K | $2826.6K | $2819.0K | −$7.7K |  |  |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2034.4K | $2050.7K | $2044.2K | −$6.5K |  |  |
| G-owned · max-end-balance | $6137.5K | $6139.5K | $6133.5K | −$6.1K | yes |  |
| C · max-end-balance | $5430.3K | $5430.4K | $5424.7K | −$5.7K | yes |  |
| G · max-end-balance | $6122.1K | $6135.8K | $6130.6K | −$5.1K |  |  |
| T · max-end-balance | $1059.0K | $1061.0K | $1056.4K | −$4.6K |  |  |
| Q-owned · max-end-balance | $3185.6K | $3191.1K | $3186.6K | −$4.5K |  |  |
| A · max-end-balance | $2288.4K | $2290.2K | $2285.9K | −$4.3K |  |  |
| J · max-end-balance | $11404.1K | $11408.1K | $11404.1K | −$4.0K | yes |  |
| A-owned · max-end-balance | $2293.6K | $2300.0K | $2296.2K | −$3.8K |  |  |
| O · max-end-balance | $4397.0K | $4397.7K | $4394.6K | −$3.1K | yes |  |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4345.6K | $4347.8K | $4345.2K | −$2.6K | yes |  |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1305.3K | $1305.3K | $1303.3K | −$2.0K |  |  |
| Z65 · max-end-balance | $1132.7K | $1134.5K | $1132.6K | −$1.9K |  |  |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $591.1K | $592.1K | $590.6K | −$1.5K | yes |  |
| T-owned · max-end-balance | $1149.6K | $1152.2K | $1150.9K | −$1.4K | yes |  |
| B-owned · max-end-balance | $5643.4K | $5679.4K | $5678.2K | −$1.2K |  |  |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6291.6K | $6297.7K | $6296.7K | −$1.1K | yes |  |
| K · max-end-balance | $1314.8K | $1315.4K | $1314.5K | −$0.9K |  |  |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1217.0K | $1224.4K | $1223.7K | −$0.7K | yes |  |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1990.5K | $1991.3K | $1990.8K | −$0.5K | yes |  |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $952.0K | $955.4K | $955.0K | −$0.3K |  |  |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6018.9K | $6026.8K | $6026.5K | −$0.3K | yes |  |
| S · max-end-balance | $3023.7K | $3024.8K | $3024.5K | −$0.3K |  |  |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-end-balance | $911.8K | $912.9K | $912.5K | −$0.3K | yes |  |
| N · max-end-balance | $1268.7K | $1271.4K | $1271.2K | −$0.2K | yes |  |
| M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance | $1636.1K | $1638.2K | $1638.0K | −$0.2K |  |  |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance | $7902.5K | $7907.7K | $7907.6K | −$0.1K | yes |  |

### Max Spending (23)

| Run | v1 | v1 + verifier | Crude | Δ | Capped | Note |
|---|---|---|---|---|---|---|
| R · max-sustainable-spending | $108.2K | $108.2K | $106.6K | −$1.6K |  |  |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $180.9K | $180.9K | $179.3K | −$1.5K |  |  |
| G · max-sustainable-spending | $234.8K | $234.8K | $233.3K | −$1.4K |  |  |
| Z65 · max-sustainable-spending | $150.1K | $150.1K | $148.8K | −$1.3K |  |  |
| J-owned · max-sustainable-spending | $254.8K | $254.8K | $253.5K | −$1.2K |  |  |
| R-owned · max-sustainable-spending | $108.6K | $108.6K | $107.5K | −$1.2K |  |  |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-sustainable-spending | $116.6K | $116.6K | $115.4K | −$1.2K |  |  |
| M-wideGap-balanced-r50-ssnone-mid-NY-pension-L0-owned · max-sustainable-spending | $77.9K | $77.9K | $76.9K | −$1.0K | yes |  |
| S-owned · max-sustainable-spending | $123.5K | $123.5K | $122.6K | −$1.0K |  |  |
| N-owned · max-sustainable-spending | $120.8K | $120.8K | $119.9K | −$0.9K |  |  |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending | $130.8K | $130.8K | $129.9K | −$0.8K |  |  |
| H · max-sustainable-spending | $191.8K | $191.8K | $191.1K | −$0.8K |  |  |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · max-sustainable-spending | $108.8K | $108.8K | $108.1K | −$0.7K |  |  |
| F · max-sustainable-spending | $252.7K | $252.7K | $252.0K | −$0.7K |  |  |
| M-owned · max-sustainable-spending | $122.7K | $122.7K | $122.1K | −$0.7K |  |  |
| L-owned · max-sustainable-spending | $129.0K | $129.0K | $128.4K | −$0.6K |  |  |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.6K | $101.6K | $101.0K | −$0.6K |  |  |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.4K | $127.4K | $126.8K | −$0.6K | yes |  |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · max-sustainable-spending | $143.7K | $143.7K | $143.1K | −$0.6K | yes |  |
| O-owned · max-sustainable-spending | $211.5K | $211.5K | $210.9K | −$0.6K |  |  |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K | $84.9K | $84.4K | −$0.6K |  |  |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128.5K | $128.5K | $127.9K | −$0.6K |  |  |
| M-single-tight-rretired-ssnone-mid-NY-aca-L0-owned · max-sustainable-spending | $35.3K | $35.3K | $34.7K | −$0.5K |  |  |

### Earliest Retire (25)

| Run | v1 | v1 + verifier | Crude | Δ | Capped | Note |
|---|---|---|---|---|---|---|
| F · min-retirement-age | 54 | 54 | 59 | +5 yr |  | v1 ships pre-59 pre-tax |
| F-owned · min-retirement-age | 54 | 54 | 58 | +4 yr | yes | v1 ships pre-59 pre-tax |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | 45 | 45 | 49 | +4 yr | yes | v1 ships pre-59 pre-tax |
| B · min-retirement-age | 53 | 53 | 55 | +2 yr | yes | v1 ships pre-59 pre-tax |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | 56 | 55 | 56 | +1 yr | yes | verifier funds v1 age − 1 |
| A · min-retirement-age | 61 | 61 | 62 | +1 yr | yes |  |
| A-owned · min-retirement-age | 61 | 61 | 62 | +1 yr | yes |  |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | 50 | 50 | 50 | −$104.7K at equal age | yes | v1 ships pre-59 pre-tax |
| X-retirement-optimizer-2026-07-31 · min-retirement-age | 56 | 56 | 56 | −$46.9K at equal age |  |  |
| I-owned · min-retirement-age | 61 | 61 | 61 | −$46.6K at equal age |  |  |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | 50 | 50 | 50 | −$46.2K at equal age | yes |  |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | 60 | 60 | 60 | −$41.2K at equal age | yes |  |
| J-owned · min-retirement-age | 52 | 52 | 52 | −$30.2K at equal age | yes |  |
| I · min-retirement-age | 61 | 61 | 61 | −$14.8K at equal age | yes |  |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | 55 | 55 | 55 | −$12.3K at equal age | yes |  |
| H-owned · min-retirement-age | 60 | 60 | 60 | −$8.6K at equal age |  |  |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | 61 | 61 | 61 | −$5.4K at equal age |  |  |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · min-retirement-age | 50 | 50 | 50 | −$4.3K at equal age |  |  |
| H · min-retirement-age | 60 | 60 | 60 | −$3.8K at equal age |  |  |
| K-owned · min-retirement-age | 58 | 58 | 58 | −$3.7K at equal age | yes |  |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | 50 | 50 | 50 | −$3.4K at equal age | yes |  |
| D-owned · min-retirement-age | 41 | 41 | 41 | −$2.5K at equal age |  |  |
| B-owned · min-retirement-age | 53 | 53 | 53 | −$1.3K at equal age | yes | v1 ships pre-59 pre-tax |
| K · min-retirement-age | 58 | 58 | 58 | −$0.5K at equal age |  |  |
| O · min-retirement-age | 58 | 58 | 58 | −$0.3K at equal age | yes |  |

## Loss rate per tag

Golden and export tags are mapped onto the matrix dimensions. Overall rate for reference: 35.2%. Tags with a loss rate ≥ 2× overall and at least 3 losses are marked ◆.

| Tag | Runs | Losses | Rate | Max End | Max Spending | Earliest Retire |
|---|---|---|---|---|---|---|
| assets=balanced | 32 | 13 | 40.6% | 5/11 | 5/11 | 3/10 |
| assets=rothHeavy | 32 | 4 | 12.5% | 3/12 | 1/12 | 0/8 |
| assets=taxableHeavy | 25 | 6 | 24.0% | 2/9 | 1/9 | 3/7 |
| assets=tight | 28 | 5 | 17.9% | 2/10 | 2/10 | 1/8 |
| assets=tradHeavy | 35 | 13 | 37.1% | 4/12 | 2/12 | 7/11 |
| conversions=modeOwned | 117 | 42 | 35.9% | 21/42 | 9/42 | 12/33 |
| conversions=owned | 118 | 41 | 34.7% | 16/44 | 13/44 | 12/30 |
| feature=aca | 25 | 13 | 52.0% | 6/10 | 5/10 | 2/5 |
| feature=hsa | 21 | 11 | 52.4% | 5/8 | 4/8 | 2/5 |
| feature=lumpSum | 17 | 2 | 11.8% | 1/6 | 0/6 | 1/5 |
| feature=none | 16 | 5 | 31.3% | 1/6 | 3/6 | 1/4 |
| feature=pension | 31 | 13 | 41.9% | 6/11 | 3/11 | 4/9 |
| feature=qcd | 28 | 6 | 21.4% | 5/11 | 0/11 | 1/6 |
| feature=tips | 20 | 5 | 25.0% | 2/8 | 2/8 | 1/4 |
| household=couple | 102 | 45 | 44.1% | 21/37 | 11/37 | 13/28 |
| household=coupleDeath | 40 | 12 | 30.0% | 5/15 | 4/15 | 3/10 |
| household=single | 45 | 11 | 24.4% | 4/17 | 3/17 | 4/11 |
| household=wideGap | 42 | 15 | 35.7% | 7/15 | 4/15 | 4/12 |
| legacy=0 | 41 | 14 | 34.1% | 4/15 | 7/15 | 3/11 |
| legacy=25pct | 81 | 20 | 24.7% | 11/29 | 3/29 | 6/23 |
| retireAge=50 | 24 | 5 | 20.8% | 1/8 | 3/8 | 1/8 |
| retireAge=55 | 30 | 9 | 30.0% | 5/10 | 0/10 | 4/10 |
| retireAge=60 | 24 | 8 | 33.3% | 3/8 | 3/8 | 2/8 |
| retireAge=65 | 24 | 8 | 33.3% | 4/8 | 2/8 | 2/8 |
| retireAge=early | 10 | 4 | 40.0% | 1/4 | 2/4 | 1/2 |
| retireAge=retired | 20 | 4 | 20.0% | 2/10 | 2/10 | 0/0 |
| returns=flat | 43 | 5 | 11.6% | 3/16 | 1/16 | 1/11 |
| returns=high | 39 | 14 | 35.9% | 6/14 | 2/14 | 6/11 |
| returns=mid | 45 | 17 | 37.8% | 7/16 | 8/16 | 2/13 |
| source=export | 14 | 5 | 35.7% | 2/5 | 2/5 | 1/4 |
| source=golden | 108 | 47 | 43.5% | 21/40 | 11/40 | 15/28 |
| source=matrix | 122 | 34 | 27.9% | 15/44 | 10/44 | 9/34 |
| ss=62 | 29 | 9 | 31.0% | 4/10 | 2/10 | 3/9 |
| ss=67 | 32 | 11 | 34.4% | 5/12 | 3/12 | 3/8 |
| ss=70 | 34 | 11 | 32.4% | 5/12 | 3/12 | 3/10 |
| ss=none | 27 | 3 | 11.1% | 1/10 | 2/10 | 0/7 |
| state=CA | 32 | 7 | 21.9% | 6/12 | 1/12 | 0/8 |
| state=CUSTOM | 24 | 11 | 45.8% | 5/9 | 2/9 | 4/6 |
| state=IL | 32 | 8 | 25.0% | 4/11 | 2/11 | 2/10 |
| state=NONE | 22 | 7 | 31.8% | 3/8 | 2/8 | 2/6 |
| state=NY | 26 | 7 | 26.9% | 2/10 | 4/10 | 1/6 |

## Context: verifier gap, contracts, runtime

| Engine | Goal | G4 fails (gap > max($100, 0.01%)) | Median gap | Max gap | Contract failures | Median s/run | Total h |
|---|---|---|---|---|---|---|---|
| v1 | Max End | 58/89 | $1.0K | $53.2K | 0 | 19.5 | 1.74 |
| v1 | Max Spending | 82/89 | $3.2K | $45.2K | round-trip-conversion 45 | 35.7 | 1.63 |
| v1 | Earliest Retire | 47/66 | $5.1K | $246.0K | round-trip-conversion 23, pre-59-pre-tax 9 | 23.8 | 3.51 |
| crude | Max End | 13/31 | $0.1K | $12.9K | round-trip-conversion 31 | 3.9 | 0.14 |
| crude | Max Spending | 19/28 | $0.6K | $40.4K | round-trip-conversion 45 | 22.5 | 0.70 |
| crude | Earliest Retire | 17/24 | $0.8K | $96.9K | round-trip-conversion 23 | 12.2 | 0.37 |

Crude runs score without stability re-runs or a verifier of their own (Phase 1 decides on quality only); runs scored before that change keep their verifier result, so crude gap columns cover only those. Runtime is engine time for the base run only. Crude has no round-trip collapse or adoption guard, so `round-trip-conversion` failures are expected and are not a Phase 1 criterion.

