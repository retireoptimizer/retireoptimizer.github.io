# UAT sign-off (redesign-plan §9.3–9.4, P6.4 / P6.5)

One row per persona × goal. Checklists and files: [README.md](README.md). Metric = goal headline (ME end balance,
MS spending, ER age; today's $). Δ = v2 − v1 (ER: earlier is better). Times are browser wall time from the compare panel
on the RC build (P6.4 fills them; one warm-up v2 run first, v1 then v2 back to back). Check = the persona's checklist
line on the v2 result: pass / fail / accepted (with note). The release candidate proceeds only when every row passes or
has an accepted note.

Machine: your Mac (8 cores → browser pool 4), Claude desktop browser pane (Chrome 152) · Build: RC (`VITE_RELEASE_CANDIDATE=1 vite build`, `vite preview`) at `0f7bb94` · Date: 2026-11-29 · Warm-up: U1 ME on v2, 18.5 s · Method: `__fireoptEngine().optimize(optimizerView(import(file)), goal, { useNelderMead, thorough, engine })` = the compare panel's run; v1 then v2 back to back; nothing else heavy running. Details: [phase6/p6.4-browser-timing.md](../phase6/p6.4-browser-timing.md)

| # | Goal | v1 metric | v2 metric | Δ | v1 s | v2 s | v2 / v1 | Check | Notes |
|---|---|---|---|---|---|---|---|---|---|
| U1 | ME | $1,132,714 | $1,134,733 | +$2,019 (better) | 5.4 | 17.8 | 3.32 | pass | You, 2026-11-29 |
| U1 | MS | $150,068 | $150,602 | +$534 (better) | 10.8 | 13.8 | 1.27 | pass | You, 2026-11-29 |
| U1 | ER | 58 | 58 | +0 yr (better) | 12.5 | 1.7 | 0.13 | pass | You, 2026-11-29. End $598,500 (v1 $589,688). Age 58: conversion $70,500, no pre-tax draw, taxable $54,400 (12% room filled; v1 left it empty). Verifier gap $20 (0.003%); LP bound +$22. Later 12%-bracket years are SS-taxation years (effective 22.2%), not cheaper |
| U2 | ME | $2,034,365 | $2,050,807 | +$16,442 (better) | 15.4 | 28.4 | 1.85 | pass | You, 2026-11-29. ACA MAGI flat $28,591 (132% FPL) every ACA year: $0 premium, no conversions (v1 pays $1.1–2.5K in 5 years) |
| U2 | MS | $128,493 | $127,809 | −$684 (worse) | 16.5 | 7.6 | 0.46 | pass | You, 2026-11-29. −$684 = G2 triaged (v1 round-trip conversion, ages 67–92; §0.5); same as Node. Conversions at 60–62 ($16.5K/$16.4K/$13.9K) stop at 99.9% of 400% FPL; subsidy kept |
| U2 | ER | 55 | 55 | +0 yr (better) | 22.7 | 4.3 | 0.19 | pass | You, 2026-11-29. End +$150,067. v2 MAGI 126–132% FPL, $0 premium, no conversions; v1 drops below 100% FPL at 56–57 and pays $36K premium each year. Note: 100–133% FPL = $0 premium is the engine's Medicaid-range model (`aca.ts`) |
| U3 | ME | $6,963,513 | $7,020,846 | +$57,334 (better) | 10.9 | 15.0 | 1.38 | pass | You, 2026-11-29. Conversions 65–90; taxable flat $252K at 65–74 (22% filled, into 24%); RMD years 24% (one $1 over the single 24% top in B's last year, RMD-forced). Known G4 residual $2,668 (0.038%, §0.4). Checklist "lower than today" n/a: no wages, today = 0% bracket; RMD years at the conversion years' rate |
| U3 | MS | $252,686 | $253,385 | +$699 (better) | 22.8 | 4.7 | 0.20 | pass | You, 2026-11-29. 10 conversion years at $394.5–396.6K taxable (24% top $403.6K); RMD years all 24% |
| U3 | ER | 54 | 59 | +5 yr (worse) | 54.4 | 5.7 | 0.10 | pass | You, 2026-11-29. G3 triaged: v1's age 54 breaks the contract (pre-59 pre-tax / round-trip), §0.4; Node identical. v2 conversions at 59–62 land exactly at the 22% top ($211.4K); RMD years 22% |
| U4 | ME | $5,643,367 | $5,687,350 | +$43,983 (better) | 11.7 | 43.5 | 3.72 | pass | You, 2026-11-29. Measured rates (v2 `measureRates`, $1K probe): no v2 year with down ≥ 40% (max 31.6%); v2 lands every year just under an IRMAA tier top. v1 parks 67 / 70 over an IRMAA tier (down 205%) and 86 over another (137%) |
| U4 | MS | $171,071 | $171,507 | +$436 (better) | 18.8 | 10.6 | 0.56 | pass | You, 2026-11-29. No year with down ≥ 40% on either engine (v2 max 31.6%) |
| U4 | ER | 53 | 55 | +2 yr (worse) | 67.1 | 5.2 | 0.08 | pass | You, 2026-11-29. G3 triaged: v1's age 53 breaks the contract, §0.4; Node identical. v2 no year with down ≥ 40% (max 28.2%). Age 58 converts nothing (0% room unused): probed, forced by the contract (taxable exhausted, pre-tax locked before 59½, so Roth funds 58 and a conversion would be a round-trip) |
| U5 | ME | $2,825,636 | $2,846,592 | +$20,957 (better) | 10.4 | 13.9 | 1.34 | pass | You, 2026-11-29. All conversions in MFJ years ($345K Node / $291K browser, ages 65–77; 71–77 filled to the MFJ 22% top, $193.4K taxable); none after B's death; single years 78–92 at 22% from RMDs alone. Measured 28.2% in conversion years = 22% grossed up for tax paid from pre-tax (22 / 0.78), not an inversion. Verifier gap $0. v1 converts nothing. Browser ≠ Node by −$61 (last-ULP `Math.pow`/`exp`/`log` differences, §0.5) |
| U5 | MS | $191,834 | $192,329 | +$495 (better) | 16.7 | 7.2 | 0.43 | pass | You, 2026-11-29. v2 conversions only in MFJ years ($88K Node / $100K browser), $0 after the death; v1 converts $278K single-filer, incl. 91–92 in the 32% bracket (measured 38%). Verifier gap $9 Node / $0 browser; +$500 infeasible on both. Node spend $192,285 (browser +$44, §0.5) |
| U5 | ER | 60 | 60 | +0 yr (better) | 19.6 | 4.9 | 0.25 | pass | You, 2026-11-29. End $246,742 (v1 $243,058). Conversions only in MFJ years ($329K Node / $286K browser; v1 $812K); single years measured 19–22% vs 22% at the conversions; verifier gap $15 Node / $18 browser (≤ 0.007%) |
| U6 | ME | $3,185,623 | $3,198,613 | +$12,989 (better) | 4.4 | 30.7 | 7.05 | pass | You, 2026-11-29. No IRMAA on either engine (MAGI ≥ $8.5K under tier 1 every year; QCDs keep giving out of MAGI), so the tier edge is evidenced by U4, not U6. v2 ME fills the MFJ 12% top ($100.8K taxable) at 85–92 and the single 12% top ($50.4K) at 93–95; verifier $0 (v1 $5,489). QCDs equal ($660K) |
| U6 | MS | $221,575 | $221,814 | +$239 (better) | 12.1 | 9.6 | 0.80 | pass | You, 2026-11-29. No IRMAA on either engine; closest v2 approach $8.5K under tier 1 at A 92 (lookback MFJ, threshold indexed to the surcharge year); no probe ≫ 1. Verifier $3, +$500 infeasible. QCDs scale with spend ($1,220K vs $1,219K) |
| U7 | ME | $5,996,311 | $6,015,501 | +$19,191 (better) | 26.7 | 24.2 | 0.91 | pass | You, 2026-11-29. Stacked taxable (ordinary taxable + LTCG) $49.4–50.7K at 45–69 and flat $49.5K at 70–88 = the single 0% LTCG top ($49,450); fed tax $0–4K. v1 creeps to $51–58K at 47–64 (gains at 15%). Verifier $103 (v1 $17,910). No sell-and-rebuy lever in the engine: harvest = taxable draws filling the 0% band |
| U7 | MS | $93,664 | $93,826 | +$162 (better) | 25.3 | 11.4 | 0.45 | pass | You, 2026-11-29. Browser: leftover $3.9K; stacked taxable at the 0% top ($49.4–49.5K) in 35 of 41 years (52–92); 45–50 realize $76–83K (all spending from taxable before 51; v1 the same); verifier $6, +$500 infeasible. Node v2 lands in a worse basin ($93,467, −$197 vs v1, $60K stranded): runtime numerics, browser policy feasible in Node (§0.5) |
| U7 | ER | 41 | 41 | +0 yr (better) | 16.8 | 2.2 | 0.13 | pass | You, 2026-11-29. End $2.56M (v1 $2.36M). Stacked taxable $44.7–52.1K at 41–58, fed ≤ $400; 0 inversions; verifier $0 |
| U8 | ME | $0 | $0 | +$0 (equal) | 3.4 | 0.6 | 0.19 | | Tight plan: both end at $0 |
| U8 | MS | $98,819 | $99,245 | +$425 (better) | 13.0 | 7.1 | 0.54 | |  |
| U8 | ER | 62 | 62 | +0 yr (equal) | 1.5 | 0.7 | 0.49 | |  |
| U9 | ME | $6,797,080 | $6,807,182 | +$10,102 (better) | 18.4 | 33.8 | 1.84 | |  |
| U9 | MS | $143,740 | $143,874 | +$134 (better) | 33.5 | 15.6 | 0.46 | |  |
| U9 | ER | 55 | 55 | +0 yr (worse) | 43.0 | 17.3 | 0.40 | | Same age, end balance −$48.6K: G3 triaged (Node −$47.8K) |
| U10 | ME | $5,430,276 | $5,430,629 | +$352 (better) | 2.4 | 13.5 | 5.64 | |  |
| U10 | MS | $227,731 | $227,470 | −$261 (worse) | 3.5 | 13.0 | 3.68 | | −$261, within the G2 tolerance ($500) |
| U10 | ER | 57 | 57 | +0 yr (better) | 7.0 | 4.5 | 0.65 | |  |
| U11a | ME | $1,962,361 | $1,965,448 | +$3,087 (better) | 2.0 | 19.4 | 9.75 | |  |
| U11a | MS | $108,185 | $108,540 | +$355 (better) | 4.7 | 21.1 | 4.52 | |  |
| U11b | ME | $3,023,684 | $3,024,875 | +$1,191 (better) | 1.2 | 12.4 | 9.90 | |  |
| U11b | MS | $122,995 | $122,891 | −$104 (worse) | 4.4 | 14.6 | 3.33 | | −$104, within the G2 tolerance ($500) |
| U11c | ME | $1,059,040 | $1,061,760 | +$2,720 (better) | 1.6 | 8.0 | 4.91 | |  |
| U11c | MS | $265,425 | $265,555 | +$130 (better) | 2.5 | 7.7 | 3.10 | |  |
| U12 | ME | $12,749,370 | $12,808,775 | +$59,405 (better) | 18.9 | 20.5 | 1.08 | |  |
| U12 | MS | $227,900 | $227,861 | −$39 (worse) | 44.3 | 43.5 | 0.98 | | −$39, within the G2 tolerance ($500) |
| U12 | ER | 54 | 54 | +0 yr (better) | 59.1 | 13.0 | 0.22 | |  |
| U13 | ME | $2,293,634 | $2,302,392 | +$8,758 (better) | 17.1 | 20.6 | 1.20 | |  |
| U13 | MS | $177,885 | $178,125 | +$240 (better) | 15.2 | 5.8 | 0.38 | |  |
| U13 | ER | 61 | 61 | +0 yr (better) | 21.5 | 3.3 | 0.15 | |  |
| U13 | MC-aware | | | | | | | | Runs on v1 at Release N (D13): `?optimizer=v2` falls back to v1; record the engine reported, success rate and tail outcome |
| U14 | ME | $851,000 | $851,000 | +$0 (equal) | 5.4 | 1.5 | 0.28 | |  |
| U14 | MS | $73,420 | $73,556 | +$136 (better) | 5.4 | 1.7 | 0.31 | |  |
| U14 | ER | 66 | 66 | +0 yr (better) | 1.3 | 0.7 | 0.56 | | Retired: both report 66 (current-age floor) |

## G9 (browser) — filled at P6.4

D3: median of per-run v2 / v1 ≤ 1.0× (Max End ≤ 1.02×); p95 v2 ≤ p95 v1; every run ≤ max(1.2× v1, 60 s).

| Goal | Runs | Median v2 / v1 | p95 v1 s | p95 v2 s | Worst case | Pass |
|---|---|---|---|---|---|---|
| ME | 16 | **1.84×** (cap 1.02×) ❌ | 20.9 | **36.2** ❌ | U11b 9.90× (1.2 → 12.4 s); slowest v2 U4 43.5 s; 0 cap breaches | ❌ |
| MS | 16 | 0.55× ✅ | 36.2 | 26.7 ✅ | U11a 4.52× (4.7 → 21.1 s); 0 cap breaches | ✅ |
| ER | 12 | 0.20× ✅ | 62.7 | 14.9 ✅ | U10 0.65×; 0 cap breaches | ✅ |
