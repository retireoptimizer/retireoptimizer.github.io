# Optimizer v2 — redesign, verification and release plan

Status: approved; re-planned around the LP proposer 2026-11-06 (D6). Inputs: [analysis.md](analysis.md) (F1–F10, root causes 1–6), [lp-prototype-spec.md](lp-prototype-spec.md),
the Phase 1 audit (`src/engine/audit/optimalityAudit.ts`). Those three live on the local `optimality-audit` branch;
Phase 0 rebases it onto `main` and this file moves there.

## 0. Tracker

**Update rules (every session):** set a task to 🟨 when you start it and ✅ only when its *Evidence* exists (commit hash,
scorecard file, or test name). Record every decision, gate result and triaged loss in its table, and add one line to the
session log. Never delete rows; mark dropped work ⏭ with a reason. Sections 1–14 are the plan; change them only through a
dated entry in the change log (§0.7).

Legend: ⬜ not started · 🟨 in progress · ✅ done · ⛔ blocked · ⏭ skipped

### 0.1 Current state

| Field | Value |
|---|---|
| Phase | 5 — existing suites on v2; exit pending P5.9 (G6 / G7 on core); P5.8 ✅ 2026-11-28 |
| Branch | `optimizer-v2` (cut from rebased `optimality-audit`) |
| Last updated | 2026-11-28 |
| Next action | P5.9 (v2 start hooks, G6 / G7 on core), then the Phase 5 exit (`test:opt:engines`) |
| Blockers | None. D3 passes in Node on all goals (`phase4-timing-pool4.md`). G4 v2 full 207/244 under the amended rule (P5.7, §0.7 2026-11-28): Earliest Retire 25 class A fails (P5.8), Max End 11 small (≤ 0.16 %), S Max Spending boundary open (+$500). G5 ✅. G6 / G7 unmeasured for v2 (P5.9, core). G10: v1 fallback accepted at Release N (D13). Browser improve pool before P6.2 (D14). v1 verifier numbers pre-P5.5 (your call 2026-11-28) |

### 0.2 Tasks

