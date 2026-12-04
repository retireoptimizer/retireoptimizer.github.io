# Phase 1, P1.3 — crude+ (wider seeds, 3× budget) on crude's losing runs

Generated 2026-11-05 by `src/engine/__study__/phase1/phase1Report.study.test.ts` from `scorecard/v1-full.json`, `crude-full.json` and `crudeplus-full.json` (redesign-plan §0.7, 2026-11-05).

**Crude+** = crude's 3 seeds plus v1's screens as seeds (4 ordering presets, bracketfill at the 12% and 22% tops; owned conversions: taxable-first with bracket-fill conversions to the 12%, 22% and 24% tops), audit budget 60K per seed. Re-scored only on the 86 runs crude lost; the other runs keep crude's record (crude+ adds seeds, so it is not expected to lose them). Reference and ties as in `phase1-results.md`.

## §5 threshold (crude+ on losses, crude elsewhere)

| Scope | Crude | Crude+ | Threshold |
|---|---|---|---|
| All runs | 158/244 = 64.8% | 186/244 = 76.2% | ≥ 95% |
| Excluding v1 runs that ship pre-59 pre-tax draws | 155/235 = 66.0% | 183/235 = 77.9% | |
| Max End | 51/89 = 57.3% | 62/89 = 69.7% | |
| Max Spending | 66/89 = 74.2% | 76/89 = 85.4% | |
| Earliest Retire | 41/66 = 62.1% | 48/66 = 72.7% | |

## Re-scored runs per goal

| Goal | Re-scored | Now at threshold | Still losing | Crude+ worse than crude | Median s/run (crude+) |
|---|---|---|---|---|---|
| Max End | 38 | 11 | 27 | 0 | 18.1 |
| Max Spending | 23 | 10 | 13 | 0 | 45.7 |
| Earliest Retire | 25 | 7 | 18 | 0 | 34.8 |

## Remaining losses, largest first

