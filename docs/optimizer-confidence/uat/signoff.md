# UAT sign-off (redesign-plan §9.3–9.4, P6.4 / P6.5)

One row per persona × goal. Checklists and files: [README.md](README.md). Metric = goal headline (ME end balance,
MS spending, ER age; today's $). Δ = v2 − v1 (ER: earlier is better). Times are browser wall time from the compare panel
on the RC build (P6.4 fills them; one warm-up v2 run first, v1 then v2 back to back). Check = the persona's checklist
line on the v2 result: pass / fail / accepted (with note). The release candidate proceeds only when every row passes or
has an accepted note.

Machine: _ · Build: _ · Date: _

| # | Goal | v1 metric | v2 metric | Δ | v1 s | v2 s | v2 / v1 | Check | Notes |
|---|---|---|---|---|---|---|---|---|---|
| U1 | ME | | | | | | | | |
| U1 | MS | | | | | | | | |
| U1 | ER | | | | | | | | |
| U2 | ME | | | | | | | | |
| U2 | MS | | | | | | | | |
| U2 | ER | | | | | | | | |
| U3 | ME | | | | | | | | |
| U3 | MS | | | | | | | | |
| U3 | ER | | | | | | | | |
| U4 | ME | | | | | | | | |
| U4 | MS | | | | | | | | |
| U4 | ER | | | | | | | | |
| U5 | ME | | | | | | | | |
| U5 | MS | | | | | | | | |
| U5 | ER | | | | | | | | |
| U6 | ME | | | | | | | | |
| U6 | MS | | | | | | | | |
| U7 | ME | | | | | | | | |
| U7 | MS | | | | | | | | |
| U7 | ER | | | | | | | | |
| U8 | ME | | | | | | | | |
| U8 | MS | | | | | | | | |
| U8 | ER | | | | | | | | |
| U9 | ME | | | | | | | | |
| U9 | MS | | | | | | | | |
| U9 | ER | | | | | | | | |
| U10 | ME | | | | | | | | |
| U10 | MS | | | | | | | | |
| U10 | ER | | | | | | | | |
| U11a | ME | | | | | | | | |
| U11a | MS | | | | | | | | |
| U11b | ME | | | | | | | | |
| U11b | MS | | | | | | | | |
| U11c | ME | | | | | | | | |
| U11c | MS | | | | | | | | |
| U12 | ME | | | | | | | | |
| U12 | MS | | | | | | | | |
| U12 | ER | | | | | | | | |
| U13 | ME | | | | | | | | |
| U13 | MS | | | | | | | | |
| U13 | ER | | | | | | | | |
| U13 | MC-aware | | | | | | | | Runs on v1 at Release N (D13): `?optimizer=v2` falls back to v1; record the engine reported, success rate and tail outcome |
| U14 | ME | | | | | | | | |
| U14 | MS | | | | | | | | |
| U14 | ER | | | | | | | | Retired: expect the current-age floor (66) |

## G9 (browser) — filled at P6.4

D3: median of per-run v2 / v1 ≤ 1.0× (Max End ≤ 1.02×); p95 v2 ≤ p95 v1; every run ≤ max(1.2× v1, 60 s).

| Goal | Runs | Median v2 / v1 | p95 v1 s | p95 v2 s | Worst case | Pass |
|---|---|---|---|---|---|---|
| ME | | | | | | |
| MS | | | | | | |
| ER | | | | | | |