| ID | Task | Plan § | Evidence required | Status | Commit / artifact | Notes |
|---|---|---|---|---|---|---|
| P0.1 | Rebase `optimality-audit` onto `main`; move this plan onto it | 4.1 | rebase clean; `test:fast` + `tsc -b --force` green | ✅ | `fe799b9` | rebase clean; tsc green; test:fast 1223 passed |
| P0.2 | Re-record `optimizerAudit.baseline.json`, re-run Phase 1 study | 4.1 | commit with "what moved" note | ✅ | `ce2f5b7` | main engine fixes lowered metrics $10–85K; G gap 1.2K→13.0K, D 13.4K→0.2K |
| P0.3 | Cut `optimizer-v2` branch | 4.1 | branch exists | ✅ | branch `optimizer-v2` |  |
| P0.4 | Scenario corpus: core + full sets, user dir (git-ignored) | 4.2 | `scenarios.ts`; every plan Zod-valid and runs under v1 | ✅ | `9f75f3b` | 89 scenarios; goldens also as optimizer-owned conversions (all goldens are mode-owned); runs under v1 confirmed by P0.10 |
| P0.5 | Generated matrix (pairwise, fixed seed) → `scenarioMatrix.json` | 4.2 | committed JSON, ~40 scenarios, coverage check test | ✅ | `9f75f3b` | 44 rows, all pairs covered |
| P0.6 | Frozen verifier copy + perturbation probe + floor + boundary checks | 4.4 | `__scorecard__/verifier/`; fast tests on planted gaps | ✅ | `5dd1f08` | verify.test.ts 5 tests |
| P0.7 | Metrics collector (outcome, optimality, stability, determinism, cost, contracts, presentation) | 4.3 | unit tests per metric | ✅ | `a3524e0` | metrics.test.ts 10 tests |
| P0.8 | `pnpm scorecard` script, sharding, v1 result cache keyed by hashes | 4.5 | cached re-run < 3 min | ✅ | `2166ba5`, fix `a285901` | cached core re-run 2.2s, full 2.7s; fix: atomic shard writes (cache-read race dropped a run), missing runs reported |
| P0.9 | Outputs: raw JSON, `diff-<set>.md`, `report.html` | 4.5 | rendered report for core | ✅ | `78f6dc0` | summary-v1-core.md, report-core.html (12 sections) |
| P0.10 | v1 baseline recorded (core + full) | 4.5 | `scorecard/v1-core.json`, `v1-full.json` | ✅ | core `257307a`; full `1213bf1` | core: 12 runs, 22 min; full: 244 runs, 0 errors, 0 missing, ≈6.9 h optimizer time over 8 shards; cached re-run byte-identical |
| P0.11 | Exit checks: v1-vs-v1 diff empty; analysis numbers reproduced ±$100 | 4.5 | `diff` file + table in session log | ✅ | session log 2026-10-25 (2) | v1 re-run identical on 12/12 core runs (G8); 7/7 study metrics reproduced at Δ $0 |
| P1.1 | Crude seeds + verifier moves vs v1 + verifier, full set, all goals | 5 | `phase1-results.md` | ✅ | `7b38a62`; `phase1-results.md`, `crude-full.json` | 244 runs, 0 errors. Crude ≥ v1 + verifier − $100 on 158/244 = 64.8% (§5: ≥ 95%); vs v1 alone 77.5%. Losses ME 38, MS 23 (all ≤ $1.6K), ER 25 (4 are v1 pre-59 runs). No tag ≥ 2× overall; capped audits lose 52.6% vs 27.4% converged. Crude outer loops warm-start within a run (audit can't leave a run-out policy) and add v1's 2 guard probes; crude scored without stability/verifier (cost) |
| P1.2 | Go / widen-scope / re-plan decision recorded | 5 | entry in §0.3 | ✅ | §0.3 D6 | re-plan around LP (`replan-lp-draft.md`, approved 2026-11-06) |
| P1.3 | Crude+ (v1's screens as seeds, 60K audit budget) on P1.1's 86 losing runs; decides D6 | §0.7 | `phase1-plus-results.md` | ✅ | `fb14e4c`; `phase1-plus-results.md`, `crudeplus-full.json` | 86 runs, 0 errors, 30 min on 2 workers. 64.8% → 76.2% (ME 69.7%, MS 85.4%, ER 72.7%); 28 of 86 fixed, 0 worse than crude; below 95% → rule says re-plan around LP |
| P2.1 | HiGHS runtime dep (D7), worker-only lazy loader, `solve.ts`, smoke tests, import-boundary guard | 6.1 | tests green; main bundle without `highs` | ✅ | `0386b9d`; `solve.test.ts`, `importBoundary.test.ts`, `pnpm check:bundle` | `highs@1.15.4` exact. Worker imports only `?url` assets; glue (168 KB) fetched → blob ESM import, wasm (3.5 MB) via `locateFile`, both on first solve. Main chunk 1,229 KB, no HiGHS code (guard fails at 1,330 KB when leaked). Browser: dev worker load+solve 224 ms first, 1 ms after; prod build blob-worker path OK (`text/javascript`, `application/wasm`). Single-file build carries the wasm inline (accepted). Options: `output_flag` off, `random_seed` 0, presolve on, time limit 5 s, `mip_rel_gap` 1e-6; thread options rejected by this build (single-threaded) |
| P2.2 | Model core (spec M2) + fidelity on `zeroReturnSingle` | 6.2 | per-year mismatch table; check-in with you | ✅ | `a17cad1`; `phase2-fidelity.md`; `fidelity.test.ts` | check-in 2026-11-14: accepted as ok enough (risk low: LP only proposes, fidelity re-gated at P2.3/P2.4/exit); untested M2 paths (couples, MFJ, death, IL, streams) covered first in P2.3. 20/20 pass (Z58, Z65, each also with returns/inflation/dividends × 5 reference policies built without the optimizer): max \|Δ\| < $0.0001 on fed, state, RMD, LTCG, T/B/Tr/R and score. Taxable SS, LTCG tax, IRMAA, NIIT, senior bonus, ACA frozen from rows. Model 665 vars / 365 rows, solve 1–16 ms (fixed), 3–7 ms (free) |
| P2.3 | Non-convex pieces: SS segments, LTCG bands, IRMAA, CA/NY (spec M3) | 6.3 | unit test per piece; fidelity on class fixtures | ✅ | `ff7ab92` (step 1), `5102c68`; `pieces.test.ts`, `fidelity.test.ts`, `fidelity.v1.test.ts` (opt) | Step 1: M2 on goldens A–P (+ L/M/P at 60% spend) 38/38. M3: SS §86 segments (incremental MILP, ordering binaries only where a later slope is lower), LTCG bands, IRMAA tiers (2-yr lookback, cumulative indicators), NY brackets + exclusion (convex, LP); CA was already exact (flat). Fidelity exact (< $0.01) on 20 Z cases, 38 golden cases, 6 hand-plan piece tests, v1 output on B/F/H/K/O max-end + D max-spend. Fixes on the way: $ → $1K scaling in the LP writer (exact; HiGHS declared a feasible MIP infeasible at $-scale big-M), per-row big-M from valid bounds, LP polish after MIP, fixed-mode drift = engine deficit (model was overpaying a convex row to avoid penalized slack). **Free-mode solve time open: 10/19 plans exceed 20 s (gap 0.3–5%); see session log** |
| P2.3s | Solve-time spike: warm start (B) + trust region (C) vs full MILP, 5 s/solve | 6 | `phase2-solve-spike.md`; your call on approach | ✅ | `544a630`; report `12e85b5`; `proposeSolve` `547c253` (`phase2-solve-spike.md`) | added 2026-11-14 at check-in: 10/19 free solves > 20 s. Results (20 plans, model scores): full 5 s cold / warm within 0–1.9% of best (warm ≈ cold); region w=1 multi-pass finds the best on 11/20 (median 10.2 s, max 20 s, worst 0.35%); region w=2 median 5.0 s, max 15 s, worst 0.63%; full 30 s bound weak on A/K (3.6–4%). **Awaiting your decision** |
| P2.4 | NIIT + senior bonus modeled exactly | 6.4 | fidelity on NIIT / senior-bonus plans | ✅ | `b6c19bb`, widths default `0209dda`; `pieces.test.ts`, `fidelity.test.ts`; `phase2-propose.md`, `phase2-propose-w12.md` | NIIT: 1 binary/yr (`niz`), none where MAGI can't pass the threshold, convex where non-investment income can't; big-Ms 0.038·(X_ub − thr) / 0.038·thr. Bonus: 1 binary/yr (`sbz`, fully phased out), engine's own call for base/count (A.2 copied). Fidelity exact on 3 hand-plan tests (NIIT all 3 regimes; bonus full/part/none single + MFJ; both death orders) and 26 full-set NIIT/bonus plans (13 with the bonus) × 2 policies (NIIT \|Δ\| ≤ $0.01). Check-in (b): ~40 NIIT binaries/plan pushed width-2 pass 1 past 5 s on some plans (G, I, X-fireopt-optimized 4.6% short) → D10 amended to widths 1 → 2 → 2 (worst 0.33%, median 7.7 s) | |
| P2.5 | Frozen-constant mode (D8) + `coverage.ts` | 6.5 | fidelity on reference policy for every full-set plan | ✅ | `310330c`; `coverage.test.ts` | Unmodeled features (HSA, TIPS, QCD/charity, lump sums, inherited accounts) enter as per-year residuals on the model's channels: balances T/B/Tr/R, same-year availability, cash, ordinary income, provisional income, gains, NII (inputs) and state tax (output, engine's own `stateTax` at the model's inputs); score offset for HSA/TIPS end value; bounded slacks where a negative residual meets an engine clamp. Cross-checks vs the engine (cash identity in surplus years, f(PI) vs taxable SS from ACA MAGI): $0.000 on all 178 full-set cases. Fidelity (reference policy): **89/89 full-set plans × 2 policies pass**, \|Δscore\| < 1e-8 (scratch sweep; fast tier keeps the 33 featured plans × 2 + hand plan with all four lump-sum buckets; full sweep → P2.6 heavy study). Featureless plans: every residual ≤ $0.01. Free mode feasible on every feature plan that does not run out. `coverage()` reports exact pieces, frozen features (incl. ACA, `tradCap` from the policy) and max \|residual\| per channel | |
| P2.6 | Exit Phase 2 | 6 | fidelity table + HiGHS solve times in session log | ✅ | `e32fe19`; `phase2-exit.md` (`lpExit.study.test.ts`, heavy) | Fidelity frozen mode 178/178 (89 full-set plans × crude, mixedConv40k), worst Δ $0.0000; class fixtures: 20 Z + 38 golden + 9 hand-plan pieces + 26 NIIT/bonus plans × 2 + v1 output (opt). `proposeSolve` per run (Node): median 5.3 s, p90 10.0, max 12.8; ≤ 5 s 42/89; 18 infeasible = the 18 run-out plans, 0 mismatches |
| P3.1 | Realize + linearization passes (spec §5.3, §6) | 7.1 | residual per run reported; tests green | ✅ | `b33fb91`, close `e996418`; `phase3-passes.md` (`lpPasses.study.test.ts`, heavy); `realize.test.ts` | `realize.ts` (spec §6 loop, floored convAmt), `passes.ts` (≤ 4 passes; stop < $10 / no gain / no proposal; pass 0 = crude). Model, free mode only (fixed-mode fidelity unchanged): draw-or-sweep binary `suz`; tax-from-brokerage pull `taz`/`tbz` (46/89 plans, schema default); IRMAA tier margin $250; `fixConversions` for mode-owned plans; RMD-rate fallback where the reference emptied pre-tax (was 0: X-fireopt-optimized $311K → $3). Full set: adopted 59/89; residual median $8, p90 $10.5K, max $39.7K, > $100 on 20/59 (10 mode-owned conversion drift, frozen HSA/TIPS/QCD/ACA/inherited, 8 late-year $0.5–7K mostly engine ≥ model); passes-only ≥ v1 − $100 on 50/69; s/run median 16.0, max 40.8, 0 breaches of amended D3. Check-in 2026-11-15: diagnose late-year/large residuals (done), D3 amended |
| P3.2 | `propose/seeds.ts`, `moves/` + `rates.ts` (lifted from the audit), `core/solve.ts` (LP proposal + crude+ seeds → moves) | 7.1 | fast tests; `optimizer2.test.ts` in `OPT_FILES` | ✅ | `2a750f2`; `moves.test.ts`, `seeds.test.ts` (fast), `optimizer2.test.ts` (opt, 9 s) | `core/years.ts` decision years = first year either person retired (K, K-owned, L, L-owned start before A). Lifted moves reproduce the audit exactly where the ranges agree (Z58, converged). Added at P3.2, both general: constant-split seed grid in eighths (v1's coarse grid) and per-year `jump` move (quarters grid) — on G, v2's moves from v1's result recover $12,985 of the verifier's $13,142, so the losses were basins, not move size; verifier's $250/$500 shifts not used (§4.4). Solve: raw seeds → improve best 3 (12K evals each) → LP passes from the best improved seed (§12) → improve LP best (20K) → best. LP skipped when every seed runs out or under a lock (P4.2). Projection ≈ 0.13 ms |
| P3.3 | Scorecard engine `v2`, Max End | 7.1 | engine registered; core run sane | ✅ | `ed61b38`; `v2-core.json`, `summary-v2-core.md` | `__scorecard__/v2.ts` + `ScorecardEngine.setup` (HiGHS per worker); stability/verifier off, not cached. Core Max End (7 runs, budgets 2 × 8K / 12K at the time): 0 errors, idempotent 7/7, v2 ≥ v1 on 7/7, ≥ v1 + verifier on 4/7 (G −1.4K, R −0.7K, S −0.1K); median 11.3 s. **K-owned not deterministic** (4 LP passes hit the 5 s HiGHS wall-clock limit) and round-trip-conversion contract (canonicalize, P4.3) |
| P3.4 | **Checkpoint (D9):** full set Max End ≥ v1 + verifier − $100 on ≥ 95% | 7.1 | results file by coverage; your go / stop | ✅ | run 1 `bc4327a`; run 2 `c950a32`; run 3 `02ba0e5` + `6953c58`; re-timing `f6cf24b`; parallel seeds `4b0276a`; pool-4 re-time `802168b`; `phase3-checkpoint.md`, `v2-full.json`; run 6 `b822e42` | Run 1 (best 3 seeds improved): 76/89 (85.4%), below crude+ on 8. Your call 2026-11-16: option 1, improve every crude+ seed at 60K + grid top 3. **Run 2: 82/89 (92.1%) — FAIL, 3 runs short of 85/89**; vs v1 alone 88/89; below crude+ on 0. By coverage: exact 45/49 (worst −$2.0K), ACA 9/11 (worst −$20.3K), QCD 10/11, HSA/TIPS/inherited all pass; owned 45/47, mode-owned 37/42. Failures: M-wideGap-tradHeavy-r55-aca-modeOwned −$20.3K, X-fireopt-optimized −$2.0K, G −$1.4K, T −$1.0K, M-wideGap-balanced-r65 −$1.0K, J −$560, M-couple-balanced-r60-aca-owned −$458; 6/7 ship an improved seed with no LP gain. **D3 breached:** median 20.4 s vs v1 19.5 s (seeds stage median 10.6 s, p95 45.2; LP 7.7 / 28.4); p95 70.8 s ok vs 159.6; H-owned 70.8 s > 60 s cap. Round-trip-conversion contract on 19 owned runs (P4.3). Your call 2026-11-17: option 1 then 2 — recover runtime (target median ≤ 19.5 s, no case over cap), re-run, then P3.5 ACA first, mode-owned conversions next; checkpoint re-run after each. **Run 3 (2026-11-17, `02ba0e5`):** seed-trace study (`seedTrace.study.test.ts`) replayed seed-stage rules on run 2's traces: budget caps 5K–40K lose 1–39 runs (−$8K to −$47K), round-gain stop > $5 loses, exact basin dedupe saves ~0, every seed source is the unique winner on ≥ 1 plan. Shipped a lossless Search memo (rejections + rates at the current windows, hits count against the budget): 9–18% fewer projections, trajectories bit-identical (74/74 improves on 7 plans); full set 82/89 unchanged, policy hashes 86/89 identical to run 2 (H-owned, K-owned, M-couple-tradHeavy-…-tips-owned differ: HiGHS wall-clock limit, G8), median 18.8 s, H-owned 71.6 s > 60 s cap. **Timing finding:** scorecard seconds are ±15% between runs (C 8.4 → 9.1 s with 14% fewer projections); v1-full.json was timed as 8 shards on 4P + 4E cores: v1 solo C 4.2 s / D 4.3 / T 2.9 / K 2.0 vs recorded 12.5 / 12.7 / 9.1 / 5.8; v2 solo 14.6 / 19.0 / 18.4 / 16.4 (LP stage alone 7.7–10.1 s, fixed by the 5 s HiGHS limits). **Re-timing (your call 2026-11-17, `phase3-timing.md`, `engineTiming.study.test.ts`):** both engines back to back per plan in 2 unniced processes; outputs match the scorecard files v1 89/89, v2 87/89 (LP wall-clock runs). v1 median 11.4 s / p95 76.1 / max 90.5 (recorded 19.5 / 159.6 / 1937.8: contention ≈ 2.5× median, and two outliers, X-fireopt-optimized 1937.8 → 43.3 s and M-coupleDeath-tradHeavy-…-qcd 913.6 → 8.3 s, look like a suspended machine); v2 median 20.5 / p95 72.7 / max 97.8 (seeds 10.5, LP 7.9); v2 / v1 per run median 1.36×, v2 faster on 32/89, total 2,372 s vs 1,627 s. D3: median FAIL, p95 pass, per-case cap 8 breaches (H-owned, J-owned, K-owned, N-owned, R-owned, X-fireopt-2026-05-29, 2 HSA mode-owned/owned plans). Caveat: this run's order alternated by global index, so it was tied to the shard (fixed in the study for later runs). **Your call 2026-11-17: parallel seeds, then re-time.** `4b0276a`: `solve` split into stages (`solveSteps` generator; seed improves are `ImproveJob`s) with `solveParallel(plan, runner)`; Node pool `__scorecard__/improvePool.ts` (worker_threads, worker bundled by Vite SSR, clock pinned to the caller's `Date.now()`), results in job order → same output as `solve` (`improvePool.test.ts`, opt: B/Z58/G candidate-for-candidate, and a 2031 clock). Browser pool not built yet (P6). Sanity (pool 4): seeds C 6.6 → 1.8 s, D 11.2 → 2.4, T 12.5 → 2.5, K 8.5 → 3.1; v2 ≈ LP stage + 2–3 s. **Pool-4 re-time (`phase3-timing-pool4.md`, 1 process, paired, ~40 min):** outputs match v1 89/89, v2 87/89; v1 median 9.4 s / p95 48.8 / max 80.4; v2 9.3 / 34.4 / 45.9 (seeds 2.2, LP 7.4); v2 / v1 median 0.81×, v2 faster on 52/89 → **D3 pass in Node: median, p95, 0 per-case breaches**. Median margin 0.1 s; the LP stage is now ~80% of v2's median. Node only — D3 is a browser budget (browser pool, P6) **Closed 2026-11-21:** run 6 85/89 (95.5%) passes D9; your go at D12 (one cut-over). |
| P3.4a | D11 spike: deterministic HiGHS limit (node / stall-node limits + wall-clock backstop), calibrated on the full set | 0.3 D11 | `lpLimit.study.test.ts` results; checkpoint + determinism + pool re-time on the chosen limit | ✅ | spike + default `ddb31ef`; `phase3-lp-limit.md` | your call 2026-11-17: D11 first, then P3.5. LP-stage replay on the full set (seeds fixed once): wall clock 5 s 82/89, LP median 10.1 s, 97/296 solves time-limited (2–399 nodes) → `maxNodes` 200 + 30 s backstop 82/89, median 9.6 s, backstop never bound (max solve 14.9 s); n100 81/89; stall-50 83/89 but +1 s median / +15 s p95. Determinism: stall-50 re-run under other load identical 89/89 (policy, score, every solve's node count). Default changed in `PROPOSE_DEFAULTS`. **Run 4 (full scorecard on D11, 2026-11-17, 19 min on 2 workers):** 82/89 (92.1%) unchanged, the same 7 failures (J −$605 now from an improved seed, was −$560 from the LP); below crude+ 0; policy hashes 78/89 identical to run 3, 11 differ (worse > $1 on 5: K-owned −$4,715, H-owned −$3,654, Z65 −$518 (still passes, margin $274), N −$391, J −$44; better on 0) — the replay's "worse 6, better 0"; scorecard s median 18.9, p95 73.7, max 101.3 (not D3 evidence), 0 per-case breaches. **G8 on D11:** H-owned, K-owned, M-couple-tradHeavy-…-tips-L0-owned (the 3 runs that differed between runs 2 and 3) re-scored alone: policy hash and metric identical 3/3 (s 37.3 → 31.6, 36.7 → 33.9, 45.5 → 37.4). **Pool-4 re-time on D11 (`phase3-timing-pool4.md`, replaces the pre-D11 report: v1 9.4 / 48.8 / 80.4, v2 9.3 / 34.4 / 45.9, match v2 87/89):** outputs match v1 89/89, **v2 89/89** (no clock-dependent run left); v1 median 9.5 s / p95 48.8 / max 78.9; v2 9.1 / 32.4 / 48.5 (seeds 2.3, LP 6.6 vs 7.4); v2 / v1 median 0.77×, v2 faster on 55/89 → **D3 pass in Node, median margin 0.4 s** (was 0.1), 0 per-case breaches. A `tsc` build overlapped ~1 min of the run: v1 per-plan times vs the pre-D11 report median ratio 1.000, worst +18% on one plan (v1 30.9 → 36.5 s), medians unaffected. **Core on D11 (`v2-core.json`, Max End 7 runs, 5.3 min):** deterministic 7/7 and idempotent 7/7 (G8 on core); v2 ≥ v1 7/7, ≥ v1 + verifier 6/7 (G −$1,375; P3.3: 4/7); vs P3.2's core file F-owned −$4,035, K-owned −$4,940 (node limit, as on the full set), R +$738, S +$168, D-owned/G/Z58 ±$3; round-trip conversions F-owned, K-owned, Z58 (P4.3). **D11 confirmed on the pipeline; next P3.5 (ACA)** |
| P3.5 | Class widening: exact model per still-losing frozen feature (ACA, HSA, QCD, TIPS, lump-sum, by loss count) | 7.2 | one commit per feature with fidelity tests; checkpoint re-run | ✅ | ACA `a99c271`; `phase3-aca.md`; bracket-fill sizing `eb7cce9`; D3 profile `4b9275c` | ACA first (formulation approved 2026-11-17: incremental MAGI segments, cumulative `acz` breakpoint binaries, tangent cuts on the convex bands, cliff margins $250 free / strict fixed). **ACA built:** fidelity exact on 9 full-set ACA plans × 2 + hand-plan walk (every regime, single + MFJ); column only in subsidized years (non-ACA plans' LP text unchanged 80/89). LP replay 82 → 83/89 (M-couple-balanced-…-aca-owned −$458 → +$240), every other plan identical. Worst loss (M-wideGap-…-aca-modeOwned −$20.3K) unchanged: mode-owned bracket-fill conversion drift (model − engine $64K, conv residual $84.9K), not ACA. Finding: a fixed extra column moved ~20 non-ACA plans by −$4.9K…+$4.7K (node-limited incumbents depend on column order). **Checkpoint run 5 (ACA, full scorecard, 2026-11-17): 83/89 (93.3%) — FAIL, 2 short**; exactly the replay: policy hashes 88/89 = run 4, the one change M-couple-balanced-…-aca-owned +$698 (passes); feature ACA 10/11, owned 46/47, mode-owned 37/42; below crude+ 0; scorecard s median 19.6 (B-owned 71.4 s > 70 s cap with a policy identical to run 4's 50.9 s: load, not D3 evidence). Remaining 6: M-wideGap-…-aca-modeOwned −$20.3K, X-fireopt-optimized −$2.0K, G −$1.4K, T −$1.0K, M-wideGap-balanced-r65-…-modeOwned −$1.0K, J −$605 — 5 of 6 mode-owned. **Bracket-fill sizing (your approval 2026-11-17; built, not yet replayed):** `convSizing.ts` measures, through the engine, each mode-owned bracket-fill window year's headroom H and ∂H/∂pctTraditional, ∂H/∂pctRoth at the split `realize` writes for the reference draws (clamped years walked open by bisection; slopes from any two of three share directions); model `cvh_t` = linearized H, cv = max(0, H) (`cvz0`) or min(cap, H) (`cvz1`). **Deviation (approved by you 2026-11-17):** engine finite differences instead of a copy of P:700-790 in `constants.ts` (exact at the measured split; a copy would need HSA/TIPS/QCD/lump-sum state rows don't expose). Pass diagnostic (21 bracket-fill plans, seeds fixed): G +$3,444 and M-wideGap-balanced-r65 +$2,291 (both would flip → 85/89 if nothing else moves); M-wideGap-…-r55-aca proposes but model − engine $73.6K; C loses its +$837; F's model exact but its seed relies on a spilled window `realize` cannot write. **LP replay (2026-11-17, `phase3-bracketfill.md`, `lplimit/run-bf.json`): 85/89** (G +$2,068, M-wideGap-balanced-r65 +$1,293 flip; 18 movers all bracket-fill, 64 other plans identical to `run-aca2`; LP s median 8.9 vs 8.0, 2 infeasible later passes → noProposal). **Checkpoint run 6 (full scorecard, 2026-11-17): 85/89 (95.5%) — PASS**; exactly the replay (policy hashes 82/89 = run 5, the 7 others the replay's movers, same Δ); vs v1 alone 88/89, below crude+ 0, 0 errors; mode-owned 39/42, ACA 10/11; remaining M-wideGap-…-r55-aca −$20.3K, X-fireopt-optimized −$2.0K, T −$1.0K, J −$605. **Pool-4 re-time (ACA + bracket-fill, `phase3-timing-pool4.md`, 1 process, paired, alone): outputs match v1 89/89, v2 89/89; v1 median 9.3 s / p95 49.7 / max 79.5; v2 11.8 / 33.6 / 48.1 (seeds 2.1, LP 8.9 vs 6.6 on D11) → D3 median FAIL** (p95 pass, 0 per-case breaches; v2 faster on 52/89, per-run median 0.78×). Per plan vs the D11 report: the 25 bracket-fill plans +2.2 s median (+96.5 s total), the 7 ACA-only plans +2.0 s (+33.7 s), the 57 others −0.1 s. Counterfactual medians: bracket-fill times reverted 9.6 s (still > 9.3: ACA alone breaks it), ACA-only reverted 11.2 s. The cost is HiGHS time, not the sizing projections: same pass count, solves 1.5–10× slower (more rows; some 1-node optimal solves now hit the 200-node limit: lumpSum-r55 0.4 → 4.7 s). G and r55-aca also run 3/4 LP solves (≈ 32 s). **D12 not asked: D3 decision first** (`phase3f-session-prompt.md`). **D3 option 1 (your call 2026-11-21) profiled before building (`phase3-d3-cheaper.md`): not feasible.** Counterfactual v2 median keeping a fraction of each plan's added seconds: 0% 9.1 s, 2% 9.6, 10% 10.2, 25% 10.4, 50% 11.0 (v1 9.3): the D11 pass sat on a sparse middle (8.9, 9.1, 10.0). Profile of dumped models: the cost is the sizing coupling (cv ≈ H₀ + wT) making the whole MILP harder (presolve keeps ~20 more binaries of other families, root cuts close less: lumpSum-r55 needs 240 nodes, tips plan doubles with 0 sizing binaries), not the start (pass-1 start infeasible before and after), not the big-Ms (lumpSum M₀ $4.4M → $400K: no change). Fixing G's `cvz` halves its later solves (same objective) → median ≈ 11 s. HiGHS root heuristics off: −30…65% time but −$91K model objective on lumpSum pass 1 (rejected). No code changed. **Your call 2026-11-21: amend D3** (median of per-run v2 / v1 ≤ 1.0×, §0.7) → **D3 passes in Node** on the 2026-11-17 pool-4 run (0.78×, p95 33.6 vs 49.7, 0 breaches); `engineTiming.study.test.ts` reports the new criterion. Next: D12 (P3.6) **Closed 2026-11-21** with ACA + bracket-fill (checkpoint passes); the remaining 4 losses (M-wideGap-…-r55-aca −$20.3K, X-fireopt-optimized −$2.0K, T −$1.0K, J −$605) go to P4.6 triage; you chose not to widen further before D12. |
| P3.6 | **Decision gate (D12):** ship Max End first, or continue to all goals? Ask before starting P4.1 | 0.3 D12 | your answer recorded in D12 | ✅ | D12 in §0.3 | added 2026-11-17 as a question only; no plan change until you answer **Your answer 2026-11-21: one cut-over for all goals (plan as written).** |
| P4.1 | Max Spending on the core (LP scalar s + engine guard probes) | 7.3 | goal tests green | ✅ | step 1 `b23a47b`; step 2 `5fdac57`; step 3 `1ecba4d`; step 4 `5d63d73`; step 5 + close `601344a`; `optimizer2.goals.test.ts`, `phase4-maxspend.md` | Started 2026-11-21. Design approved (your calls 2026-11-21, §0.7): cheap warm-started improve probes + one seed stage + one LP max-s (not a full solve per probe; D3 budget ≈ 1.9 v2 Max End solves); G2 tolerance max($500, 0.25%). **Step 1 (LP max-s mode, `model.ts` `spend` option, `modelObjective`, `proposeSolve` ranks by m):** Max End LP text byte-identical on 89/89 full-set plans (free + fixed, scratch hash); opt optimizer2/improvePool/fidelity.v1 green. **Step 2 (`goals/spend.ts`: v1's `scaleExpenses`, proxy stream, tolerance, `amortizationEstimate` without `customPolicy`):** `spend.test.ts` (fast: linear `netSpend`, proxy plan); `optimizer2.goals.test.ts` (opt, new in `OPT_FILES`): estimate = v1's opening level on 8/8 plans (legacy, HSA, TIPS, QCD, zero-expense), read from v1's first progress message. **Step 3 (spend-mode model tests, `spendModel.test.ts`, fast):** decisions fixed at the reference with m = 1 reproduce the engine score (Z58, Z65+r, golden B; = Max End mode's end value) and a legacy $100 above it is infeasible; free mode on a hand plan returns m > 1 with the legacy row tight to $1, m falling as legacy rises. Found on the way: with m fixed (or at `mUb`) nothing priced the end value above the legacy floor, so HiGHS overpaid a convex tax row by $1 → end-value tie-break 1e-4 in spend mode only; Max End LP text identical 89/89 (free + fixed, scratch hash, deleted). **Step 4 (`propose/lp/spendPasses.ts`, ≤ 3 passes, m ∈ [0.5, 2] of each pass's level, reference start m = 1, sizing via `passes.ts` `passModel`):** each pass realizes its proposal at s' = m·s and re-linearizes there. Opt tests: D from the amortization level converges, candidates engine-scored, last ≥ 99% of v1; hand plan with a legacy target converges with the engine within 1% of the floor (too slow for fast: 2.3 s/pass at the node limit). Scratch run from the amortization level, crude reference, legacy 0: D 103,353 → 94,636 → 94,661 (v1 94,472), P → 98,497 (runs out), O-owned 256,039 → 212,103 feasible (v1 211,533); 2 passes, 14–16 s. **Step 5 (`goals/maxSpend.ts`, sync + parallel via a seed-stage generator; `v2.ts` routes the goal):** seed stage at s₀ → the seed policy's own boundary (`policyBoundary`, regula falsi on projections, ~8 runs: the LP's reference, since linearizing where the seed runs out proposed far too low, D 84,588 with $1.18M left) → LP passes (one width-1 trust-region solve per pass: widths 1 → 2 cost 17–36 s for ~+$100) → engine bracket (lo = any real projection meeting the goal; hi only from an improved probe — a fixed policy failing bounded P at 97,712 < the G2 floor 97,925) → 20K improve at lo → 2 guard probes; fallback and headlines as v1. **Goal tests (opt, 10/10, 83 s):** D, O-owned, P meet G2 vs `v1-core.json`, the applied plan reproduces the metric, the verifier's `s + SPEND_TOL` boundary probe is infeasible; legacy plan (target met, v1 headline strings); zero-expense plan (proxy stream, NaN multiplier); unreachable legacy (50% of s₀, v1 fallback headlines, LP `noProposal`); determinism. Fast: `spend.test.ts` (+ `policyBoundary`, `falsiPoint`). **Paired sample (13 full-set plans, pool 4, `phase4-maxspend.md`): G2 13/13, more spend on 11/13 (median +$228, K-owned +$8,111; P −$148, X-fireopt-optimized −$431 within tolerance), per-run v2 / v1 median 0.65×, v2 max 32.9 s, 0 per-case breaches.** Full-set G2 / D3 at P4.6 |
| P4.2 | Earliest Retire (lock inside LP and solve, stop reasons) | 7.3 | goal tests green | ✅ | step 1 `c432c91`; step 2 + close `5d41de6`; `optimizer2.goals.test.ts`, `phase4-earliestretire.md` | Started 2026-11-23. Design approved (your calls 2026-11-23, §0.7): projection walk, locked probe at the first unproven age, cheap stop reason, one full locked solve at the answer age; G3 baseline-violation triage. Step 1: model + passes + solve lock (Max End LP text 89/89). Step 2: `goals/earliestRetire.ts` + `v2.ts` routing; measured additions within the design: solve-then-retry at the failing age (A: the walk's raw proof at 62 was a poor start at 61), light final solve `RETIRE_SOLVE` (full budgets 1.87× v1, light 0.83×). Paired sample 18: G3 15/18 + 3 triage, metric ≥ v1 at every equal age, 0 breaches |
| P4.3 | `canonicalize.ts` (D2, loss budget, round-trips, adoption guard) | 7.3 | budget + fixed-point tests | ✅ | `d2031ec`; `canonicalize.test.ts`, `optimizer2.goals.test.ts`, `phase4-canonicalize.md` | Started 2026-11-23. Design approved (your calls 2026-11-23, §0.7): `canonicalize.ts` = normalize (integer `convAmt`, per-year exact round-trip rewrite, v1's unreachable rewrite, compact → expand) + D2 moves accepted locally (loss ≤ τ = B/16, D2 key strictly lower) under cumulative B = min($250, 0.01%); `goals/maxEnd.ts` = solve → light no-conversion baseline → canonicalize both → v1's guard (Max End only, as v1); Max Spending / Earliest Retire canonicalize at the solved level / age (legacy floor, lock and pre-lock pre-tax share held). Found on the way: a round-trip is not value-neutral when the conversion tax is paid from brokerage (M-couple-balanced-r60-lumpSum: cheapest clean form −$4,854 vs B $115) → contract wins, `roundTripCost` reported apart (your call). Study 17 plans: budget (net) 17/17, fixed point 17/17, contracts clean 17/17 (13 had round-trips), ≤ 404 projections / 0.16 s. Paired sample 16 (v1 on `APP_OPTIONS`): light baseline v2/v1 median 0.88×, 0 breaches (full budgets 1.04×, 1 breach; same baseline within $53). Opt files green (33) |
| P4.4 | `certify.ts` + `OptimizeResult.certificate` (incl. LP bound) | 7.3 | tests green | ✅ | `15a5454`; `certify.test.ts`, `realize.test.ts` (bound units), `optimizer2.goals.test.ts`, `phase4-certify.md` | Started 2026-11-23. Design approved (your calls 2026-11-23, §0.7): gapBound = local gap (one 2K-projection round of v2's moves from the shipped policy, not adopted, goal-meeting only); floorMargin = best goal-meeting raw seed − metric; seedSpread = top-3 improved candidates' range; inversions = `bracketInversions` count; lpBound = best LP pass's MILP dual bound in engine $ (`PassRecord.bound`, `SolveResult.lp.bound`) when no frozen features, Max End and Earliest Retire only. `certificate` rides on `V2Result` (optimizer.ts frozen) and in scorecard `info`. Found on the way: the moves hold the lock in the policy only, so certify's floor and gap first counted pre-59 pre-tax policies (B +$53K / $12.8K); now goal-meeting only. Cost 0.14–0.43 s, paired median 0.821× → 0.833×. Opt files green (33) |
| P4.5 | `opts.engine` switch in `optimizeStrategy` (default v1) | 2 | v1 opt tier unchanged | ✅ | `f41f149`; `optimizeEngine.test.ts`, `strategyStatic.test.ts`, `phase4-switch.md` | Started 2026-11-24. Shape approved (your calls 2026-11-24, §0.7): wrapper `optimizeEngine.ts` (`optimizer.ts` byte-identical), `prepareEngine` async + `optimizeWith` sync, `mcAware` v2 → v1 (`engine: 'v1'` reported), in-process v2 now, browser pool P6. Packaging + `resultFromPolicy` moved to `optimizer2/result.ts` (re-export keeps `verifier/` unchanged); worker `optimize` async through the switch. v1 via the switch deep-equals `optimizeStrategy` (Z58, 3 goals); v2 contract on the app path 3/3. Bundle 1,229.6 → 1,299.4 KB, `check:bundle` ok. Opt files green (42). **Paired sample 34 runs, in process: v2 / v1 median 2.11× (Max End 2.50×, 3 breaches; MS 1.04×; ER 1.63×) → D3 fails in process; browser pool (P6) required before v2 is default.** MS below G2 on 2/13 (X-fireopt-2026-05-29 −$5,473, M-single-tradHeavy-rretired −$544): P4.6 |
| P4.6 | Full scorecard all goals; triage every loss | 7.3, 8.2 | `diff-full.md`; §0.5 complete | ✅ | step 1 `50e691e`; step 2 `bbc988b`; G12 `f18c14c`; G2 triage `426838e`; step 3 `d609dab`; G9 `f82fce2`; `diff-full.md`, `v2-full.json`, `phase4-timing-pool4.md` | Started 2026-11-24. **Run 1 (full scorecard, all goals, 4 workers, 33.8 min, 244/244, 0 errors):** G-C failed 4 (Earliest Retire round-trips in lock years on owned conversions; 2 were v2's earlier ages, reached only through a round-trip) → class D. **Your call 2026-11-24, option 1:** an age is proven only by a round-trip-free policy (normalize-only canonicalize on candidates with round-trips; the final solve falls back through its candidates, `SolveResult.pool`). Earliest Retire re-scored (66): **G-C 0/244**; 61/66 unchanged; X-fireopt-optimized 53 → 54 (−$24.6K vs v1), M-couple-tradHeavy-r60-tips 55 → 56 (−$2.9K), M-wideGap-tradHeavy-r60-NY −$271.9K, B-owned −$154.6K vs run 1. `gates.ts` G2/G9 to the amended §8.1 / D3 (your call); diff report headline fix (records carry `spend`/`age`). Amended gates: G1 86/89 (r55-aca −$16.8K; −$38, −$5), G2 84/89, G3 56/66 (all 10 where v1's result fails `pre-59-pre-tax` (5) or `round-trip-conversion` (5)), G12 fails Max End (conversion years 5 vs 0), G9 not judged (scorecard seconds), G4/G5/G7 not measured for v2. **Step 2 (your calls 2026-11-24):** G3 triage rule extended to v1 results failing `round-trip-conversion` (§0.7); 10 G3 entries in §0.5. Verifier on v2 for the 6 quality losses (scratch, deleted): Max End r55-aca class A (v2 + verifier $73.2K vs v1 $89.8K) → accepted for the cut-over (§0.7, §11); Max Spending X-fireopt-2026-05-29 and M-single-balanced-r50 stopped short (verifier feasible at s + tol; both v1 guard probes still met the goal, hi set by weaker policies) → **boundary push** in `maxSpend` (steps 4–5 repeat, ≤ 3 rounds, while the last guard meets the goal): −$5,473 → −$241, −$1,290 → +$337, X-fireopt-optimized +$465; Max Spending re-scored 86/89 identical. G1 86/89 (class A accepted + 2 class B ties), **G2 86/89** (3 small class A left: M-couple-balanced-r60-aca −$684, M-couple-balanced-r50-hsa −$554, M-single-tradHeavy-rretired −$543; verifier infeasible at s + tol) **Step 3 (2026-11-25, G2 r50-hsa, your call):** two candidates measured on the 2 MS runs with certificate `floorMargin` > 0 (r50-hsa +$13.4K, M-wideGap-balanced-r50-tips +$12.2K): best pool policy at lo always vs only when it beats lo's policy (floor signal); both r50-hsa $64,904 → $65,404. Floor variant re-scored (89 MS): 0 worse, r50-hsa +$500, 2 hash-only movers from float-level ties on legacy plans (room 5e-11 / 7e-10 $) → `FLOOR_MARGIN` $100. **Built: step 5b floor restart** in `goals/maxSpend.ts` (after the bracket: a seed-stage policy with > $100 more room above the legacy target at lo → `finalBudget` improve from it at lo, guard probes from it, steps 4–5 repeat when the last guard meets the goal; lo never falls). Re-score (89 MS, 4 workers, 12.6 min): 0 errors, 0 contract failures, 0 worse, 87/89 policies identical; r50-hsa +$500 (−$54 vs v1, passes), M-wideGap-balanced-r50-tips +$135 (end +$11.9K, floorMargin +$12.2K → −$10.3K); **G2 87/89 + 2 triaged**. Test: `optimizer2.goals.test.ts` floor restart. `engineTiming.study.test.ts` gains `TIMING_GOALS=all` (by-goal report `phase4-timing-pool<n>.md`) for G9 **G9 (2026-11-27, `phase4-timing-pool4.md`):** paired pool-4 re-time, all goals, 1 process, alone (2 h 8 m): outputs match v1 244/244, v2 244/244; per-run v2 / v1 median all 0.68× (ME 0.97×, MS 0.64×, ER 0.42×), p95 v2 ≤ v1 on every goal (all 37.4 vs 67.3 s), 0 per-case breaches → **D3 passes in Node**. Max End v2 median 14.9 s vs 11.8 s on 2026-11-17 (v1 unchanged): seeds and LP unchanged per plan, +2.7 s median in the stages after the LP (canonicalize / certify) — the first place to look if time is needed back. **Closed 2026-11-27** (your go); P4.7 not needed |
| P4.7 | (Only if G9 fails) suffix re-projection | 7.3 | `bitExact` + goldens unchanged | ⏭ | | not needed: G9 passes in Node on every goal 2026-11-27 (`f82fce2`); held in reserve for the browser (P6.4) |
| P5.1 | Inventory existing optimizer assertions (property / v1-internal / value pin) | 8.3 | committed inventory table | ✅ | `phase5-inventory.md` `6296d51` | 2026-11-27. 72 `it` blocks / 87 runtime cases in the 13 v1-side opt files (§8.3's 52 = `optimizer*` + `conversionBenefit` + `applyOptimizerResult` source blocks, confirmed): property 60, v1-internal 5, value pin 10 (snapshot 4, audit ratchet 6), no optimizer 12. v2 reading (not run): property 43 pass / 15 check / 2 `mcAware` fallback; v1-internal O1, O4 check, O13, S3, X5 v1 only. 6 borderline cases for your review (O1 24 % cap, O4 smoothness, O30 mixed engines, C3/F2 "differs", Q1 QCD conversion slack, S2). P5.2 routing proposal: `TEST_ENGINE` + `optimizeCached` → `optimizeWith`, `optimizeFresh` for the 4 raw determinism calls, `runIf` v1 for S3/O30, per-engine snapshot / audit files |
| P5.2 | `test:opt` green with `OPTIMIZER_ENGINE=v2`; deliberate re-records in own commits | 8.3 | commits with before/after tables | ✅ | routing `036bb19`; snapshot v2 `a0e19e6`; audit v2 `fcb3fa7`; timeouts `2bdfc96`, `dcfb412`, `1175640`; `phase5-inventory.md` § P5.2 results | Started 2026-11-27. Your calls 2026-11-27 on the 6 P5.1 borderline cases: all six recommendations (O1 rewritten as a both-engine property, no cap in v2; O4 kept if v2 passes, else retired for G12; O30 v1 only until v2 has an MC refine; C3/F2 kept, check before re-record; Q1 kept, measure before loosening; S2 no action) and the routing proposal **Done 2026-11-27:** `optimizeCached` / `optimizeFresh` → `optimizeWith` on `TEST_ENGINE` (optional per-call `engine`; `fidelity.v1` pinned to v1); v1 only S3, O30; O1 rewritten (realized conv ≤ policy convAmt × inflation); per-engine `optimizerSnapshot.v2.snap.json` (v2 = scorecard v2 on F/G/P; planP MS −$147 vs v1) and `optimizerAudit.v2.baseline.json` (gap $0 on 5/6, planR $46; v1 $1.8K–$19.3K); timeouts by `engineTimeout` (your call, option 1: v1 limits = `6296d51`, 2.5× on v2) after per-case raises kept moving the failures. **Final:** v2 `test:opt` 18/18 files, 129 passed + 2 skipped, 616 s; v1 18/18, 131 passed, 331 s, snapshot bit-identical. Every property case passed on v2; failures were only timeouts and the 2 missing pin files. Noted for P5.3: bracket inversions up on planD (27 → 46) and planP (0 → 14) |
| P5.3 | Replace audit ratchet with scorecard-core ratchet | 8.3 | opt-tier test | ✅ | build `ecc32ea`; baselines `50a70d8`; `__scorecard__/coreRatchet.{me1,me2,mix}.test.ts` | 2026-11-27. Cost measured solo, in process, on the 12 core runs: v2 305 s, verifier at default options 74 s (no perturbations 14 s, but misses gap on S, P, B-owned). Your calls: all recommendations, option (a). **Built:** `coreRatchet.ts`, 12 core runs in 3 opt-tier files (`CORE_RATCHET_PARTS`, ~2 min each; fast test: the split covers every core run once), v2 only (skipped under v1), `optimizeCached`, `engineTimeout(120 s)`. Pins per run: verifier gap and cert `gapBound` shrink-only (max($100, 5 %)), cert inversions ≤ pinned + 2, cert `floorMargin` ≤ max(pinned + slack, 0), verifier floor margin ≤ 0 (G5), boundary feasible → infeasible only, headline one-sided (ME end −$100, MS spend −G2 tol, ER age, then end at equal age), verifier base = metric unless pinned false; `seedSpread`, `lpBound`, verifier inversions recorded only. `UPDATE_RATCHET=1`. `optimizerAudit` v1 only, `.v2.baseline.json` removed; the file goes with v1 at Release N+1. **Baselines:** verifier gap 0 on 6/12, ≤ $349 on 4, K-owned $47,883 and B-owned $149,381 (both verifier artefacts, below). Check run, 3 files in parallel on v2: 12/12, 152 s wall; v1: 3 skipped, `optimizerAudit` 6/6. **Verifier findings (option (a) pins them as measured):** (1) K-owned: v2 converts at A's ages 58–64 (B retired; the engine converts when either person is retired), the frozen verifier's `expandPerYear` starts at A's retirement age, so its base is $1.345M vs metric $1.724M (`baseMatches: false`); (2) B-owned / Z65: all verifier gains come through round-trips, plus pre-59 pre-tax draws on B-owned (lock held in the policy only); B-owned boundary "feasible at 54" breaks both. Option (b), a reviewed verifier fix, needs your agreement and a §0.7 entry |
| P5.4 | Local both-engine check: `pnpm test:opt:engines` (opt tier under `OPTIMIZER_ENGINE=v1` and `v2`) | 8.3 | both green; result in session log | ✅ | script + run: P5.4 commit; session log 2026-11-27 (6) | 2026-11-27. `test:opt:engines` (plain sh in `package.json`): v1 then v2, both always run, exit non-zero if either fails. Run alone at `6892054` + script: **v1** 18 passed + 3 skipped files (ratchets), 131 tests, 283 s; **v2** 20 passed + 1 skipped (`optimizerAudit`), 135 passed + 8 skipped (audit 6, S3, O30), 730 s; 1016 s wall |
| P5.5 | Verifier fix (option b): audit windows before person A retires; never adopt a contract-forbidden move (round-trip, pre-59 pre-tax draw) | 4.4 | fast tests in `verify.test.ts`; §0.7 entry | ✅ | P5.5 commit; `verify.test.ts` (3 new) | Your call 2026-11-27 (option (b)); scope: fix + fast tests only. **Built** (`verifier/audit.ts`, `verify.ts`): `policyStartAge` (expand from the earliest window: `auditPolicy`, `effectiveMarginalRates`, `verifyResult`, the Earliest Retire boundary seed); `contractClean` (copied contract: owned-conversion round-trip, pre-lock pre-tax draw) gates `tryAdopt`, the perturbation scores, the floor's constant splits under the lock, and both boundary checks. **Tests** (fail on the unpatched verifier, pass after): pre-retirement windows on K-owned (base was $151K off the metric); no adopted round-trip on Z65 (3 rows before); no adopted pre-59 pre-tax draw on M-single-tradHeavy-r55-…-modeOwned (2 rows before). Checks: fast 1627 passed; v2 `coreRatchet` 12/12 against the pre-fix baselines (one-sided). **Not done (next session):** ratchet re-record (expected: K-owned `baseMatches` true and smaller gaps; B-owned boundary infeasible), scorecard v1 verifier numbers are pre-fix (`v1-core.json` / `v1-full.json`; `SCORECARD_VERSION` not bumped), G4/G5 for v2 on the full set |
| P5.6 | Ratchet re-record on the P5.5 verifier | 8.3 | before/after table; opt files green | ✅ | P5.6 commit; `coreRatchet.{me1,mix}.baseline.json` (me2 unchanged) | 2026-11-28. `UPDATE_RATCHET=1 OPTIMIZER_ENGINE=v2`, one file at a time, alone (me1 126 s, me2 131 s, mix 131 s). Changed only on K-owned and B-owned; 10/12 bit-identical. **K-owned ME:** gap $47,883 → $2,609, `baseMatches` false → true, verifier inversions 22 → 2, floor margin −$51,260 → −$430,314 (floor score unchanged; base now = metric, +$379K). **B-owned ER:** gap $149,381 → $118,918, boundary feasible → infeasible, floor margin −$11,525 → −$81,685 (constant splits under the lock now must be contract-clean: pre-59 fallback pre-tax draws excluded). **Z65 ER:** gap $349 → $348: not the expected drop. Diagnosed: the fixed audit reaches the same gain on a clean path (conversions at 72–73 to the 10% top, pre-tax draws moved to conversions at 74 and to 65), so the P5.3 reading that Z65's gain needed round-trips was wrong; the $348 is real (0.06 % of $598K). **B-owned's $119K is real, clean:** v2 ships no conversions at 55–57 (taxable-first, pre-tax locked) and none at 59–63; the audit adds conversions sized to the standard deduction at 55–57 (+$58K), 0 % LTCG top, 22 % top at 59–61 and IRMAA tiers; no round-trip, no pre-59 pre-tax draw. G4 finding for P5.7 triage. Check run on the new baselines (3 files, parallel): 12/12, 166 s wall; fast 1627 passed |
| P5.7 | G4 / G5 for v2 on the full set (P5.5 verifier) | 8.1 | `v2-full.json` with verify; G4/G5 rows in §0.4; failures triaged (§8.2) | ✅ | P5.7 commit; `phase5-g4.md`; `scorecard/v2-full.json` 2026-11-28 | 2026-11-28. Your go on the proposal: env override `SCORECARD_V2_VERIFY=1` in `engines.ts` (verifier unchanged). Full set, `--workers 2`, nice 19: 244 runs, 0 errors, 61 min wall, 7,193 CPU-s (estimate ~9,700). G8 free check: 244/244 identical policy hash and metric vs the 2026-11-25 file; G-C 244/244. **G5 ✅ 152/152.** **G4 ❌ 175/244** (ME 78/89, MS 56/89, ER 41/66; median gap $2). Triage: ME 11 small (≤ 0.16 %, v1 pre-fix gap larger on all); MS 32 end-value slack with the boundary closed (gate reading, see `phase5-g4.md`) + S boundary open (spend + $500 fundable); ER 25 class A: v2's end-balance refine at the solved age leaves owned-conversion room (B-owned $119K, M-wideGap-…-r60-…-owned $223K) and pre-tax bracket-top sizing (X-fireopt-optimized $42K) unused. v1 verifier numbers left pre-fix (your call 2026-11-28) |
| P5.8 | Earliest Retire end-balance refine: audit-style anchor moves (conversion and pre-tax draw to the standard deduction, bracket tops, 0 % LTCG top, IRMAA tiers; pre-59 lock kept) at the solved age, for all plans | 8.1 G4, 8.2 A | ER full re-run: G4 ER fails cut (target: none > 0.1 %), G1–G3 / G-C / G9 not worse; ratchet re-record (own commit); `phase5-g4.md` | ✅ | P5.8 commit; `phase5-g4.md` § P5.8; `v2-full.json` (ER re-scored); `coreRatchet.mix.baseline.json`; `moves.test.ts` (2 new) | Your call 2026-11-28 (fix before exit). Evidence for the gap: `phase5-g4.md` (B-owned $119K: no conversion at 55–57 / 59–63; M-wideGap-…-r60-…-owned $223K; X-fireopt-optimized $42K pre-tax bracket-top sizing). **Measured 2026-11-28 (cause):** not budget and not a missing move. The final locked solve (`RETIRE_SOLVE`) finds the value (B-owned best $2,652,535 vs shipped $2,497,921; M-wideGap-…-r60-owned $3,738,896 vs $3,410,518; X-fireopt-optimized $2,776,076 vs $2,684,622; `SOLVE_DEFAULTS` adds ≤ $6.7K at 4–6× the time). But every improved candidate has a round-trip: v2's improve is not round-trip-aware, so it climbs into conversion + Roth draw years. The P4.6 proof rule (owned conversions, round-trip-free) then rejects them: on B-owned and M-wideGap normalize leaves round-trips on all improved candidates, so the shipped policy is the only clean candidate, a **raw, unimproved seed** (`seed:screen:convfill-100800`); on X normalize clears them at −$98K and nothing re-improves after clearing. **Option A (your call) measured 2026-11-28:** `noRoundTrip` in `Search` / `improve`, on every ER improve when the optimizer owns conversions (fast test fails without it). ER-only full re-run (66 runs, 9 m 48 s, verifier on): G-C 66/66, G5 0 fails, no age rose, ER time unchanged (median 11.4 vs 10.6 s). Better > $1 on 11 (B-owned +$106K, M-wideGap-…-r60-owned +$135K, X-fireopt-optimized +$36K) but worse on 8 at the same age (A-owned $41,189 → $20,773, M-couple-balanced-r55-…-qcd-owned −$37,271, X-retirement-optimizer-2026-07-31 −$5,576, C-owned −$3,150, 4 ≤ $1.1K): the constrained climb misses what normalizing an unconstrained one kept. G4 ER 39/66 (P5.7 41/66), > 0.1 % 17 (was 18). Not adopted; reported. Note: `--only` rewrites `v2-full.json` with the subset (restored from git). **Option B (your call) shipped, step 7 on every plan (your call):** clean re-improve of the shipped proof (`CLEAN_BUDGET` 30K, `holdLock`, `noRoundTrip` when owned). First B run (owned only, no `holdLock`): 47/66, B-owned / M-wideGap-r60 unchanged: the re-improve broke the realized lock (pre-59 fallback draws) and was refused → `holdLock` (49/66). **Final ER-only re-run (10 m 33 s):** G4 ER 53/66 (> 0.1 % 8, > 1 % 3, max $7,058), 25 better / 0 worse at the same age, B-owned $2,616,255 (gap $2), M-wideGap-…-r60-owned $3,634,638, no age rose, G-C 66/66, G5 0, G3 same 8 triaged, G12 unchanged, median 12.1 vs 10.6 s (0.38× v1). Full G4 219/244. Ratchet: B-owned gap $118,918 → $2 (cert inversions 16 → 40, diagnostic), Z65 $348 → $20 (+$327); others identical. Target (none > 0.1 %) missed by 8 small runs (max $7,058 = 0.20 %; largest % C-owned 20.3 % of a $33,805 end balance): **accepted as residuals, your call 2026-11-28** |
| P5.9 | v2 start hooks; G6 (3 starts) and G7 (4 nudges) on core | 8.1 G6, G7 | core scorecard records with G6 / G7; §0.4 rows | 🟨 | build + core run: P5.9 commit; `scorecard/v2-core.json` 2026-11-28; `solve.test.ts` (2), `gates.test.ts` G6 | Your call 2026-11-28: core only (~15 + ~20 min after ~0.5 session of hooks); full set at RC1. v1 G7 fails 187/244: review the 0.05 distance threshold with the numbers if v2 fails broadly. **Built 2026-11-28:** `SolveOptions.start` (one start replaces the seed set; fitted to decision years, ownership, lock; all goals pass it through); scorecard v2 `startRuns` = v1's result, even 1/3 split, all pre-tax (an "LP seed" start is not independent: every start goes through the LP pass); G6 gate (3 starts: same ER age, spread ≤ $100); `SCORECARD_V2_STARTS` / `SCORECARD_V2_STABILITY`. **Core run** (verify + starts + nudges, workers 2, 31 m 48 s): G5 ✅ 9/9, G8 ✅ 12/12, G-C ✅ 12/12, G4 10/12 (K-owned, F-owned, known). **G6 ❌ 5/12:** single starts weaker than the multi-start default on B-owned (even −$41K), F-owned (pretax −$16.8K), G ($2.3K); MS spreads $400–$700 vs spend tolerance $500–$530; **K-owned: every start beats the shipped default by ~$6K** (default $1,724,099, starts $1,729,879–$1,730,106): a real default miss. **G7 ❌ 4/12** (v1 0/12): max distance median 0.06 vs v1 0.56; near-limit fails 0.053–0.063 (Z65, R, O-owned); large B-owned 0.957 (ER, same age, equal metric), F-owned 0.892, P 0.211, K-owned 0.135, G 0.124; spending asymmetry F-owned $46.7K / −$38.4K, K-owned $37.2K / −$28.6K (both bases short of optimal). Gate proposals for your call |
| P6.1 | `?optimizer=` switch in `workerClient.ts` (dev/RC only) | 9.1 | manual check in browser | ⬜ | | |
| P6.1a | Browser improve pool (worker pool for v2's improve stage in the app) | 9.3, D3 | Max End browser timing vs v1 on samplePlan + core plans | ⬜ | | D14 (your call 2026-11-28): before P6.2, so the compare panel and UAT time the release build |
| P6.2 | Compare panel (run both, Δ, certificate, schedule chart, Apply v2) | 9.1 | screenshot in session log | ⬜ | | |
| P6.3 | UAT scenario pack U1–U14 + checklists | 9.2 | `uat/*.json` | ⬜ | | |
| P6.4 | Browser timing table | 9.3 | `uat/signoff.md` timing columns | ⬜ | | |
| P6.5 | UAT sign-off by you | 9.4 | `uat/signoff.md` all rows pass/accepted | ⬜ | | owner: you |
| P7.1 | RC1: v2 default behind switch, e2e green, scorecard + sign-off attached | 10 | tag / commit | ⬜ | | |
| P7.2 | Release N: local merge `optimizer-v2` → `main` (no PR), v2 default, release notes | 10 | merge commit on `main` | ⬜ | | push is your call |
| P7.3 | Release N+1: delete v1 code and the `test:opt:engines` script | 10 | commit | ⬜ | | |
| P8.1 | F10 explanation fixes | 11 | tests + screenshot | ⬜ | | can run alongside Phase 4 |
| P8.2 | Pre-59½ rule consistent across goals | 11 | own scorecard diff | ⬜ | | after cut-over |
| P8.3 | End-balance haircut (state tax, heir rate) | 11 | own scorecard diff | ⬜ | | after cut-over |
| v0-P2.1 | `rates.ts` + fast tests (torpedo, 12% top, IRMAA, FPL) | 6 | tests green | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P2.2 | `moves/` anchor, shift, polish + constraint tests | 6 | tests green | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P2.3 | `core/solve.ts` + `optimizer2.test.ts` (opt tier) | 6 | added to `OPT_FILES` | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P2.4 | `canonicalize.ts` (D2, loss budget, round-trips, adoption guard) | 6 | budget + fixed-point tests | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P2.5 | `certify.ts` + `OptimizeResult.certificate` | 6 | tests green | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P2.6 | `opts.engine` switch in `optimizeStrategy` (default v1) | 2 | v1 opt tier unchanged | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P2.7 | Exit: core set Max End, v2 ≥ v1 − $1, gap ≤ max($100, 0.01%), runtime within D3 | 6 | `diff-core.md` | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P2.8 | (Only if G9 fails) suffix re-projection | 6 | `bitExact` + goldens unchanged | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P3.1 | Max End goal on core (MC refine, conversion baseline) | 7 | goal tests green | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P3.2 | Max Spending: continuous g(s), regula falsi, boundary proof | 7 | goal tests green | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P3.3 | Earliest Retire: in-solve lock, age bisection, stop reasons | 7 | goal tests green | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P3.4 | Full scorecard all goals; triage every loss | 7, 8.2 | `diff-full.md`; §0.5 complete | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |
| v0-P5.1–5.5 | LP oracle M1–M5 (parallel, test-only) | 12 | per spec | ⏭ | | superseded by LP re-plan 2026-11-06 (§0.7) |

### 0.3 Decisions

| ID | Question | Recommended | Decision | Date |
|---|---|---|---|---|
| D1 | v2 result staleness for saved v1 results | Not stale; `result.engine` diagnostic only | ✅ default accepted | 2026-11-05 |
| D2 | Tie-break among equal policies | Fewest conv. years → earliest → smoothest → taxable before Roth | ✅ default accepted | 2026-11-05 |
| D3 | Runtime budget | median ≤ v1, p95 ≤ v1, max 1.2× v1, browser | ✅ default accepted. **Amended 2026-11-15 at P3.1 check-in (b):** per-case max = max(1.2× v1, 60 s); median and p95 ≤ v1 unchanged (one `proposeSolve` takes 5–15 s, more than v1's whole run on fast plans: A 41 s vs 8 s, worst ratio 9.5× from passes alone). **2026-11-21, median fail after P3.5 (11.8 s vs 9.3):** your call option 1 — profiled, not feasible (`phase3-d3-cheaper.md`). **Amended 2026-11-21 (your call):** median criterion = median of per-run v2 / v1 ≤ 1.0× (paired; robust to a sparse middle of the distribution); p95 ≤ v1 and the per-case cap unchanged; Node and browser | 2026-11-21 |
| D4 | LP oracle blocking? | No | ✅ default accepted (moot after D6: LP is the proposer) | 2026-11-05 |
| D5 | User-facing confidence line | Internal for v2.0 | ✅ default accepted | 2026-11-05 |
| D6 | Phase 1 outcome (go / widen / re-plan) | — | ✅ re-plan around the LP proposer (P1.1 64.8%, P1.3 76.2% < 95%) | 2026-11-06 |
| D7 | Ship HiGHS in the app | Worker-only lazy load | ✅ default accepted | 2026-11-06 |
| D8 | Plans with features the LP does not model | Frozen-constant mode, exact modeling in loss order | ✅ default accepted | 2026-11-06 |
| D9 | Phase 3 checkpoint fails | Stop and report; fallback v1 + contract patches | ✅ default accepted. **2026-11-17, after P3.4 run 2 (92.1%):** not stopping; recover D3 runtime, then class widening (P3.5, ACA first) and re-run the checkpoint after each step | 2026-11-17 |
| D11 | HiGHS limit (H-owned LP 40 s; 8/9 solves end on the 5 s wall clock; G8) | `mip_max_nodes` calibrated to today's per-solve time + looser wall-clock backstop (~8 s); `simplex_iteration_limit` is not honoured MIP-wide (tested) | ✅ your call 2026-11-17. **Applied 2026-11-17 (P3.4a):** `maxNodes` 200, backstop 30 s, not 8 s (the slowest 200-node solve takes 14.9 s: a node limit does not bound the root phase); `phase3-lp-limit.md` | 2026-11-17 |
| D12 | Release shape once Max End is ready: Max End-first (v2 for Max End only, v1 for Max Spending and Earliest Retire) or one cut-over for all goals (plan as written, §7.3, §10) | — (decide with the numbers at the time) | ✅ **One cut-over for all goals (plan as written, §7.3, §10)** — your call 2026-11-21 at P3.6, with run 6 numbers (better > $1K on 50/70 feasible runs, worse 1: M-wideGap-…-r55-aca −$16.8K vs v1 alone; median +$3.2K, owned +$10.1K, mode-owned +$1.6K) and D3 passing in Node (amended). No plan change. Question as asked: ⬜ **open — ask at P3.6**, i.e. when the P3.4 checkpoint and D3 pass (after P3.5 if widening is needed) and before P4.1 starts. Bring: v2 vs v1 Max End gains from the latest `v2-full.json` (2026-11-17: better by > $1K on 49/70 feasible runs, worse on 1; median +$3.2K, owned median +$10.1K); D3 status in Node and the browser; what Max End-first would still need: per-goal `opts.engine` switch (P4.5 is all-goals today), Max End goal wrapper (no-conversion baseline, MC-aware, §7.3), canonicalize (P4.3, round-trip conversions), deterministic LP limit (D11), browser worker pool, a Max End-only UAT slice (§9); and the cost: two engines live at once, G2/G3 deferred, a second release for the outer goals | 2026-11-21 |
| D10 | LP solve approach (P2.3s) | Trust region width 2, warm start, re-centre on edge hits, ≤ 3 passes × 5 s | ✅ recommendation accepted; one entry point `proposeSolve` (`search.ts`). **Amended 2026-11-14 at P2.4 check-in (b):** widths 1 → 2 → 2 (`phase2-propose.md` vs `phase2-propose-w2.md`: worst 0.33% vs 4.57%, median 7.7 s vs 5.0 s, max 15.1 s both) | 2026-11-14 |
| D13 | G10 at Release N: v2 has no MC refine; `mcAware` falls back to v1 | Accept the fallback at N | ✅ your call 2026-11-28. G10 n/a at N; v1's MC path stays until an MC refine exists (§10 N+1 narrowed, §0.7 2026-11-28) | 2026-11-28 |
| D14 | Browser improve pool: before P6.1–P6.3 or with P6.4 | Before P6.2 | ✅ your call 2026-11-28: P6.1 → P6.1a pool → P6.2 → P6.3 → P6.4 | 2026-11-28 |

### 0.4 Gates (latest scorecard run)

| Gate | core | full | Run (file / date) | Notes |
|---|---|---|---|---|
| G1 Max End quality | ✅ 7/7 ≥ v1 − $100 (v2-core.json, D11) | ❌ 86/89 (3 triaged: 1 A accepted, 2 B) | v2-full.json 2026-11-24 (P4.6 step 2 `bbc988b`) | P3.4 checkpoint (vs v1 + verifier): **85/89 PASS** (run 6, 2026-11-17) |
| G2 Max Spending quality | ✅ 3/3 (D, O-owned, P; goal tests) | ✅ 87/89 + 2 triaged (baseline violates the goal) | v2-full.json 2026-11-25 (P4.6 step 3, MS re-scored) | r50-hsa fixed by the floor restart (−$554 → −$54) |
| G3 Earliest Retire quality | ✅ 3/3 (H, D; B as triage) | ✅ 56/66 + 10 triaged (baseline violates the goal) | v2-full.json 2026-11-24 (`50e691e`) | v1 rows failing `pre-59-pre-tax` (5) or `round-trip-conversion` (5) → §0.5 |
| G4 Local optimality | ❌ v2 10/12 (ratchet, P5.8: K-owned $2,609, F-owned $2,668 over; ≤ 0.16 %) | ❌ v2 219/244 (amended rule; P5.7 207/244); v1 57/244 (pre-fix, old rule) | v2-full.json 2026-11-28 (P5.7 + P5.8 ER re-score); v1-core/full.json 2026-10-28 | v2 by goal: ME 78/89, MS 88/89 (boundary only, §0.7 2026-11-28; S open by $500), ER 53/66 (P5.8; max gap $7,058); median gap $2. Triage `phase5-g4.md`. v1 by goal (pre-fix verifier, not re-run, your call 2026-11-28): ME 31/89, MS 7/89, ER 19/66; median gap $2.6K |
| G5 Floor | ✅ v2 (ratchet) | ✅ v2 152/152; v1 ❌ 138/156 (pre-fix) | v2-full.json 2026-11-28 (P5.7); v1-core/full.json 2026-10-28 | v1 fails ME 3, MS 4, ER 11; worst ER $210.0K (D). v1 numbers from the pre-P5.5 verifier |
| G6 Start independence | ❌ v2 5/12 (3 starts within $100) | — | v2-core.json 2026-11-28 (P5.9) | single starts weaker than the default (B-owned, F-owned, G); MS spreads within ~tolerance; K-owned: every start beats the shipped default by ~$6K |
| G7 Stability | ❌ v2 4/12; v1 0/12 | ❌ v1 57/244 (v2 not measured) | v2-core.json 2026-11-28 (P5.9); v1-core/full.json 2026-10-28 | v2 max distance median 0.06 (v1 0.56); fails: 3 near the 0.05 limit, B-owned 0.957, F-owned 0.892, P 0.211, K-owned 0.135, G 0.124; asymmetric spending F-owned, K-owned |
| G8 Determinism | ✅ v1 12/12, v2 7/7 | ✅ 3/3 re-scored | v1-core.json; v2-core.json, v2-full.json 2026-11-17 (D11) | core: v1 all goals, v2 Max End (scorecard re-run); full: the 3 runs that differed under the 5 s wall clock (H-owned, K-owned, M-couple-tradHeavy-…-tips-L0-owned) re-scored alone, policy hash identical |
| G9 Runtime (Node / browser) | — | ✅ Node, all goals (D3 amended, paired, pool 4) / — browser | phase4-timing-pool4.md 2026-11-27 (`f82fce2`) | per-run v2 / v1 median 0.68× (ME 0.97×, MS 0.64×, ER 0.42×; ≤ 1.0), p95 37.4 vs 67.3 s, 0 per-case breaches; v2 faster on 155/244; Max End margin narrowed from 0.78× (2026-11-17) by the post-LP stages; browser pool not built (P6). v1 recorded Node: core median 41.8s / p95 323.4s; full median 24.2s / p95 256.3s / max 2926s (contended, not a D3 baseline) |
| G10 MC-aware | — | — | | D13: v1 fallback accepted at Release N; MC subset not built |
| G11 Engine untouched | ✅ | ✅ | test:fast 2026-10-28 | bitExact + golden CSVs green |
| G12 Presentation | — | ✅ (amended) | v2-full.json 2026-11-24 (`bbc988b`) | Amended 2026-11-24 (same conversion status only). Before: ❌ Max End median conversion years 5 vs v1 0 (v1 0 on 45/89, v2 converts on 7 of them, each +$3.2K…+$47.0K); median shape 1.86 vs 1.84. Same-status runs (82): years 4.5 vs 6, shape 1.52 vs 1.69. MS / ER pass |
| G-C Contracts | ❌ 3/12 (v1) | ✅ v2 244/244 (v1 ❌ 75/244) | v2-full.json 2026-11-24; v1-full.json 2026-10-28 | v1: round-trip-conversion 68 (MS/ER, owned conversions), pre-59-pre-tax 9 (ER) |

### 0.5 Loss triage log

| Scenario × goal | v1 | v2 | Δ | Class (A–D) | Action | Resolved in |
|---|---|---|---|---|---|---|
| M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned · max-end-balance | $89,822 | $73,055 (+ verifier $73,171) | −$16,767 | A — basin (mode-owned bracket-fill conversion drift, model − engine $64K; known since P3.5) | Accepted for the cut-over (your call 2026-11-24, §0.7); exact sizing of clamped bracket-fill windows listed after cut-over (§11) | P4.6 |
| M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-end-balance | $3,654,091 | $3,654,053 | −$38 | B — tie (within the canonicalize budget, $250) | Accepted | P4.6 |
| M-coupleDeath-rothHeavy-r60-ss67-flat-CA-pension-L25pct-modeOwned · max-end-balance | $1,305,268 | $1,305,263 | −$5 | B — tie (within the canonicalize budget, $250) | Accepted | P4.6 |
| A-owned · min-retirement-age | age 61, $42,265 | age 61, $41,189 | −$1,076 | Baseline violates the goal (v1 fails `round-trip-conversion`) | Accepted (§0.7 2026-11-23, extended 2026-11-24) | P4.6 step 1 `50e691e` |
| B · min-retirement-age | age 53, $1,652,871 | age 55, $2,433,302 | +2 yr | Baseline violates the goal (v1 fails `pre-59-pre-tax`) | Accepted (§0.7 2026-11-23) | P4.6 step 1 `50e691e` |
| B-owned · min-retirement-age | age 53, $1,807,078 | age 55, $2,497,921 | +2 yr | Baseline violates the goal (v1 fails `pre-59-pre-tax`) | Accepted (§0.7 2026-11-23) | P4.6 step 1 `50e691e` |
| F · min-retirement-age | age 54, $504,590 | age 59, $3,795,356 | +5 yr | Baseline violates the goal (v1 fails `pre-59-pre-tax`) | Accepted (§0.7 2026-11-23) | P4.6 step 1 `50e691e` |
| F-owned · min-retirement-age | age 54, $503,731 | age 59, $3,890,402 | +5 yr | Baseline violates the goal (v1 fails `pre-59-pre-tax`) | Accepted (§0.7 2026-11-23) | P4.6 step 1 `50e691e` |
| M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age | age 50, $4,924,204 | age 50, $4,916,090 | −$8,114 | Baseline violates the goal (v1 fails `round-trip-conversion`) | Accepted (§0.7 2026-11-23, extended 2026-11-24) | P4.6 step 1 `50e691e` |
| M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned · min-retirement-age | age 56, $115,273 | age 56, $112,342 | −$2,931 | Baseline violates the goal (v1 fails `round-trip-conversion`) | Accepted (§0.7 2026-11-23, extended 2026-11-24) | P4.6 step 1 `50e691e` |
| M-wideGap-tradHeavy-r50-ss62-high-IL-hsa-L25pct-modeOwned · min-retirement-age | age 45, $1,737,194 | age 47, $3,656,023 | +2 yr | Baseline violates the goal (v1 fails `pre-59-pre-tax`) | Accepted (§0.7 2026-11-23) | P4.6 step 1 `50e691e` |
| M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned · min-retirement-age | age 55, $3,682,405 | age 55, $3,410,518 | −$271,888 | Baseline violates the goal (v1 fails `round-trip-conversion`) | Accepted (§0.7 2026-11-23, extended 2026-11-24); size suggests a round-trip-free search inside the solve could recover value (option 2, later candidate) | P4.6 step 1 `50e691e` |
| X-fireopt-optimized · min-retirement-age | age 54, $2,709,188 | age 54, $2,684,622 | −$24,566 | Baseline violates the goal (v1 fails `round-trip-conversion`) | Accepted (§0.7 2026-11-23, extended 2026-11-24) | P4.6 step 1 `50e691e` |
| M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending | $128,493/yr | $127,809/yr | −$684 | Baseline violates the goal (v1 fails `round-trip-conversion`: conversions and Roth draws in the same years, ages 67–92) | Accepted (§0.7 2026-11-24, G2 rule) | P4.6 |
| M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending | $115,852/yr | $115,308/yr | −$544 | Baseline violates the goal (v1 fails `round-trip-conversion`: ages 69, 71–74) | Accepted (§0.7 2026-11-24, G2 rule) | P4.6 |
| M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending | $65,458/yr | $64,904/yr | −$554 (tol $500) | A — basin (v1 clean; v2 certificate floorMargin +$13,371: a raw seed ends higher than the shipped policy at the shipped spend; v2 stops mode-owned conversions at 59 by drawing taxable, v1 converts to 61) | Fixed: floor restart (step 5b, `FLOOR_MARGIN` $100) → $65,404/yr (−$54, within tolerance); MS re-score 0 worse. Earlier pool-start experiment (+$323, 13 worse) not adopted (`experiments/p46-ms-pool-start.*`) | P4.6 step 3 |

### 0.6 Session log

| Date | Tasks touched | Result | Next |
|---|---|---|---|
| 2026-10-25 | Plan written | — | P0.1 |
| 2026-10-25 | P0.1–P0.7 ✅; P0.8–P0.10 🟨 | Early core: G5 fails on G (preset beats v1 by $3.0K); G7 fails on S (dist 0.65), G, R | v1 core finish, P0.10 full |
| 2026-10-25 (2) | P0.8–P0.11 | v1 core gates: G4 ❌ 12/12 (gaps $1.1K–$43.0K; Max Spending D $20.9K, O-owned $2.5K, P $2.4K; Earliest Retire B-owned $43.0K, Z65 $8.8K); G5 ❌ G (preset +$3.0K); G7 ❌ 12/12 (dist up to 1.00); G8 ✅; G-C ❌ 3: round-trip conversions on outer goals (O-owned, Z65, B-owned) — v1 only collapses round-trips for Max End; B-owned ships pre-59 pre-tax draws (v1 clamp not verified). Reproduction vs study: G, R, S, Z58, Z65, P-spend, D-spend all Δ $0. G7 symmetry limited to spending nudges (returns are convex by nature) — interpretation of §8.1, not a threshold change | P1.1 |
| 2026-10-28 | P0.8 fix, P0.10 ✅ — **Phase 0 complete** | v1 full: 244 runs, 0 errors. The first full merge had 243: a shard read another shard's half-written raw file, threw, and dropped I-owned · min-retirement-age; fixed with atomic writes + missing-run check (`a285901`). Cached full re-run 2.7s, byte-identical. Gates (full): G4 ❌ 187/244, G5 ❌ 18/156, G7 ❌ 187/244, G-C ❌ 75/244, G11 ✅. v1 G4 failures are broad (every tag ≥ 40%), largest on Earliest Retire (max $246.0K) | P1.1 (new session, `phase1-session-prompt.md`) |
| 2026-11-05/06 | P1.1 ✅, P1.3 ✅, P1.2 ✅ — **Phase 1 complete**; D1–D5 defaults accepted | Crude 64.8%, crude+ 76.2% at v1 + verifier − $100 (§5 bar 95%); 35 of 58 remaining losses unchanged under 4× seeds and 3× budget. D6 = re-plan around LP. LP spec class covers 74/244 runs (NIIT 69, senior bonus 48 excluded most) | Re-plan review (`replan-lp-draft.md`) |
| 2026-11-06 | Re-plan applied; D7–D9 defaults accepted | §2, §3, §6, §7, §12, §13, §14 and task table rewritten for the LP proposer; old P2/P3/P5 rows ⏭ (v0-*), test inventory → P5.x; `phase2-session-prompt.md` written | P2.1 (new session) |
| 2026-11-14 | P2.1 ✅, P2.2 ✅, P2.3 ✅; P2.3s 🟨 | HiGHS 1.15.4 worker-only (main chunk free of it, guard verified). Fidelity < $0.01: 20 zeroReturnSingle, 38 golden (A–P, run-outs), 6 hand-plan piece tests, v1 output (B/F/H/K/O ME, D MS). Model ~1,000–1,150 cols, 170–305 binaries; fixed solves 6–108 ms; free solves 10/19 > 20 s (gap 0.3–5%), 5 s incumbent within 1.3% of 20 s. Spike (warm start + trust region) code committed; report pending at session end | P2.3s results → decision → P2.4 (`phase2b-session-prompt.md`) |
| 2026-11-14 (2) | P2.3s ✅ (D10), P2.4 ✅ (D10 amended), P2.5 ✅, P2.6 ✅ — **Phase 2 complete** | D10: trust region, `proposeSolve` (`search.ts`); after NIIT binaries width 2 left G/I/X-fireopt-optimized up to 4.6% short → widths 1 → 2 → 2 (worst 0.33%). NIIT + senior bonus exact (1 binary/yr each, A.2 copied). Frozen-constant mode: residuals on balances, availability, cash, ord, PI, gains, NII, state; engine cross-checks $0.000. **Exit table (`phase2-exit.md`): fidelity 178/178, worst Δ $0.0000; solve median 5.3 s / p90 10.0 / max 12.8 (Node, ≤ 3 × 5 s), ≤ 5 s 42/89; infeasible 18 = run-outs 18.** Open: no full-set plan has a taxable lump sum (hand plan only); residuals are exact only at the reference policy (D8), so feature-heavy plans rely on the engine refine | P3.1 (new session, `phase3-session-prompt.md`) |
| 2026-11-15 | P3.1 ✅; D3 amended | Realize + passes on the full set (Max End, crude pass 0): 59/89 adopt the LP; realize residual median $8, max $39.7K (> $100 on 20/59: mode-owned conversion drift, frozen features, late-year trust-region/linearization residue); passes alone ≥ v1 − $100 on 50/69; 16.0 s median, 40.8 s max, 0 breaches of D3 = max(1.2× v1, 60 s). Model gained four free-mode engine rules the fidelity tests could not see (draw-or-sweep, tax-from-brokerage pull, IRMAA cliff margin, RMD rate where the reference emptied pre-tax). Open: mode-owned bracket-fill conversions are frozen per pass (candidate for P3.5) | P3.2 (`phase3b-session-prompt.md`) |
| 2026-11-16 | P3.2 ✅, P3.3 ✅, P3.4 ⛔ | v2 solve built (seeds + grid + jump, LP from best improved seed, moves). Checkpoint **76/89 = 85.4% < 95% → FAIL** (vs v1 alone 96.6%); below crude+ on 8 (R-owned −$34.3K); runtime median 10.0 s, p95 31.2 s, 0 D3 breaches. Open: (1) improve every seed (crude+ does; runtime allows ~2×) before calling it a D9 fail; (2) ACA 5/11 → P3.5 first in line; (3) HiGHS wall-clock limit breaks determinism (K-owned, G8); (4) round-trip conversions on 12 owned runs (P4.3) | Your D9 call |
| 2026-11-16 (2) | P3.4 re-run (your option 1) | Every crude+ seed improved at 60K + grid top 3: **82/89 = 92.1% < 95% → FAIL** (3 short); below crude+ on 0; runtime median 20.4 s > v1 19.5 (D3), p95 70.8, H-owned 70.8 s > 60 s cap; seeds stage now the largest cost (median 10.6 s) | New session (`phase3c-session-prompt.md`): your D9/D3 call |
| 2026-11-17 | P3.4 run 3 (your option 1 then 2; D11) | Tracker G1 row fixed (run 1 numbers). Seed-stage levers replayed offline: only a lossless memo survives (9–18% fewer projections, identical output). Run 3: 82/89, median 18.8 s, H-owned 71.6 s; 3 LP-limited runs differ from run 2 (G8). **v1 baseline seconds are ≈ 3× v1 solo (8-shard contention); like-for-like v2 = 3.5–8× v1 on C/D/T/K, LP stage alone > v1's whole run** | Your call: how D3 is measured / what it should be |
| 2026-11-17 (2) | P3.4 D3 re-timing (your option 1) | Like-for-like v1 vs v2: v1 median 11.4 s (recorded 19.5), v2 20.5 s → median FAIL by 9 s; p95 pass; 8 per-case breaches against the fresh v1 times. v1-full.json seconds are not a usable D3 baseline (contention + 2 suspend outliers) | Your D3 call |
| 2026-11-17 (3) | P3.4 parallel seeds (your option 1) | `solveParallel` + Node worker pool (`4b0276a`), same output as `solve` (opt test, incl. a 2031 clock). **Pool-4 re-time: D3 passes in Node** — v2 median 9.3 s vs v1 9.4, p95 34.4 vs 48.8, 0 per-case breaches, v2 faster on 52/89. D12 (Max End-first?) added as a question for P3.6 | `phase3d-session-prompt.md`: your call on D11 → P3.5 |
| 2026-11-17 (4) | P3.4a ✅ (D11 applied) | LP-stage replay study (`lpLimit.study.test.ts`): `maxNodes` 200 + 30 s backstop keeps 82/89 and the LP time (median 9.6 s vs 10.1), never hits the backstop, and is deterministic (stall-50 re-run identical 89/89). `PROPOSE_DEFAULTS` changed; opt tests green | Scorecard checkpoint + pool re-time on D11, then P3.5 (`phase3d-session-prompt.md`) |
| 2026-11-17 (5) | P3.4 run 4 (D11 on the pipeline) | Tracker hashes fixed (P3.4 run 3 / re-time / pool / P3.4a). Full scorecard on D11: 82/89, same 7 failures, 0 below crude+, 78/89 policies as run 3 (5 worse, 0 better: the replay's prediction). G8: the 3 wall-clock runs re-scored identical 3/3. Pool-4 re-time: D3 pass in Node, v2 9.1 s vs v1 9.5 (margin 0.4 s), v2 output = scorecard 89/89. Core (D11): deterministic + idempotent 7/7, ≥ v1 7/7, ≥ v1 + verifier 6/7 | P3.5 ACA (formulation approved): build + fidelity, LP replay, checkpoint |
| 2026-11-17 (6) | P3.5 🟨 (ACA ✅ `a99c271`) | ACA exact (premium regimes, `acz` breakpoints, tangent bands; fidelity exact 9 plans × 2 + hand walk). Replay and checkpoint run 5: **83/89**, one change (+$698). Worst loss is mode-owned conversion drift (model − engine $64K), not ACA. A fixed extra column moved ~20 non-ACA plans ±$5K: node-limited noise ≫ several failing margins (`phase3-aca.md`) | Mode-owned conversions (formulation to you first) |
| 2026-11-17 (7) | P3.5 bracket-fill sizing (your approval) | Mode-owned conversions: 21/42 mode-owned plans are bracket-fill (the rest `off`); drift $33K–$186K stalled the LP on 15. Built engine-measured sizing (`convSizing.ts`, `addConvSizing`); two fixes on the way (measure at the realized split, not the window's: F spilled; slopes from any two share directions: corner references gave hTr = 0). Diagnostic: G +$3.4K, wideGap-balanced-r65 +$2.3K would flip; wideGap-r55-aca still short. Replay refs and baselines kept in `docs/optimizer-confidence/lplimit/` | `phase3e-session-prompt.md`: replay → checkpoint → D3 → D12 |
| 2026-11-17 (8) | P3.5 replay + checkpoint run 6 + pool-4 re-time; deviation approved | Tracker matched `git log`. Replay 85/89 (G, wideGap-balanced-r65 flip; 18 movers all bracket-fill, 64 others identical). **Checkpoint run 6: 85/89 (95.5%) PASS**, exactly the replay. **D3 median FAIL** in the pool-4 re-time: v2 11.8 s vs v1 9.3 (ACA + bracket-fill LP solves slower; reverting either alone does not pass). D12 numbers gathered (better > $1K on 50/70, worse 1; median +$3.2K, owned +$10.1K) but not asked | Your D3 call (`phase3f-session-prompt.md`) |
| 2026-11-21 | P3.5 D3 option 1 (your call): profile + feasibility | Tracker matched `git log`. Option 1 profiled before building: D3 median needs ≤ ~2% of the ACA + bracket-fill cost kept (25% kept → 10.4 s vs v1 9.3); the cost is the sizing model itself (whole MILP harder, not starts or big-Ms); best targeted lever (G's `cvz`) halves G-type solves only. Robust measures unchanged: per-run median 0.78×, total 1,185 vs 1,299 s, p95 33.6 vs 49.7. No code changed (`phase3-d3-cheaper.md`). Your call: D3 amended (paired ratio) → passes in Node. **D12: one cut-over** (P3.4–P3.6 ✅, Phase 3 complete) | P4.1 (`phase4-session-prompt.md`) |
| 2026-11-21 (2) | P4.1 🟨 (design + step 1) | Design put to you and approved: cheap probes + LP (§7.3 amended), G2 tolerance (§8.1 amended). Model gains a Max Spending mode (multiplier column `spS`, legacy row, objective = lifetime real spend; draw-or-sweep and tax-from-brokerage big-Ms valid over the m range); Max End LP text identical 89/89 | P4.1 step 2 (`phase4b-session-prompt.md`) |
| 2026-11-23 | P4.1 ✅ (steps 2–5) | Tracker matched `git log` (only the step 1 hash was missing from the P4.1 row). Spend helpers (estimate = v1's opening level 8/8), spend-mode model tests (+ end-value tie-break, Max End LP text 89/89), `spendPasses`, `maxSpend` + `v2.ts` routing, goal tests 10/10. Paired sample 13 plans: G2 13/13, v2 / v1 median 0.65×, 0 breaches. Three design details found by measurement (seed-boundary LP reference, width-1 passes, only improved probes bound hi), all inside the approved §7.3 design. Fast-tier timeouts seen twice under desktop load in unrelated tests (crude, moves), green on re-run | P4.2 (`phase4c-session-prompt.md`) |
| 2026-11-23 (2) | P4.2 ✅ | Tracker matched `git log` (P4.1 step 5 hash filled in). Design put to you and approved (projection walk, cheap stop reason, one locked solve; G3 baseline-violation triage). Lock inside the LP (Max End LP text 89/89), `earliestRetire` + routing, goal tests 5/5. Paired sample 18: G3 15/18 + 3 triage (v1 needs pre-59 pre-tax draws), v2 / v1 median 0.83× after cutting the final solve's budgets (full budgets 1.87×: recorded v1 timings were inflated by load), 0 breaches | P4.3 (`phase4d-session-prompt.md`) |
| 2026-11-23 (3) | P4.3 ✅ | Tracker matched `git log` (only the P4.2 step 2 hash `5d41de6` was missing). Design put to you and approved (τ = B/16, guard Max End only); round-trip vs budget conflict put to you (contract wins, `roundTripCost`). Canonicalize study 17: budget, fixed point and contracts 17/17. Light baseline chosen from a paired sample: v2/v1 median 0.88× (v1 on `APP_OPTIONS`; a first v1 pass without them ran 2–2.4× faster and was discarded). G12 at risk: v2 ships conversions on 5 of 9 sample runs where v1 adopted its baseline (each beats v2's baseline by > `CONVERSION_MIN_GAIN`) | P4.4 (`phase4e-session-prompt.md`) |
| 2026-11-23 (4) | P4.4 ✅ | Tracker matched `git log` (P4.3 hash `d2031ec` filled in). Design put to you and approved (gapBound = local gap; no lpBound for Max Spending). Certify built for all three goals; bound units checked on Z58 passes (bound ≥ model score − $1/yr, within 1%). Sample: model-side gap +$316 (Z58) to +$35K (B, ships the walk's seed: P4.6 triage candidate); floor never beats v2 once only goal-meeting seeds count. Cost ≤ 0.43 s, paired median +0.012× | P4.5 (`phase4f-session-prompt.md`) |
| 2026-11-24 | P4.5 ✅ | Tracker matched `git log` except the P4.4 row ("(this commit)" → `15a5454`). Shape put to you and approved: option (a) wrapper, `mcAware` v2 → v1, in-process now. Switch + app path built, `optimizer.ts` untouched. Paired in-process sample 34 runs: v2 / v1 median 2.11× (Max End 2.50×, 3 breaches) — D3 needs the browser pool (P6). MS below G2 on 2 sample plans (P4.6). Stopped a P4.3-session wait loop that had polled for ~15 h (its `grep` never matched the trimmed output; result already in `phase4-canonicalize.md`) | P4.6 (`phase4g-session-prompt.md`) |
| 2026-11-24 (2) | P4.6 🟨 (steps 1–2) | Full scorecard all goals 244/244, 0 errors. Step 1 `50e691e`: Earliest Retire proofs round-trip-free → G-C 0/244; G2/G9 gates to the amended text. Step 2 `bbc988b`: Max Spending boundary push (X-fireopt-2026-05-29 −$5,473 → −$241); G3 triage rule extended (round-trip); r55-aca class A accepted. G1 86/89 (triaged), G2 86/89, G3 56/66 + 10 triaged | P4.6: G2 triage, G12, G9 |
| 2026-11-24 (3) | P4.6 🟨 (resume) | Tracker matched `git log` except P4.6 step 2 ("(this commit)" → `bbc988b`), no session-log row for steps 1–2, §0.4 still on run 6. Fixed. G12 broken down: driven by 7 Max End runs where v2 converts and v1 adopted its baseline (all + $3.2K…+$47.0K) | G12 amended (your call) → ✅; G2 investigate first; G9 paired re-time after G2 |
| 2026-11-24 (4) | P4.6 🟨 (G2) | G2 round-trip triage rule (your call, §0.7): r60-aca −$684, rretired −$544 → §0.5. r50-hsa −$554 class A. Experiment (Max Spending re-scored 89/89, 4 workers, 11 min): every seed-stage `pool` policy as a probe start → r50-hsa +$323 and rretired +$486 pass, but 13 runs worse (worst M-wideGap-taxableHeavy-r65-aca −$1,339) and 3 new G2 failures (F −$835, R-owned −$671, X-fireopt-optimized −$598); 50/89 policies identical, median s 25.4 → 23.0. Not committed; patch and per-run results in `experiments/p46-ms-pool-start.{patch,json}`; v2-full.json restored. Finding: Max Spending answers move by ~$500 with the probe start alone, the size of the G2 tolerance | `phase4h-session-prompt.md`: r50-hsa, then G9 |
| 2026-11-25 | P4.6 🟨 (G2 step 3) | Tracker matched `git log`; P4.6 evidence lacked `f18c14c` and `426838e` (added). r50-hsa: two cheap candidates measured, proposed, approved with a $100 trigger margin; floor restart built (step 5b). MS re-score: 0 worse, 87/89 identical, r50-hsa −$554 → −$54, G2 87/89 + 2 triaged → **G2 settled**. Note: a `--only` re-score rewrites `v2-full.json` with the subset (the merge keeps selected runs only); MS records spliced back into the 244-run file, reports regenerated with `--report-only` | G9 paired pool-4 re-time, all goals (alone on the machine) |
| 2026-11-27 | P4.6 🟨 (G9 run) | Tracker matched `git log`. G9 paired pool-4 re-time (all goals, 1 shard, alone, 2 h 8 m, `phase4-timing-pool4.md`): outputs match v1 244/244, v2 244/244. Per-run v2 / v1 median: all 0.68×, Max End 0.97×, Max Spending 0.64×, Earliest Retire 0.42×; p95 v2 ≤ v1 on every goal (37.4 vs 67.3 s all); 0 per-case breaches → **D3 passes in Node on every goal**. Max End v2 median 14.9 s vs 11.8 s on 2026-11-17 (v1 unchanged, ±0.04 s): seeds and LP unchanged per plan, +2.7 s median in the Phase 4 stages after the LP (canonicalize / certify), margin 0.78× → 0.97× | close P4.6 (your go), then Phase 5 |
| 2026-11-27 (2) | P4.6 ✅ | Your go: P4.6 closed on G9 (`f82fce2`); §0.1, §0.4 G9, P4.6 evidence updated; P4.7 ⏭ (not needed) | `phase5-session-prompt.md`: P5.1 inventory |
| 2026-11-27 (3) | P5.1 ✅ | Read and classified the 13 v1-side opt files (no runs, no code): `phase5-inventory.md`. 87 runtime cases: property 60, v1-internal 5, value pin 10, no optimizer 12; v2 reading 43 pass / 15 check / 2 fallback for properties. Borderline list and P5.2 routing proposal for your review | `phase5b-session-prompt.md`: borderline decisions, then P5.2 |
| 2026-11-27 (4) | P5.2 ✅ | Your calls: 6 borderline recommendations, routing, timeouts option 1. Routing built; v1 opt tier unchanged (131/131, snapshot bit-identical); v2 pins recorded (snapshot, audit) with before/after tables; samplePlan v2 in process ME 59.7 / MS 40.4 / ER 29.8 s. Final v2 `test:opt` 18/18 (129 + 2 v1-only skipped), v1 18/18 | `phase5c-session-prompt.md`: P5.3 |
| 2026-11-27 (5) | P5.3 ✅ | Tracker matched `git log`. Measured v2 + verifier cost on the 12 core runs (v2 305 s, verifier 74 s solo). Two frozen-verifier artefacts found on v2 (K-owned pre-retirement windows dropped; round-trip / pre-59 gains on B-owned, Z65). Your calls: all recommendations, option (a). Built the scorecard-core ratchet (`ecc32ea`, 3 opt files, v2 only) and recorded baselines (`50a70d8`); `optimizerAudit` v1 only. v2 ratchet 12/12 (152 s wall, parallel); v1 audit 6/6; fast 1624 passed | `phase5d-session-prompt.md`: P5.4; open: verifier fix (option (b)) for G4 |
| 2026-11-27 (6) | P5.4 ✅, P5.5 🟨 | `test:opt:engines` added and run alone: v1 131 passed (283 s), v2 135 passed (730 s), both green. Your call: option (b) verifier fix, scope fix + fast tests (§0.7 2026-11-27) | P5.5 |
| 2026-11-27 (7) | P5.5 ✅ | Verifier fix (option (b)): earliest-window expansion and contract-clean adoption / floor / boundary; 3 fast tests written first and seen failing on the unpatched verifier. Fast 1627 passed; v2 ratchet 12/12 on the old baselines. Stopped at step 2 (your call): no re-record, no G4/G5 runs | `phase5e-session-prompt.md` |
| 2026-11-28 | P5.6 ✅, P5.7 🟨 | Tracker matched `git log` (P5.4 `fbde3d4`, P5.5 `15b9342`, prompt `b537022`). Ratchet re-recorded on the P5.5 verifier (one file at a time, alone): K-owned gap $47,883 → $2,609 and `baseMatches` true; B-owned gap $149,381 → $118,918, boundary infeasible; Z65 $349 → $348 (clean path of the same size; real). B-owned's $119K is real (no pre-59 conversions in v2). Check 12/12 | P5.7 proposal (verifier on for v2, full set) |
| 2026-11-28 (2) | P5.7 ✅ | Your go: v2 full set with the verifier (61 min, workers 2). G8 244/244 identical, G-C 244/244, G5 152/152, G4 175/244 (ME 78/89, MS 56/89, ER 41/66). ER fails class A (end-balance refine at the solved age); MS reading of G4 open. v1 verifier left pre-fix (your call) | Phase 5 exit question |
| 2026-11-28 (3) | Phase 5 exit question; P5.8, P5.9, P6.1a (new) | `test:opt:engines` alone at `19ccc7c`: v1 131 passed (18 + 3 skipped files), v2 135 passed (20 + 1 skipped), 16 min wall, both green. Your calls: ER class A fixed before exit (P5.8); MS G4 boundary only (applied: gates.ts, report re-generated, G4 207/244); G6 / G7 on core (P5.9); G10 v1 fallback at N (D13); browser pool before P6.2 (D14) | `phase5f-session-prompt.md`: P5.8 |
| 2026-11-28 (4) | P5.8 ✅ | Cause: ER solve finds the value but its improves climb through round-trips the P4.6 proof rejects (raw seed shipped on B-owned, M-wideGap-r60); mode-owned under-converged. Option A (your call) measured and not adopted (8 worse); B + `holdLock`, step 7 on every plan (your calls): G4 ER 41 → 53/66, 25 better / 0 worse, full G4 219/244, ratchet B-owned $2 / Z65 $20. 8 residuals ≤ $7,058 accepted (your call) | P5.9 |

### 0.7 Plan change log

| Date | Section | Change | Why |
|---|---|---|---|
| 2026-10-25 | 4.1, 8.3, 10, P4.4, P7.2–7.3 | No PRs: CI matrix replaced by local `test:opt:engines`; integration is a local merge into `main` | Your call |
| 2026-10-25 | P0.8 | Evidence "core run < 3 min" → "cached re-run < 3 min" | First v1 core run re-optimizes each case 7× (base, 4 nudges, determinism, idempotence), ~15+ min; agreed |
| 2026-11-05 | P1.3 (new), D6 | Before D6: crude+ = crude seeds + v1's preset and bracket-fill conversion screens, audit budget 60K, re-scored on P1.1's losing runs. ≥ 95% at threshold → D6 widen (seed family + budget into Phase 2, §6); else re-plan around LP | P1.1 at 64.8%, losses broad but tracking budget and starting points rather than a tag; your call |
| 2026-11-06 | D6 | Re-plan around the LP proposer agreed; §2, §6, §7, §12, §13 and P2–P5 rows to be replaced per `replan-lp-draft.md` once reviewed | Your call after P1.3 |
| 2026-11-06 | 2, 3, 4.4, 5, 6, 7, 11, 12, 13, 14; tasks | Re-plan applied per `replan-lp-draft.md`: v2 = LP proposal + crude+ seeds → moves; Phase 2 LP core, Phase 3 Max End + checkpoint (D9) + class widening, Phase 4 goals/canonicalize/certify/switch, Phase 5 test inventory (old P4.1–P4.4 → P5.1–P5.4); old P2.x, P3.x, P5.x rows ⏭ as v0-*; D7–D9 added | Your approval of the draft and D7–D9 defaults |
| 2026-11-15 | 3 (D3), 0.3 | Per-case runtime cap max(1.2× v1, 60 s) instead of 1.2× v1 | P3.1 check-in (b): the HiGHS solve floor exceeds v1's whole run on fast plans; your call |
| 2026-11-17 | P3.6, D12 (new) | Question only: Max End-first release vs one cut-over, asked at P3.6 (before P4.1). §1–14 unchanged until you answer | Your request: decide when Max End is close to shipping |
| 2026-11-17 | P3.5 (bracket-fill sizing) | Headroom H and its split slopes measured through the engine (finite differences at the realized split) instead of a copy of P:700-790 in `constants.ts` | Exact at the measured split; a copy would need HSA/TIPS/QCD/lump-sum state the rows don't expose; your approval |
| 2026-11-21 | 3 (D3), 0.3 | Median criterion: median of per-run v2 / v1 ≤ 1.0× instead of v2 median ≤ v1 median; p95 and per-case cap unchanged | v2's middle is sparse (D11 pass: 8.9, 9.1, 10.0 around v1 9.3): a few plans ±1 s flip the old verdict while the paired ratio (0.77× → 0.78×), total (1,066 → 1,185 s vs 1,299) and p95 held; option 1 could not reach it without dropping sizing (`phase3-d3-cheaper.md`); your call |
| 2026-11-21 | 7.3 (Max Spending), P4.1 | Engine probes are warm-started improves, not full solves; one seed stage + one LP max-s per run | Full solve per probe ≈ 6–10 × ~11 s = 4–6× v1; D3 budget ≈ 1.9 v2 Max End solves (v1 MS ≈ 1.45× v1 ME); your call at P4.1 |
| 2026-11-21 | 8.1 (G2) | v2 spend ≥ v1 spend − max($500, 0.25% of v1) | Both bisections stop at that tolerance (v1 `SWL_TOL_ABS/REL`, verifier `SPEND_TOL`); your call at P4.1 |
| 2026-11-23 | 7.3 (Earliest Retire), P4.2 | Age search is a projection walk down from the start age (an age is proven by one locked policy that funds it: the next-older age's policy, then the locked seeds); at the first unproven age one locked improve (8K) from the best known policy, continuing the walk if it funds it; stop reason from unlocked seeds then one unlocked improve (not a full unlocked solve); one full locked v2 solve (lock inside the LP) at the answer age. The LP's role is that solve, not a per-age feasibility answer | Seeds alone reach v1's age on 55/63 full-set runs (< 0.1 s per plan, never below v1); an LP feasibility answer per age costs one HiGHS solve (5–15 s) per age, past v1's whole run on fast plans; estimated per-run v2 / v1 median 0.67–0.83×; your call at P4.2 |
| 2026-11-23 | 8.1 (G3), 0.5 | Where v1's own result fails `pre-59-pre-tax` (B, B-owned, F, F-owned, M-wideGap-tradHeavy-r50, M-single-tradHeavy-r55 on the full set), a later v2 age is a §0.5 triage entry (class: baseline violates the goal); the lock clause stays absolute; G3's text unchanged | v1's age there needs pre-59 pre-tax draws, so no locked result can meet both "age ≤ v1" and "no pre-59 draw"; your call at P4.2 |
| 2026-11-23 | 7.3 (Max End, canonicalize), P4.3 | Max End baseline = a light solve with conversions off (`BASELINE_SOLVE`, Earliest Retire's light budgets) + an 8K warm improve, not a full solve; adoption guard Max End only (as v1); D2 moves accepted locally (loss ≤ τ = B/16, key strictly lower) under the cumulative budget so canonicalize twice = once | Paired sample 16: light 0.88× v1 vs full 1.04× (1 breach) for the same baseline within $53; v1's baseline fields and `applyResultToPlan` are Max End semantics; a cumulative budget alone cannot give a fixed point (`phase4-canonicalize.md`); your calls at P4.3 |
| 2026-11-23 | 7.3 (canonicalize), 8.2 | Round-trip removal is outside the loss budget when no fix within τ / B clears a year: the cheapest round-trip-free rewrite is taken and its loss reported as `roundTripCost`; B covers every other change | A round-trip is not value-neutral when the conversion tax is paid from brokerage (M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned: −$4,854 vs B $115); §8.2's contract blocks; v1 removes round-trips unconditionally; your call at P4.3 |
| 2026-11-23 | 2 (`certificate`), P4.4 | Field meanings fixed: `gapBound` = what one budgeted round of v2's moves still gains from the shipped policy (goal-meeting, not adopted), not `lpBound − metric`; `lpBound` = the best LP pass's MILP dual bound (model-side, trust region and linearization; Max End and Earliest Retire only, no frozen features); `floorMargin`, `seedSpread`, `inversions` as the verifier's quantities measured with v2's own seeds, candidates and rates. Carried on `V2Result` until P4.5 (`OptimizeResult` is in the frozen optimizer.ts) | §2 named the fields without definitions; the verifier must stay independent (§1.5); Max Spending's LP solves a range-limited multiplier; your calls at P4.4 |
| 2026-11-24 | 2 (`opts.engine`), P4.5 | The switch lives in a wrapper, `src/engine/optimizeEngine.ts` (`optimizeWith`, `prepareEngine`, `DEFAULT_ENGINE`), not in `optimizeStrategy`; `EngineResult = OptimizeResult & { engine; certificate? }`. An `mcAware` v2 call runs on v1 until v2 has an MC refine. v2 runs in process in the worker until the browser pool (P6) | `optimizer.ts` stays frozen and byte-identical (no import cycle through `CONVERSION_MIN_GAIN`, no hidden HiGHS handle in a sync API); your calls at P4.5 |
| 2026-11-24 | 8.1 (G3), 0.5 | The 2026-11-23 G3 triage rule extends to v1 results failing `round-trip-conversion`: a later age or a lower metric at the same age is a §0.5 entry (baseline violates the goal). Earliest Retire proofs are round-trip-free (option 1) | v1's age or metric there relies on round-trips (in lock years they reach pre-tax money before 59), which the contract blocks for v2; 5 full-set runs (A-owned −$1.1K … M-wideGap-tradHeavy-r60-NY −$271.9K); your call at P4.6 |
| 2026-11-24 | 0.5, 11 | M-wideGap-tradHeavy-r55-…-aca-modeOwned Max End (−$16.8K vs v1, class A: v2 + verifier $73.2K vs v1 $89.8K) accepted for the cut-over; exact sizing of clamped mode-owned bracket-fill windows moves to after cut-over | Root cause known since P3.5 (sizing linearization at the realized split, model − engine $64K); a fix is a `model.ts` change with the LP text-identity check; your call at P4.6 |
| 2026-11-24 | 8.1 (G12) | G12 compares only runs where both engines agree on converting or not | Max End failed on medians alone (v1 0 conversion years on 45/89, v2 converts on 7 of them, each +$3.2K…+$47.0K, adopted by v1's own guard rule); on the 82 same-status runs v2 is smoother (4.5 vs 6 years, shape 1.52 vs 1.69). The gate guards schedule shape, the value call is G1–G3; your call at P4.6 |
| 2026-11-24 | 8.1 (G2), 0.5 | The G3 triage rule (baseline violates the goal) applies to G2: where v1's Max Spending result fails `round-trip-conversion`, a v2 spend below v1 − tolerance is a §0.5 entry; G2's text unchanged | v1's spend there relies on round-trips (conversion and Roth draw in the same year), which the contract blocks for v2: M-couple-balanced-r60-aca-owned, M-single-tradHeavy-rretired-owned; your call at P4.6 |
| 2026-11-28 | 8.1 G4 | Max Spending G4 is judged by the boundary only (verifier cannot fund spend + tolerance); the end-value gap at the solved spend no longer counts. `gates.ts` + `gates.test.ts` | P5.7: 32 of 33 MS fails were end-balance slack with the boundary closed; §8.1's own wording is "leftover ≤ one bisection tolerance"; your call |
| 2026-11-28 | 10, D13; 0.2 P5.8, P5.9, P6.1a (new) | Release N+1 keeps v1's MC-aware path (G10 fallback accepted at N) until an MC refine exists. New tasks: P5.8 ER refine before the Phase 5 exit; P5.9 start hooks + G6 / G7 on core (full at RC1); P6.1a browser improve pool before P6.2 | Phase 5 exit question; your calls 2026-11-28 |
| 2026-11-27 | 4.4, P5.5 (new) | Frozen verifier reviewed and changed (option (b)): (1) policies are expanded and audited from their earliest window, not from person A's retirement age (v2 converts while only the spouse is retired); (2) the audit adopts a move, and the floor and boundary checks count a policy, only when its projection passes the contract: no conversion + Roth draw in one year when the policy owns conversions, no pre-tax draw before the lock age (Earliest Retire). The gap becomes "best contract-clean policy found − metric". v1 results that already break the contract (G3 triage) get gap ≈ 0 from a dirty base | P5.3: on v2 the frozen verifier scored K-owned on a different policy ($1.345M vs metric $1.724M) and reached B-owned / Z65 gains and B-owned's "feasible at 54" only through round-trips and pre-59 draws; your call |
| 2026-11-14 | P2.3s (new) | Solve-time spike (warm start + trust region) inserted before P2.4 | Free-mode MILP over 20 s on 10/19 plans vs spec G4 ≤ 5 s; your call at the P2.3 check-in |

## 1. Principles

1. **Measure before building.** The scorecard (§4) and the frozen v1 baseline exist before any v2 code. Every later claim
   ("better", "no regression") is a scorecard diff, not a spot check.
2. **Like-for-like first.** v2 optimizes exactly v1's objective and constraints. Objective changes (penalty, haircut state
   tax, F7) ship later as separate releases (§11), so a score change can always be attributed to search vs model.
3. **Side by side, then cut over.** v2 is a new module behind the same `optimizeStrategy` contract. v1 stays untouched and
   selectable until v2 clears every gate and your acceptance testing (§9). v1 is deleted one release later.
4. **The projection engine does not change.** `projection.ts`, golden CSVs and `bitExact` must stay bit-identical through
   the whole programme. If any of them moves, stop — the change is out of scope.
5. **The verifier is independent of the improver.** v2 reuses the audit's move *ideas*; the verifier is a frozen copy with
   extra probes (§4.4). A change to v2's moves can never weaken the yardstick that judges it.
6. **No plan-named fixes.** A scenario v2 loses is fixed with a general move or seed, never a competitor written for that
   plan. A fix that only helps one fixture is rejected in review.
7. **Deterministic output.** Result = f(plan, goal, options). No seeding from the previous result (today's Competitor 1 and
   cross-goal seeds), no `Math.random` outside the MC path with an explicit seed.

## 2. Target architecture

Re-planned 2026-11-06 (D6): propose with an LP, refine with the audit's moves in the real engine, keep fixed seeds as
competing candidates.

```
optimizeStrategy(plan, goal, opts)            ← unchanged signature and OptimizeResult
  └─ engine: opts.engine ?? DEFAULT_ENGINE    ← 'v1' | 'v2' (internal option, never persisted)
       v1: src/engine/optimizer.ts            ← frozen
       v2: src/engine/optimizer2/
            goals/maxEnd.ts                   solve → [MC refine] → conversion baseline → canonicalize
            goals/maxSpend.ts                 LP scalar s (or bracket) → engine guard probes; every probe a full solve
            goals/minAge.ts                   age search, pre-59 lock inside the LP and the solve
            core/solve.ts                     candidates (LP proposal + seeds) → improve (moves) → best
            core/constraints.ts               { spendScale, lockPreTaxBeforeAge, ownsConversions }
            propose/seeds.ts                  crude+ seeds: 3 constant splits + v1's preset / bracket-fill screens (P1.3)
            propose/lp/                       model.ts, solve.ts (HiGHS), realize.ts, passes.ts, coverage.ts
            moves/anchor.ts shift.ts polish.ts   lifted from the audit's moves (P3.2); kink-anchored, inter-year, fine
            rates.ts                          measured up/down marginal rates per year (lifted from the audit)
            canonicalize.ts                   one loss budget, tie-break, round-trip removal, adoption guard
            certify.ts                        LP bound, inversion certificate, floor, candidate agreement → Certificate
```

- **The engine is the only judge.** The LP proposes; every score is a `runProjection` score.
- **The LP is one candidate, never the only one.** Seeds always run, so v2 is never worse than crude+ (P1.3) on any plan,
  whatever the LP does.
- **Coverage (D8):** features the model does not cover yet enter the LP as per-year constants taken from the reference
  projection (frozen-constant mode); the engine refine corrects them. Exact modeling is added feature by feature in loss
  order (§7.2). `coverage.ts` reports, per run, which features were exact and which frozen.
- **HiGHS (D7)** ships as a runtime dependency, lazy-loaded inside the worker only; never imported by the main bundle (lint
  rule + test).

`OptimizeResult` gains one optional diagnostic field, `certificate?: { lpBound?: number; gapBound: number; inversions:
number; floorMargin: number; seedSpread: number }`, used by the scorecard and (if D5 says so) the UI. (Meanings amended 2026-11-23, §0.7; `certify.ts` documents each field.) It is not persisted in
the plan, so `fieldRegistry`, schema and `optimizerKey` are unaffected.

What v2 does **not** contain: coarse/fine grids, per-year Nelder-Mead, conversion and split smoothing passes, the ACA
anchor special case (subsumed by `anchor` and the LP), competitors 1–11 (their screens survive only as seeds), the post-hoc
pre-59 clamp, screen-only probes, and the tolerance tie-break inside `isBetter`.

## 3. Decisions needed before Phase 2

| # | Decision | Recommended default | Why it matters |
|---|---|---|---|
| D1 | Does a v2 result change staleness of saved v1 results? | No. Engine version is not in `optimizerKey`; saved results stay valid and show v1 output until the user re-optimizes. Add `result.engine` for diagnostics only | Avoids every user seeing "out of date" on upgrade (2.3.0 precedent) |
| D2 | Tie-break among equal-score policies (canonicalize) | Fewest conversion years → earliest conversions → smoothest pre-tax share → taxable before Roth | Determines schedule shape on flat ridges (F4). Must be path-independent, so not "closest to previous" |
| D3 | Runtime budget | Median of per-run v2 / v1 ≤ 1.0× (amended 2026-11-21, §0.7; was median ≤ v1 median), p95 ≤ v1 p95, no single case > max(1.2× v1, 60 s) (amended 2026-11-15, §0.7), in the browser on your machine | Gate G-R |
| D4 | Is the LP oracle blocking for release? | No. Run it in parallel (Phase 5); release on G1–G12. Promote to blocking only if it finds a gap > 0.1% the scorecard missed | Keeps the critical path short. Moot after D6: the LP is the proposer and its bound is reported per run |
| D5 | Show confidence to users? | Internal for v2.0 (diagnostics markdown only); decide on a UI line after release | Copy and UX are separate work |
| D7 | Ship HiGHS (WebAssembly, ~4 MB) in the app? | Yes, lazy-loaded inside the worker only, never in the main bundle | Required for an LP proposer; the LP spec allowed it as a devDependency only |
| D8 | Plans with features the LP does not model | Frozen-constant mode for every plan; exact modeling added in loss order | Spec class covers 74/244 runs; seeds-only would leave the rest at crude+ |
| D9 | Phase 3 checkpoint fails | Stop and report. Fallback: keep v1; ship the contract fixes (pre-59 lock, round-trips) as v1 patches | Bounds the cost if the LP is not the answer either |

## 4. Phase 0 — evaluation harness (the scorecard)

Built first, used by every later phase. Heavy tier, no app code.

### 4.1 Branching

1. Rebase `optimality-audit` onto `main` (27 commits behind). Re-record `optimizerAudit.baseline.json`
   (`UPDATE_AUDIT=1`) and re-run the Phase 1 study; commit with a note of what moved.
2. Cut `optimizer-v2` from it. All work below lands there. **No PRs:** branches stay local; integration is a local merge
   into `main` at Release N (§10), and pushing `main` is your decision at release time.

### 4.2 Scenario corpus (`src/engine/__scorecard__/scenarios.ts`)

Three sets, each a list of `{ id, plan: () => Plan, goals: UserGoal[], tags: string[] }`:

| Set | Contents | Size | Use |
|---|---|---|---|
| **core** | Cheap, diverse: F, G, P, R, S, D, K, `zeroReturnSingle(58)`; goals as below | ~12 runs, < 3 min | Inner loop while developing |
| **full** | All goldens A–T with money (skip L, M where metric is 0, keep them for contract checks), N, O, P, `zeroReturnSingle(58/65)`, the three export fixtures in `__fixtures__/exports/`, plus the **generated matrix** | ~90 scenarios × 3 goals | Gates |
| **user** | Your own exports dropped in `src/engine/__scorecard__/user/*.json` (git-ignored) | any | Acceptance testing (§9) |

**Goals per scenario:** all three where meaningful. Max Spending on every scenario (with and without a legacy target on a
subset). Earliest Retire on scenarios whose person A is not yet retired.

**Generated matrix** (`scenarioMatrix.ts`, fixed seed, pairwise covering so every pair of levels appears at least once;
materialized to `scenarioMatrix.json` and committed so the corpus never drifts):

| Dimension | Levels |
|---|---|
| Household | single · couple · couple with death mid-plan · wide age gap |
| Asset mix | trad-heavy · Roth-heavy · taxable-heavy (low basis) · balanced · small/tight |
| Retirement age | 50 · 55 · 60 · 65 · already retired |
| Social Security | claim 62 · 67 · 70 · none |
| Returns / inflation | 0%/0% · 4%/2.5% · 7%/3% |
| State | none · CA · IL · NY · CUSTOM 5% |
| Features | none · ACA (pre-65 gap) · pension · HSA · TIPS ladder · QCD · lump-sum event |
| Legacy target | 0 · 25% of starting assets |
| Conversions | optimizer owns · mode-owned (bracket-fill / manual) |

About 40 generated scenarios. Each is validated by the Zod schema and must run without error under v1 before it enters the
corpus.

### 4.3 Metrics per (scenario, goal, engine)

| Group | Metric |
|---|---|
| Outcome | `metric` (end balance / spend / age); secondary: end balance at solved spend or age; `ranOut` |
| Optimality | audited gap (independent verifier, §4.4); constant-split floor − metric; spread across 3 independent starts; inversions |
| Stability | metric and policy distance at spending ×0.995 / ×1.005 and returns ±0.25 pt; symmetry of the metric change |
| Determinism | two runs → identical policy hash and metric |
| Cost | evaluations; wall time (Node); browser wall time on the core set (§9.3) |
| Contracts | see G-C in §8 |
| Presentation | conversion years; total variation of pre-tax share and conversions; `conversionsDisabled`; conversion benefit |

### 4.4 Independent verifier (`src/engine/__scorecard__/verify.ts`)

- A **frozen copy** of today's `auditPolicy` (moved to `__scorecard__/verifier/`, header says "do not change without
  review"), run with a configuration v2 does not use: finer shift sizes ($250, $500 in addition to $1K/$5K/$20K), unlimited
  shift distance, 20 rounds.
- **Perturbation probe:** 20 seeded random multi-year perturbations of the result, each re-audited; best found counts
  toward the gap. Catches basins neither move set reaches.
- **Floor:** best of 45 constant-split, no-conversion policies, plus the 5 presets (and both bracket-fill ceilings) with no
  conversions.
- **LP bound** (from v2's own proposer, §12; reported, not used as the verifier's yardstick).
- For Max Spending the verifier also checks the boundary: at `spend + tolerance` the verifier's own best policy must run out
  or miss the legacy target. For Earliest Retire: at `age − 1` the verifier, with the pre-59 lock, must find no feasible
  policy.

### 4.5 Outputs

- `pnpm scorecard [--set core|full|user] [--engines v1,v2]` → `HEAVY=1 vitest run src/engine/__study__/scorecard`.
- Raw: `docs/optimizer-confidence/scorecard/<engine>-<set>.json`.
- Diff: `docs/optimizer-confidence/scorecard/diff-<set>.md` — win/tie/loss counts per goal, every loss sorted by size, every
  gate with pass/fail, runtime percentiles.
- Report: `docs/optimizer-confidence/scorecard/report.html` — one section per scenario: headline v1 vs v2, per-year table
  (draws by bucket, conversion, ordinary income, measured marginal rate, federal/state/IRMAA/ACA), and a chart of the two
  schedules. This is what you review in §9.

**Frozen v1 baseline.** v1 does not change on the branch, so its results are computed once and cached in
`scorecard/v1-<set>.json`, keyed by the `bitExact` snapshot hash plus `optimizer.ts` content hash. A key mismatch forces a
recompute. This makes a full v2 run cost only v2's time. Scenario files are sharded so Vitest runs them in parallel.

**Exit Phase 0:** v1 baseline recorded for core and full; the diff report renders; v1-vs-v1 diff shows zero changes
(harness determinism); v1 + verifier reproduces the analysis numbers (D $13.4K, Earliest Retire $8.8K, …) within $100.

## 5. Phase 1 — decisive experiment (no production code)

Run on the full set: **crude seeds + verifier moves** vs **v1 + verifier**, per goal (for the outer goals use the existing
outer loops with the crude inner).

| Result | Decision |
|---|---|
| Crude ≥ v1 − $100 on ≥ 95% of runs | Proceed with v2 as designed |
| Losses cluster in a tag (e.g. 7% returns, ACA, death mid-plan) | Add the missing move family to the Phase 2 scope before building (e.g. growth-aware timing, cliff anchors) |
| Losses everywhere | Stop. Re-plan around the LP proposer (Phase 5 moves to the critical path) |

Deliverable: `docs/optimizer-confidence/phase1-results.md` with the table and the decision.

**Outcome (2026-11-06):** crude 64.8%, crude+ (P1.3, `phase1-plus-results.md`) 76.2%. D6 = re-plan around the LP
proposer (§2, §6, §7, §12).

## 6. Phase 2 — LP core

Per [lp-prototype-spec.md](lp-prototype-spec.md) §2–§5 and §8, with the deltas in §12. Code lives in
`src/engine/optimizer2/propose/lp/`. Each step is a commit with its own tests.

1. **HiGHS + loader (D7).** Runtime dependency, lazy-loaded in the worker; Node loader for tests. `solve.ts`: deterministic
   options, time limit, status, objective, MIP gap. Smoke tests: a 2-variable LP and a small MIP. Import-boundary guard:
   nothing outside `optimizer2/` and the worker imports `highs`.
2. **Model core (spec M2).** Balances, RMD, dividends and basis (fixed gain fraction), ordinary brackets + deduction,
   CUSTOM/IL state, cash balance. Fidelity (spec §8) on `zeroReturnSingle` with SS, LTCG and IRMAA fixed from the engine rows.
   **Check-in with you:** per-year mismatch table.
3. **Non-convex pieces (spec M3).** SS taxability segments, LTCG bands, IRMAA tiers, CA/NY. Unit test per piece on 5–8-year
   hand plans.
4. **NIIT and senior bonus.** One binary per year each, only in years the reference projection can reach them. These two
   exclude the most runs (69 and 48 of 244).
5. **Frozen-constant mode (D8) + `coverage.ts`.** Every feature not modeled exactly enters as per-year constants from the
   reference projection. Fidelity then holds by construction for the reference policy; record per run which features were
   frozen.

**Exit Phase 2:** spec §8 fidelity on every class fixture (now including NIIT and senior bonus plans); fidelity on the
reference policy for every full-set plan in frozen-constant mode; HiGHS solve time per run recorded (Node).

## 7. Phases 3–4 — v2 on the LP

### 7.1 Phase 3 — Max End: propose → refine

1. **Realize and passes** (spec §5.3, §6): LP decisions → per-year `BlendPolicy` by the engine fixed-point loop;
   re-linearize ≤ 4 passes; residual draw mismatch reported per run.
2. **`propose/seeds.ts`, `moves/`, `rates.ts`, `core/solve.ts`:** lift the audit's moves and marginal-rate measurement
   into `optimizer2/` (the audit keeps its own copy; the verifier its frozen one), and promote the Phase 1 crude+ solve (seeds, warm starts, lock checks) into
   `optimizer2/`, with the LP proposal as one more candidate. Strict accept (> $1), deterministic order, evaluation budget,
   progress ticks.
3. **Scorecard engine `v2`** (Max End only for now), scored with stability and the verifier off unless a step needs them.
4. **Checkpoint (D9):** full set, Max End ≥ v1 + verifier − $100 on ≥ 95% of runs, reported by coverage (exact /
   frozen features). Pass → §7.2. Fail → stop and report with the numbers; fallback per D9 unless you decide otherwise.

### 7.2 Phase 3 (cont.) — class widening

Model exactly, one feature per commit with fidelity tests, the frozen features that still lose, largest loss count first
(at re-plan: ACA 13, HSA 11, QCD/charity 6, TIPS 5, lump-sum 2 of the P1.3 losses). Re-run the Max End checkpoint after
each. Stop when the checkpoint passes and no frozen feature has a loss rate ≥ 2× the overall rate.

### 7.3 Phase 4 — goals, canonicalize, certify, switch

| Goal | Algorithm | Must preserve |
|---|---|---|
| Max End Balance | `solve` → MC refine when `mcAware` (same CVaR objective, common random numbers, fixed seed in tests) → no-conversion baseline (`solve` with conversions off, warm-started from the with-conversion ordering) → canonicalize | `conversionBaselinePolicy`, `conversionBaselineMetric`, `conversionsDisabled` semantics; user-chosen conversion modes never overridden |
| Max Spending | (Amended 2026-11-21, §0.7.) Seed stage at the amortization level; LP with scalar spend s (spec §5.5) proposes the boundary; engine probes are warm-started improves (every known policy scored at the probe level, the best improved), regula falsi on g(s) = end − legacy (−shortfall when it runs out) to max($500, 0.25%); finish with a full-budget improve at the boundary and v1's two guard probes. Final: `s` feasible and `s + tol` infeasible in the engine | Returned spend always achieved by a real projection; legacy floor honored; `recommendedAnnualSpend`, `solvedSpendingMultiplier`, `achievedLegacyTaxAdjReal`; the zero-expense proxy stream; the unreachable-legacy headline |
| Earliest Retire | `lockPreTaxBeforeAge: 59` inside the LP (`wTr_t = 0`) and the solve. Age search from the LP feasibility answer, confirmed in the engine (`age − 1` infeasible). Stop reason by one unlocked solve at the failing age: `early-trad`, `ran-out`, or `floor` | `solvedRetirementAge`, the three headline labels, current-age floor |

Then: **`canonicalize.ts`** (D2 tie-break, total loss budget ≤ min($250, 0.01%), round-trip removal, compact/expand
stability, integer `convAmt`, conversion adoption guard with the same `CONVERSION_MIN_GAIN` rule; amended 2026-11-23,
§0.7: guard Max End only, D2 moves accepted at loss ≤ B/16 each, round-trip removal outside B when nothing inside clears
it (`roundTripCost`), Max End baseline on light budgets), **`certify.ts`**
(certificate incl. LP bound), **`opts.engine` switch** in `optimizeStrategy` (default v1). Performance, only if G9 fails:
suffix re-projection (touches `projection.ts`; `bitExact` + golden CSVs unchanged, separate reviewed commit).

Opt-tier tests per goal (new file `optimizer2.goals.test.ts`, in `OPT_FILES`, `optimizeCached`): achievable spend, boundary
proof, pre-59 lock in every row, stop-reason labels, legacy target, zero-expense plan, determinism.

**Exit Phase 4:** full scorecard, all goals, gates G1–G12 (§8) pass, or every failure has an accepted triage entry (§8.2).

## 8. Verification and regression gates

### 8.1 Gates (all on the full set unless noted; reported in `diff-full.md`)

| ID | Gate | Threshold |
|---|---|---|
| G1 | Quality, Max End | v2 metric ≥ v1 metric − $1 on every run |
| G2 | Quality, Max Spending | v2 spend ≥ v1 spend − max($500, 0.25% of v1) (amended 2026-11-21, §0.7); legacy target met; `ranOut` false |
| G3 | Quality, Earliest Retire | v2 age ≤ v1 age; at equal age, metric ≥ v1 − $1; no pre-59 pre-tax draw in any row |
| G4 | Local optimality | verifier gap ≤ max($100, 0.01% of metric); Max Spending: boundary only — the verifier cannot fund spend + one bisection tolerance (amended 2026-11-28, §0.7) |
| G5 | Floor | constant-split / preset floor never beats v2 |
| G6 | Start independence | 3 independent starts agree within $100 after v2 |
| G7 | Stability | policy distance ≤ 0.05 at spending ×0.995/×1.005 and returns ±0.25 pt; metric change symmetric within 10% |
| G8 | Determinism | two runs identical (policy hash, metric, evaluations) |
| G9 | Runtime | D3 thresholds, Node and browser (core set) |
| G10 | MC-aware | on the MC subset (fixed `mcSeed`), v2 MC objective ≥ v1 MC objective − noise band (measured v1-vs-v1 across seeds) |
| G11 | Engine untouched | `bitExact`, golden CSVs, `planMigration*`/freshness tests unchanged |
| G12 | Presentation | conversion-year count and total variation ≤ v1 median per goal, over runs where both engines agree on converting or not (amended 2026-11-24, §0.7) (canonicalize is not allowed to make schedules spikier) |

### 8.2 Contract checks (G-C, every run, any failure blocks)

- `runProjection(applyResultToPlan(plan, result))` equals `result.projection` (the existing round-trip contract), and the
  same through `applyResult` on a `SavedPlan`.
- `result.metric` equals the goal's score of `result.projection`.
- Every window passes `validatePolicy`; per-year policy covers retireAge..planToAge.
- Mode-owned conversions: no numeric `convAmt` written when `conversion.optimize === false`.
- No round-trip (conversion and Roth draw in the same year above $1).
- `conversionsDisabled === true` ⇒ shipped policy carries no conversions and baseline wins by the guard rule.
- Saved-plan status: re-optimizing an already optimized plan with no edits returns the same result (idempotence) and
  `resultStatus` is current.

**Triage of any loss** (written into `diff-full.md`):

| Class | Meaning | Action |
|---|---|---|
| A — basin | v1 found a better region | Add a general move or seed; re-run full; never plan-specific |
| B — tie | Within $1 or within the canonicalize budget | Accept, record |
| C — verifier | Verifier finds more on v1 than on v2 but v2 metric is higher | Accept, record |
| D — contract | Any G-C failure | Fix before proceeding |

### 8.3 Existing suites

| Suite | Expected | Rule |
|---|---|---|
| `tsc -b --force`, `pnpm lint` | pass | every commit |
| `pnpm test:fast` | pass, untouched | every commit; golden CSVs and `bitExact` must not change |
| `pnpm test:opt` with engine v1 | pass, untouched | v1 is frozen |
| `pnpm test:opt` with engine v2 (`OPTIMIZER_ENGINE=v2`) | pass after review | Inventory each optimizer assertion (52 cases in `optimizer*.test.ts`, `conversionBenefit`, `applyOptimizerResult`, plus the QCD/HSA/TIPS optimizer tests and strategy round-trip tests) and classify: **property** (keep as is), **v1-internal** (e.g. evaluation counts, smoothing, specific competitor; rewrite as a property or retire with v1), **value pin** (re-record deliberately). The inventory is a committed table |
| `optimizerSnapshot` | re-recorded once for v2 | own commit, with a before/after table in the message |
| `optimizerAudit` ratchet | replaced by a scorecard-core ratchet in opt tier | pins verifier gap and certificate per case; may only shrink |
| `pnpm test:e2e` | pass with v2 default | before release candidate |

Both engines, locally (no CI dependency, no PRs): add `test:opt:engines` to `package.json`, running the opt tier twice
with `OPTIMIZER_ENGINE=v1` and `OPTIMIZER_ENGINE=v2`. Required before each phase exit and before the merge into `main`.
`test.yml` is unchanged; once `main` is pushed it runs both tiers with the default engine as today.

## 9. Your acceptance testing before release

### 9.1 In-app engine switch (dev only)

- `?optimizer=v2` (or `v1`) in the URL, read by `workerClient.ts` and passed as `opts.engine` to the worker. Not persisted,
  not in the plan, not in `optimizerKey`. Only honoured when `import.meta.env.DEV` or the release-candidate build flag is
  set.
- **Compare panel** (dev only, on `/inputs` under Optimization Goal): "Run v1 and v2" on the current plan and goal. Shows
  headline metric for each, Δ, runtime, verifier gap, certificate, and a per-year table/chart of both schedules (draws,
  conversion, marginal rate). "Apply v2" applies through the normal `runOptimizer` path so the rest of the app (Dashboard,
  Taxes, Projections, Monte Carlo, rationale modal) can be inspected on the v2 result.

### 9.2 Scenario pack

`docs/optimizer-confidence/uat/` holds importable JSON plans (built from the corpus) with a one-line checklist of what a
good answer looks like. You import each, run both engines, and tick the sheet.

| # | Persona | What to check (all goals unless noted) |
|---|---|---|
| U1 | Your plan (zero-return single) | Earliest Retire ≥ $598K at the solved age; year at 58 fills the 12% room with a conversion, no pre-tax draw |
| U2 | Early retiree, ACA gap | Pre-65 MAGI kept under 400% FPL where it pays; no conversion that loses the subsidy |
| U3 | Large pre-tax, RMD at 75 | Conversions fill 22/24% before RMDs; RMD-age brackets lower than today |
| U4 | SS torpedo zone | No year parked in the 40%+ measured band when a cheaper year exists |
| U5 | Couple, death mid-plan | Conversions front-loaded before the single-filer years |
| U6 | IRMAA edge | Years land below a tier top, not $1 above |
| U7 | Taxable-heavy, low basis | 0% LTCG room used; gains harvested at the 0% top |
| U8 | Tight plan | Max Spending higher than v1; leftover ≈ 0; never runs out |
| U9 | Legacy target | Spend maximized with after-tax legacy met exactly (within tolerance) |
| U10 | Mode-owned conversions (bracket-fill / manual) | Your conversion setting untouched; only withdrawals change |
| U11 | HSA / TIPS / QCD plans | Feature behaviour unchanged; optimizer result not worse |
| U12 | Already-optimized plan | Re-optimize twice → identical; nudge spending ±0.5% → schedule shape unchanged |
| U13 | MC-aware (fixed seed) | Success rate and tail outcome not worse than v1 |
| U14 | Already retired, single | All goals work; Earliest Retire reports the current-age floor correctly |

### 9.3 Browser timing

For U1–U14, record v1 and v2 wall time per goal from the compare panel on your machine (and one slower machine if
available). G9 is judged on these numbers, not only Node.

### 9.4 Sign-off

`docs/optimizer-confidence/uat/signoff.md`: one row per persona × goal with v1 metric, v2 metric, Δ, time, checklist
pass/fail, notes. Release candidate proceeds only when every row passes or has an accepted note.

## 10. Release

| Step | Content |
|---|---|
| RC1 | On `optimizer-v2`: v2 default behind the switch, v1 selectable with `?optimizer=v1`. Full scorecard + UAT sign-off attached. E2E pass |
| Release N | Pre-merge check on `optimizer-v2` (`tsc -b --force`, `lint`, `test:fast`, `test:opt:engines`, `test:e2e`, full scorecard), then local merge into `main` — no PR. v2 default. Release notes: re-optimizing gives a better result; saved results stay valid (D1); explanation fixes. `OptimizeResult.engine` recorded for support |
| Release N+1 | Delete v1 (`optimizer.ts` search code, `nelderMead*` if unused elsewhere, competitor tests), drop `test:opt:engines`, keep the scorecard-core ratchet; v1's MC-aware path stays until an MC refine exists (D13, amended 2026-11-28) |

Rollback: flip `DEFAULT_ENGINE` back to `v1` (one-line change) while v1 exists.

## 11. After cut-over (separate releases, each with its own scorecard diff)

1. **F10 explanations** — single-filer ceilings, "optimizer chose zero" text, measured marginal rates in the Why column. Can
   start in parallel with Phase 4 (UI only).
2. **Pre-59½ rule consistent across goals** — the lock (or a modeled 10% penalty) for Max End and Max Spending too. Changes
   results for early retirees; golden CSVs must not regenerate, so penalty modeling needs a gated engine flag.
3. **End-balance haircut** — state tax in the haircut, default heir rate.
4. **Parallel seeds** across 2–4 workers if runtime is tight.

## 12. LP proposer: deltas from lp-prototype-spec.md

The spec was written for a test-only prototype. Under D6/D7/D8 it applies with these changes:

| Spec | Change |
|---|---|
| §1 gate (pass → integration plan) | Superseded: integration is this plan. Spec gates G1 (fidelity), G3 (bound), G6 (determinism) become Phase 2/3 test criteria; G2/G4/G5 are replaced by scorecard gates G1–G3 and G9 |
| §3 layout `src/engine/lp/`, devDependency, "app must not import" | `src/engine/optimizer2/propose/lp/`; `highs` is a runtime dependency loaded only in the worker (D7) |
| §4 plan class / eligibility | No plan is refused: unmodeled features run in frozen-constant mode (D8). NIIT and senior bonus join the exact class in Phase 2; others follow §7.2 |
| §5.3 pass 0 reference | Best seed after audit (no v1 policy: output = f(plan, goal)) |
| §7 refine | `core/solve.ts` with seeds as competing candidates, not a single audit of the LP policy |
| §10 milestones | M1–M3 → §6 steps 1–3; M4 → §7.1; M5 → §7.3; M6 → scorecard reports |
| Appendix A quirks | Unchanged: copy them for fidelity |

## 13. Schedule (estimate)

Re-planned 2026-11-06.

| Phase | Effort |
|---|---|
| 0 Harness, corpus, verifier, v1 baseline | 3–4 days (done) |
| 1 Decisive experiment | 1 day (done, + P1.3) |
| 2 LP core | 4–6 days |
| 3 Max End propose → refine, checkpoint, class widening | 5–10 days |
| 4 Goals, canonicalize, certify, switch | 5–6 days |
| 5 Test inventory and re-records | 2 days |
| 6 Compare panel, scenario pack, UAT | 2–3 days + your testing |
| 7 RC and release | 1 day |

About 19–28 working days from Phase 2.

## 14. Risks

| Risk | Mitigation |
|---|---|
| v2 overfits the verifier's move set | Frozen verifier with a different configuration, perturbation probe, LP bound |
| A v1 competitor encoded real knowledge v2 lacks | Phase 1 surfaces it by tag before building; G1–G3 on the full set catch the rest |
| Stability gate conflicts with quality on genuinely flat ridges | Canonicalize picks among equal scores only; G7 measures shape after canonicalize |
| Runtime regression in the browser | G9 measured in the browser; suffix re-projection held in reserve |
| Test re-records hide a regression | Inventory classifies every assertion; value pins re-recorded in isolated commits with before/after tables |
| Scorecard too slow to iterate | core set, cached v1 baseline, sharded files, `--only` subsets, `--workers 2` |
| MILP too slow in the browser (SS + IRMAA + NIIT binaries × 30–45 years) | Binaries only in years the reference projection can reach the kink; time limit with best incumbent; seeds still run |
| Realized policy cannot reproduce the LP's dollar draws (spec §6) | Residual per run; the refine closes small gaps; an explicit-dollar policy mode only with your approval (touches the engine) |
| Frozen-constant mode proposes poorly where a feature dominates (ACA cliff) | Checkpoint reports by coverage; ACA first in line for exact modeling (§7.2) |
| HiGHS bundle cost | Worker-only lazy load; main bundle size checked in the build |