| Run | v1 + verifier | Crude Δ | Crude+ Δ | Crude+ capped | Note |
|---|---|---|---|---|---|
| F · min-retirement-age | 54 | +5 yr | +5 yr |  | v1 ships pre-59 pre-tax |
| B · min-retirement-age | 53 | +2 yr | +2 yr | yes | v1 ships pre-59 pre-tax |
| F-owned · min-retirement-age | 54 | +4 yr | +2 yr |  | v1 ships pre-59 pre-tax |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | 45 | +4 yr | +2 yr |  | v1 ships pre-59 pre-tax |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | 55 | +1 yr | +1 yr | yes | verifier funds v1 age − 1 |
| A · min-retirement-age | 61 | +1 yr | +1 yr | yes |  |
| A-owned · min-retirement-age | 61 | +1 yr | +1 yr | yes |  |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · min-retirement-age | 50 | −$104.7K at equal age | −$104.7K at equal age | yes | v1 ships pre-59 pre-tax |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · min-retirement-age | 60 | −$41.2K at equal age | −$41.2K at equal age | yes |  |
| M-coupleDeath-taxableHeavy-r55-ss62-high-NONE-hsa-L25pct-modeOwned · max-end-balance | $5185.9K | −$40.1K | −$33.5K | yes |  |
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $93.3K | −$32.4K | −$32.4K |  |  |
| J-owned · min-retirement-age | 52 | −$30.2K at equal age | −$30.2K at equal age | yes |  |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · max-end-balance | $6619.8K | −$23.8K | −$23.8K |  |  |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age | 50 | −$46.2K at equal age | −$18.0K at equal age | yes |  |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age | 55 | −$12.3K at equal age | −$11.5K at equal age | yes |  |
| H-owned · min-retirement-age | 60 | −$8.6K at equal age | −$8.6K at equal age |  |  |
| J-owned · max-end-balance | $11622.3K | −$11.8K | −$6.5K | yes |  |
| C · max-end-balance | $5430.4K | −$5.7K | −$5.4K | yes |  |
| G · max-end-balance | $6135.8K | −$5.1K | −$4.9K |  |  |
| Q-owned · max-end-balance | $3191.1K | −$4.5K | −$4.5K |  |  |
| A · max-end-balance | $2290.2K | −$4.3K | −$4.3K |  |  |
| J · max-end-balance | $11408.1K | −$4.0K | −$4.0K | yes |  |
| T · max-end-balance | $1061.0K | −$4.6K | −$4.0K |  |  |
| K-owned · max-end-balance | $1395.9K | −$12.4K | −$3.9K | yes |  |
| H · min-retirement-age | 60 | −$3.8K at equal age | −$3.8K at equal age |  |  |
| S-owned · max-end-balance | $3258.7K | −$22.2K | −$3.1K | yes |  |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance | $2050.7K | −$6.5K | −$3.1K |  |  |
| O · max-end-balance | $4397.7K | −$3.1K | −$3.1K | yes |  |
| A-owned · max-end-balance | $2300.0K | −$3.8K | −$2.5K |  |  |
| K-owned · min-retirement-age | 58 | −$3.7K at equal age | −$2.1K at equal age | yes |  |
| X-fireopt-optimized · max-end-balance | $12802.6K | −$28.2K | −$2.0K | yes |  |
| X-retirement-optimizer-2026-07-31 · max-sustainable-spending | $180.9K | −$1.5K | −$1.5K |  |  |
| G · max-sustainable-spending | $234.8K | −$1.4K | −$1.4K |  |  |
| M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned · max-end-balance | $592.1K | −$1.5K | −$1.3K | yes |  |
| B-owned · min-retirement-age | 53 | −$1.3K at equal age | −$1.3K at equal age | yes | v1 ships pre-59 pre-tax |
| J-owned · max-sustainable-spending | $254.8K | −$1.2K | −$1.2K |  |  |
| M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned · min-retirement-age | 61 | −$5.4K at equal age | −$1.1K at equal age | yes |  |
| M-wideGap-taxableHeavy-r65-ss67-high-CUSTOM-aca-L25pct-modeOwned · max-end-balance | $6297.7K | −$1.1K | −$1.1K | yes |  |
| S-owned · max-sustainable-spending | $123.5K | −$1.0K | −$1.0K |  |  |
| N-owned · max-sustainable-spending | $120.8K | −$0.9K | −$0.9K |  |  |
| K · max-end-balance | $1315.4K | −$0.9K | −$0.9K |  |  |
| H · max-sustainable-spending | $191.8K | −$0.8K | −$0.8K |  |  |
| F · max-sustainable-spending | $252.7K | −$0.7K | −$0.7K |  |  |
| M-owned · max-sustainable-spending | $122.7K | −$0.7K | −$0.7K |  |  |
| L-owned · max-sustainable-spending | $129.0K | −$0.6K | −$0.6K |  |  |
| M-single-balanced-r50-ss67-high-NONE-none-L0-modeOwned · max-sustainable-spending | $101.6K | −$0.6K | −$0.6K |  |  |
| M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending | $127.4K | −$0.6K | −$0.6K | yes |  |
| O-owned · max-sustainable-spending | $211.5K | −$0.6K | −$0.6K |  |  |
| M-wideGap-balanced-r50-ss62-mid-CUSTOM-tips-L0-modeOwned · max-sustainable-spending | $84.9K | −$0.6K | −$0.6K |  |  |
| K · min-retirement-age | 58 | −$0.5K at equal age | −$0.5K at equal age |  |  |
| M-single-tradHeavy-r55-ss70-high-CUSTOM-lumpSum-L25pct-modeOwned · max-end-balance | $4347.8K | −$2.6K | −$0.5K | yes |  |
| T-owned · max-end-balance | $1152.2K | −$1.4K | −$0.3K | yes |  |
| M-wideGap-rothHeavy-rretired-ss70-mid-CUSTOM-hsa-L0-owned · max-end-balance | $1224.4K | −$0.7K | −$0.3K | yes |  |
| M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance | $6026.8K | −$0.3K | −$0.3K |  |  |
| Z65 · max-end-balance | $1134.5K | −$1.9K | −$0.3K |  |  |
| M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned · max-end-balance | $955.4K | −$0.3K | −$0.3K |  |  |
| M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance | $1991.3K | −$0.5K | −$0.3K | yes |  |
| S · max-end-balance | $3024.8K | −$0.3K | −$0.2K |  |  |

Crude+ capped (an audit hit 60K) on 41/86 re-scored runs; 27 of them still lose.

