# UAT sign-off (redesign-plan §9.3–9.4, P6.4 / P6.5)

One row per persona × goal. Checklists and files: [README.md](README.md). Metric = goal headline (ME end balance,
MS spending, ER age; today's $). Δ = v2 − v1 (ER: earlier is better). Times are browser wall time from the compare panel
on the RC build (P6.4 fills them; one warm-up v2 run first, v1 then v2 back to back). Check = the persona's checklist
line on the v2 result: pass / fail / accepted (with note). The release candidate proceeds only when every row passes or
has an accepted note.

Machine: your Mac (8 cores → browser pool 4), Claude desktop browser pane (Chrome 152) · Build: RC (`VITE_RELEASE_CANDIDATE=1 vite build`, `vite preview`) at `0f7bb94` · Date: 2026-11-29 · Warm-up: U1 ME on v2, 18.5 s · Method: `__fireoptEngine().optimize(optimizerView(import(file)), goal, { useNelderMead, thorough, engine })` = the compare panel's run; v1 then v2 back to back; nothing else heavy running. Details: [phase6/p6.4-browser-timing.md](../phase6/p6.4-browser-timing.md)

| # | Goal | v1 metric | v2 metric | Δ | v1 s | v2 s | v2 / v1 | Check | Notes |
|---|---|---|---|---|---|---|---|---|---|
| U1 | ME | $1,132,714 | $1,134,733 | +$2,019 (better) | 5.4 | 17.8 | 3.32 | |  |
| U1 | MS | $150,068 | $150,602 | +$534 (better) | 10.8 | 13.8 | 1.27 | |  |
| U1 | ER | 58 | 58 | +0 yr (better) | 12.5 | 1.7 | 0.13 | |  |
| U2 | ME | $2,034,365 | $2,050,807 | +$16,442 (better) | 15.4 | 28.4 | 1.85 | |  |
| U2 | MS | $128,493 | $127,809 | −$684 (worse) | 16.5 | 7.6 | 0.46 | | G2 triaged (v1 baseline violates the goal, §0.4); same as Node |
| U2 | ER | 55 | 55 | +0 yr (better) | 22.7 | 4.3 | 0.19 | |  |
| U3 | ME | $6,963,513 | $7,020,846 | +$57,334 (better) | 10.9 | 15.0 | 1.38 | |  |
| U3 | MS | $252,686 | $253,385 | +$699 (better) | 22.8 | 4.7 | 0.20 | |  |
| U3 | ER | 54 | 59 | +5 yr (worse) | 54.4 | 5.7 | 0.10 | | G3 triaged: v1's age 54 breaks the contract (pre-59 pre-tax / round-trip), §0.4; Node identical |
| U4 | ME | $5,643,367 | $5,687,350 | +$43,983 (better) | 11.7 | 43.5 | 3.72 | |  |
| U4 | MS | $171,071 | $171,507 | +$436 (better) | 18.8 | 10.6 | 0.56 | |  |
| U4 | ER | 53 | 55 | +2 yr (worse) | 67.1 | 5.2 | 0.08 | | G3 triaged: v1's age 53 breaks the contract, §0.4; Node identical |
| U5 | ME | $2,825,636 | $2,846,592 | +$20,957 (better) | 10.4 | 13.9 | 1.34 | |  |
| U5 | MS | $191,834 | $192,329 | +$495 (better) | 16.7 | 7.2 | 0.43 | |  |
| U5 | ER | 60 | 60 | +0 yr (better) | 19.6 | 4.9 | 0.25 | |  |
| U6 | ME | $3,185,623 | $3,198,613 | +$12,989 (better) | 4.4 | 30.7 | 7.05 | |  |
| U6 | MS | $221,575 | $221,814 | +$239 (better) | 12.1 | 9.6 | 0.80 | |  |
| U7 | ME | $5,996,311 | $6,015,501 | +$19,191 (better) | 26.7 | 24.2 | 0.91 | |  |
| U7 | MS | $93,664 | $93,826 | +$162 (better) | 25.3 | 11.4 | 0.45 | |  |
| U7 | ER | 41 | 41 | +0 yr (better) | 16.8 | 2.2 | 0.13 | |  |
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
