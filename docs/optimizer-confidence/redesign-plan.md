# Optimizer v2 — redesign, verification and release plan

Status: proposed. Inputs: [analysis.md](analysis.md) (F1–F10, root causes 1–6), [lp-prototype-spec.md](lp-prototype-spec.md),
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
| Phase | 1 ✅ → re-plan (D6) |
| Branch | `optimizer-v2` (cut from rebased `optimality-audit`) |
| Last updated | 2026-11-06 |
| Next action | Review `replan-lp-draft.md` and D7–D9 (yours); then fold into §2, §6, §7, §12, §13 and the task table |
| Blockers | Re-plan draft and D7–D9 open |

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
| P1.1 | Crude seeds + verifier moves vs v1 + verifier, full set, all goals | 5 | `phase1-results.md` | ✅ | `phase1-results.md`, `crude-full.json` | 244 runs, 0 errors. Crude ≥ v1 + verifier − $100 on 158/244 = 64.8% (§5: ≥ 95%); vs v1 alone 77.5%. Losses ME 38, MS 23 (all ≤ $1.6K), ER 25 (4 are v1 pre-59 runs). No tag ≥ 2× overall; capped audits lose 52.6% vs 27.4% converged. Crude outer loops warm-start within a run (audit can't leave a run-out policy) and add v1's 2 guard probes; crude scored without stability/verifier (cost) |
| P1.2 | Go / widen-scope / re-plan decision recorded | 5 | entry in §0.3 | ✅ | §0.3 D6 | re-plan around LP; draft `replan-lp-draft.md` awaiting your review |
| P1.3 | Crude+ (v1's screens as seeds, 60K audit budget) on P1.1's 86 losing runs; decides D6 | §0.7 | `phase1-plus-results.md` | ✅ | `phase1-plus-results.md`, `crudeplus-full.json` | 86 runs, 0 errors, 30 min on 2 workers. 64.8% → 76.2% (ME 69.7%, MS 85.4%, ER 72.7%); 28 of 86 fixed, 0 worse than crude; below 95% → rule says re-plan around LP |
| P2.1 | `rates.ts` + fast tests (torpedo, 12% top, IRMAA, FPL) | 6 | tests green | ⬜ | | |
| P2.2 | `moves/` anchor, shift, polish + constraint tests | 6 | tests green | ⬜ | | |
| P2.3 | `core/solve.ts` + `optimizer2.test.ts` (opt tier) | 6 | added to `OPT_FILES` | ⬜ | | |
| P2.4 | `canonicalize.ts` (D2, loss budget, round-trips, adoption guard) | 6 | budget + fixed-point tests | ⬜ | | |
| P2.5 | `certify.ts` + `OptimizeResult.certificate` | 6 | tests green | ⬜ | | |
| P2.6 | `opts.engine` switch in `optimizeStrategy` (default v1) | 2 | v1 opt tier unchanged | ⬜ | | |
| P2.7 | Exit: core set Max End, v2 ≥ v1 − $1, gap ≤ max($100, 0.01%), runtime within D3 | 6 | `diff-core.md` | ⬜ | | |
| P2.8 | (Only if G9 fails) suffix re-projection | 6 | `bitExact` + goldens unchanged | ⬜ | | conditional |
| P3.1 | Max End goal on core (MC refine, conversion baseline) | 7 | goal tests green | ⬜ | | |
| P3.2 | Max Spending: continuous g(s), regula falsi, boundary proof | 7 | goal tests green | ⬜ | | |
| P3.3 | Earliest Retire: in-solve lock, age bisection, stop reasons | 7 | goal tests green | ⬜ | | |
| P3.4 | Full scorecard all goals; triage every loss | 7, 8.2 | `diff-full.md`; §0.5 complete | ⬜ | | |
| P4.1 | Inventory existing optimizer assertions (property / v1-internal / value pin) | 8.3 | committed inventory table | ⬜ | | |
| P4.2 | `test:opt` green with `OPTIMIZER_ENGINE=v2`; deliberate re-records in own commits | 8.3 | commits with before/after tables | ⬜ | | |
| P4.3 | Replace audit ratchet with scorecard-core ratchet | 8.3 | opt-tier test | ⬜ | | |
| P4.4 | Local both-engine check: `pnpm test:opt:engines` (opt tier under `OPTIMIZER_ENGINE=v1` and `v2`) | 8.3 | both green; result in session log | ⬜ | | |
| P5.1–5.5 | LP oracle M1–M5 (parallel, test-only) | 12 | per spec | ⬜ | | blocking only if D4 = yes |
| P6.1 | `?optimizer=` switch in `workerClient.ts` (dev/RC only) | 9.1 | manual check in browser | ⬜ | | |
| P6.2 | Compare panel (run both, Δ, certificate, schedule chart, Apply v2) | 9.1 | screenshot in session log | ⬜ | | |
| P6.3 | UAT scenario pack U1–U14 + checklists | 9.2 | `uat/*.json` | ⬜ | | |
| P6.4 | Browser timing table | 9.3 | `uat/signoff.md` timing columns | ⬜ | | |
| P6.5 | UAT sign-off by you | 9.4 | `uat/signoff.md` all rows pass/accepted | ⬜ | | owner: you |
| P7.1 | RC1: v2 default behind switch, e2e green, scorecard + sign-off attached | 10 | tag / commit | ⬜ | | |
| P7.2 | Release N: local merge `optimizer-v2` → `main` (no PR), v2 default, release notes | 10 | merge commit on `main` | ⬜ | | push is your call |
| P7.3 | Release N+1: delete v1 code and the `test:opt:engines` script | 10 | commit | ⬜ | | |
| P8.1 | F10 explanation fixes | 11 | tests + screenshot | ⬜ | | can run alongside Phase 3 |
| P8.2 | Pre-59½ rule consistent across goals | 11 | own scorecard diff | ⬜ | | after cut-over |
| P8.3 | End-balance haircut (state tax, heir rate) | 11 | own scorecard diff | ⬜ | | after cut-over |

### 0.3 Decisions

| ID | Question | Recommended | Decision | Date |
|---|---|---|---|---|
| D1 | v2 result staleness for saved v1 results | Not stale; `result.engine` diagnostic only | ✅ default accepted | 2026-11-05 |
| D2 | Tie-break among equal policies | Fewest conv. years → earliest → smoothest → taxable before Roth | ✅ default accepted | 2026-11-05 |
| D3 | Runtime budget | median ≤ v1, p95 ≤ v1, max 1.2× v1, browser | ✅ default accepted | 2026-11-05 |
| D4 | LP oracle blocking? | No | ✅ default accepted | 2026-11-05 |
| D5 | User-facing confidence line | Internal for v2.0 | ✅ default accepted | 2026-11-05 |
| D6 | Phase 1 outcome (go / widen / re-plan) | — | ✅ re-plan around the LP proposer (P1.1 64.8%, P1.3 76.2% < 95%) | 2026-11-06 |

### 0.4 Gates (latest scorecard run)

| Gate | core | full | Run (file / date) | Notes |
|---|---|---|---|---|
| G1 Max End quality | — | — | | needs v2 |
| G2 Max Spending quality | — | — | | needs v2 |
| G3 Earliest Retire quality | — | — | | needs v2 |
| G4 Local optimality | ❌ 12/12 | ❌ 187/244 | v1-core/full.json 2026-10-28 | full by goal: ME 58/89, MS 82/89, ER 47/66; median gap $2.6K, max $246.0K (ER); 3 boundary-feasible; every tag ≥ 40% fail |
| G5 Floor | ❌ 1/9 | ❌ 18/156 | v1-core/full.json 2026-10-28 | ME 3, MS 4, ER 11; worst ER $210.0K (D) |
| G6 Start independence | — | — | | needs v2 start hooks |
| G7 Stability | ❌ 12/12 | ❌ 187/244 | v1-core/full.json 2026-10-28 | ME 60/89, MS 80/89, ER 47/66 |
| G8 Determinism | ✅ 12/12 | — | v1-core.json | core only (full skips the re-run) |
| G9 Runtime (Node / browser) | — | — | | v1 Node: core median 41.8s / p95 323.4s; full median 24.2s / p95 256.3s / max 2926s |
| G10 MC-aware | — | — | | MC subset not built |
| G11 Engine untouched | ✅ | ✅ | test:fast 2026-10-28 | bitExact + golden CSVs green |
| G12 Presentation | — | — | | needs v2 |
| G-C Contracts | ❌ 3/12 | ❌ 75/244 | v1-core/full.json 2026-10-28 | round-trip-conversion 68 (MS/ER, owned conversions), pre-59-pre-tax 9 (ER) |

### 0.5 Loss triage log

| Scenario × goal | v1 | v2 | Δ | Class (A–D) | Action | Resolved in |
|---|---|---|---|---|---|---|

### 0.6 Session log

| Date | Tasks touched | Result | Next |
|---|---|---|---|
| 2026-10-25 | Plan written | — | P0.1 |
| 2026-10-25 | P0.1–P0.7 ✅; P0.8–P0.10 🟨 | Early core: G5 fails on G (preset beats v1 by $3.0K); G7 fails on S (dist 0.65), G, R | v1 core finish, P0.10 full |
| 2026-10-25 (2) | P0.8–P0.11 | v1 core gates: G4 ❌ 12/12 (gaps $1.1K–$43.0K; Max Spending D $20.9K, O-owned $2.5K, P $2.4K; Earliest Retire B-owned $43.0K, Z65 $8.8K); G5 ❌ G (preset +$3.0K); G7 ❌ 12/12 (dist up to 1.00); G8 ✅; G-C ❌ 3: round-trip conversions on outer goals (O-owned, Z65, B-owned) — v1 only collapses round-trips for Max End; B-owned ships pre-59 pre-tax draws (v1 clamp not verified). Reproduction vs study: G, R, S, Z58, Z65, P-spend, D-spend all Δ $0. G7 symmetry limited to spending nudges (returns are convex by nature) — interpretation of §8.1, not a threshold change | P1.1 |
| 2026-10-28 | P0.8 fix, P0.10 ✅ — **Phase 0 complete** | v1 full: 244 runs, 0 errors. The first full merge had 243: a shard read another shard's half-written raw file, threw, and dropped I-owned · min-retirement-age; fixed with atomic writes + missing-run check (`a285901`). Cached full re-run 2.7s, byte-identical. Gates (full): G4 ❌ 187/244, G5 ❌ 18/156, G7 ❌ 187/244, G-C ❌ 75/244, G11 ✅. v1 G4 failures are broad (every tag ≥ 40%), largest on Earliest Retire (max $246.0K) | P1.1 (new session, `phase1-session-prompt.md`) |
| 2026-11-05/06 | P1.1 ✅, P1.3 ✅, P1.2 ✅ — **Phase 1 complete**; D1–D5 defaults accepted | Crude 64.8%, crude+ 76.2% at v1 + verifier − $100 (§5 bar 95%); 35 of 58 remaining losses unchanged under 4× seeds and 3× budget. D6 = re-plan around LP. LP spec class covers 74/244 runs (NIIT 69, senior bonus 48 excluded most) | Re-plan review (`replan-lp-draft.md`) |

### 0.7 Plan change log

| Date | Section | Change | Why |
|---|---|---|---|
| 2026-10-25 | 4.1, 8.3, 10, P4.4, P7.2–7.3 | No PRs: CI matrix replaced by local `test:opt:engines`; integration is a local merge into `main` | Your call |
| 2026-10-25 | P0.8 | Evidence "core run < 3 min" → "cached re-run < 3 min" | First v1 core run re-optimizes each case 7× (base, 4 nudges, determinism, idempotence), ~15+ min; agreed |
| 2026-11-06 | D6 | Re-plan around the LP proposer agreed; §2, §6, §7, §12, §13 and P2–P5 rows to be replaced per `replan-lp-draft.md` once reviewed | Your call after P1.3 |
| 2026-11-05 | P1.3 (new), D6 | Before D6: crude+ = crude seeds + v1's preset and bracket-fill conversion screens, audit budget 60K, re-scored on P1.1's losing runs. ≥ 95% at threshold → D6 widen (seed family + budget into Phase 2, §6); else re-plan around LP | P1.1 at 64.8%, losses broad but tracking budget and starting points rather than a tag; your call |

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

```
optimizeStrategy(plan, goal, opts)            ← unchanged signature and OptimizeResult
  └─ engine: opts.engine ?? DEFAULT_ENGINE    ← 'v1' | 'v2' (internal option, never persisted)
       v1: src/engine/optimizer.ts            ← frozen
       v2: src/engine/optimizer2/
            goals/maxEnd.ts                   solve → [MC refine] → conversion baseline → canonicalize
            goals/maxSpend.ts                 root-find on continuous g(s), each probe = full solve
            goals/minAge.ts                   bisection on age, pre-59 lock inside solve
            core/solve.ts                     seeds → improve (moves) until no strict gain or budget
            core/constraints.ts               { spendScale, lockPreTaxBeforeAge, ownsConversions }
            core/seeds.ts                     fixed seed set (3 constant splits; LP proposal later)
            moves/anchor.ts shift.ts polish.ts   kink-anchored, inter-year, fine; measured rates
            rates.ts                          measured up/down marginal rates per year
            canonicalize.ts                   one loss budget, tie-break, round-trip removal, adoption guard
            certify.ts                        inversion certificate, floor, seed agreement → Certificate
```

`OptimizeResult` gains one optional diagnostic field, `certificate?: { gapBound: number; inversions: number;
floorMargin: number; seedSpread: number }`, used by the scorecard and (if D5 says so) the UI. It is not persisted in the
plan, so `fieldRegistry`, schema and `optimizerKey` are unaffected.

What v2 does **not** contain: coarse/fine grids, per-year Nelder-Mead, conversion and split smoothing passes, the ACA
anchor special case (subsumed by `anchor`), competitors 1–11, the post-hoc pre-59 clamp, screen-only probes, and the
tolerance tie-break inside `isBetter`.

## 3. Decisions needed before Phase 2

| # | Decision | Recommended default | Why it matters |
|---|---|---|---|
| D1 | Does a v2 result change staleness of saved v1 results? | No. Engine version is not in `optimizerKey`; saved results stay valid and show v1 output until the user re-optimizes. Add `result.engine` for diagnostics only | Avoids every user seeing "out of date" on upgrade (2.3.0 precedent) |
| D2 | Tie-break among equal-score policies (canonicalize) | Fewest conversion years → earliest conversions → smoothest pre-tax share → taxable before Roth | Determines schedule shape on flat ridges (F4). Must be path-independent, so not "closest to previous" |
| D3 | Runtime budget | Median ≤ v1, p95 ≤ v1 p95, no single case > 1.2× v1, in the browser on your machine | Gate G-R |
| D4 | Is the LP oracle blocking for release? | No. Run it in parallel (Phase 5); release on G1–G12. Promote to blocking only if it finds a gap > 0.1% the scorecard missed | Keeps the critical path short |
| D5 | Show confidence to users? | Internal for v2.0 (diagnostics markdown only); decide on a UI line after release | Copy and UX are separate work |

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
- **LP bound** (Phase 5, eligible plans only).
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

## 6. Phase 2 — v2 core

Order of work, each step a commit with its own tests:

1. **`rates.ts`** — lift `effectiveMarginalRates` / `bracketInversions` from the audit. Fast-tier tests: SS torpedo year
   (measured ≫ bracket rate), year at 12% top (up 22 / down 12), IRMAA tier edge, ACA 400% FPL.
2. **`moves/`** — anchor (all kinks: deduction, bracket tops to 24%, 0% LTCG top, IRMAA tiers, 400% FPL, plus the levels
   added in Phase 1), shift (inter-year income transfer through conversion or pre-tax-for-Roth/taxable swap), polish. Each
   move respects `constraints` (pre-59 lock, mode-owned conversions never written). Fast tests on 5–8-year hand plans:
   each move finds a planted improvement and refuses a constrained one.
3. **`core/solve.ts`** — fixed seeds, strict accept (> $1), deterministic move order, evaluation budget, progress ticks,
   best-of-seeds. Fast tests with tiny budgets; goal-level tests go in a new opt-tier file `optimizer2.test.ts`
   (add to `OPT_FILES`, use `optimizeCached`).
4. **`canonicalize.ts`** — D2 tie-break, total loss budget ≤ min($250, 0.01%) tracked cumulatively, round-trip removal,
   compact/expand stability, integer `convAmt`, conversion adoption guard (moved here from the search; same
   `CONVERSION_MIN_GAIN` rule so `conversionsDisabled` keeps its meaning). Test: never spends more than the budget; output
   is a fixed point (canonicalize twice = once).
5. **`certify.ts`** — returns the certificate; used by the scorecard and logged in diagnostics.
6. **Performance, only if G-R fails:** suffix re-projection (re-run from year t using cached start-of-year state). This
   touches `projection.ts`, so it requires `bitExact` + golden CSVs unchanged and is a separate reviewed commit.

**Exit Phase 2:** core set, max-end only: v2 ≥ v1 − $1 everywhere, verifier gap ≤ max($100, 0.01%), runtime within D3.

## 7. Phase 3 — goals on the core

| Goal | Algorithm | Must preserve |
|---|---|---|
| Max End Balance | `solve` → MC refine when `mcAware` (same CVaR objective, common random numbers, fixed seed in tests) → no-conversion baseline (`solve` with conversions off, warm-started from the with-conversion ordering) → canonicalize | `conversionBaselinePolicy`, `conversionBaselineMetric`, `conversionsDisabled` semantics; user-chosen conversion modes never overridden |
| Max Spending | g(s) = end − legacy if solvent, else −`lifetimeShortfallReal`. Bracket from the amortization seed, then Illinois/regula-falsi to `SWL_TOL_ABS/REL`. Every probe is a full `solve` warm-started from the nearest feasible probe. Final: verify `s` feasible and `s + tol` infeasible | Returned spend always achieved by a real projection; legacy floor honored; `recommendedAnnualSpend`, `solvedSpendingMultiplier`, `achievedLegacyTaxAdjReal`; the zero-expense proxy stream; the unreachable-legacy headline |
| Earliest Retire | `lockPreTaxBeforeAge: 59` inside `solve`. Bisection over integer ages in [floor, start] with a monotonicity check (verify `age − 1` infeasible). Label the stop reason by one unlocked solve at the failing age: feasible unlocked → `early-trad`, else `ran-out`; floor → `floor` | `solvedRetirementAge`, the three headline labels, current-age floor |

Opt-tier tests per goal (new file `optimizer2.goals.test.ts`): achievable spend, boundary proof, pre-59 lock holds in every
row, stop-reason labelling, legacy target, zero-expense plan, determinism.

**Exit Phase 3:** full scorecard, all goals, gates G1–G12 (§8) pass, or every failure has an accepted triage entry (§8.2).

## 8. Verification and regression gates

### 8.1 Gates (all on the full set unless noted; reported in `diff-full.md`)

| ID | Gate | Threshold |
|---|---|---|
| G1 | Quality, Max End | v2 metric ≥ v1 metric − $1 on every run |
| G2 | Quality, Max Spending | v2 spend ≥ v1 spend; legacy target met; `ranOut` false |
| G3 | Quality, Earliest Retire | v2 age ≤ v1 age; at equal age, metric ≥ v1 − $1; no pre-59 pre-tax draw in any row |
| G4 | Local optimality | verifier gap ≤ max($100, 0.01% of metric); Max Spending leftover ≤ one bisection tolerance |
| G5 | Floor | constant-split / preset floor never beats v2 |
| G6 | Start independence | 3 independent starts agree within $100 after v2 |
| G7 | Stability | policy distance ≤ 0.05 at spending ×0.995/×1.005 and returns ±0.25 pt; metric change symmetric within 10% |
| G8 | Determinism | two runs identical (policy hash, metric, evaluations) |
| G9 | Runtime | D3 thresholds, Node and browser (core set) |
| G10 | MC-aware | on the MC subset (fixed `mcSeed`), v2 MC objective ≥ v1 MC objective − noise band (measured v1-vs-v1 across seeds) |
| G11 | Engine untouched | `bitExact`, golden CSVs, `planMigration*`/freshness tests unchanged |
| G12 | Presentation | conversion-year count and total variation ≤ v1 median per goal (canonicalize is not allowed to make schedules spikier) |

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
| Release N+1 | Delete v1 (`optimizer.ts` search code, `nelderMead*` if unused elsewhere, competitor tests), drop `test:opt:engines`, keep the scorecard-core ratchet |

Rollback: flip `DEFAULT_ENGINE` back to `v1` (one-line change) while v1 exists.

## 11. After cut-over (separate releases, each with its own scorecard diff)

1. **F10 explanations** — single-filer ceilings, "optimizer chose zero" text, measured marginal rates in the Why column. Can
   start in parallel with Phase 3 (UI only).
2. **Pre-59½ rule consistent across goals** — the lock (or a modeled 10% penalty) for Max End and Max Spending too. Changes
   results for early retirees; golden CSVs must not regenerate, so penalty modeling needs a gated engine flag.
3. **End-balance haircut** — state tax in the haircut, default heir rate.
4. **Parallel seeds** across 2–4 workers if runtime is tight.

## 12. Phase 5 — LP oracle (parallel, test-only)

Per [lp-prototype-spec.md](lp-prototype-spec.md), milestones M1–M4 for Max End on the v1 plan class, then M5. Its role here:
the bound in §4.4 and the G3-style "within 0.1% of bound" figure in the scorecard. Blocking only under D4.

## 13. Schedule (estimate)

| Phase | Effort |
|---|---|
| 0 Harness, corpus, verifier, v1 baseline | 3–4 days |
| 1 Decisive experiment | 1 day |
| 2 Core | 4–6 days |
| 3 Goals | 3–4 days |
| Test inventory and re-records | 2 days |
| 9 Compare panel, scenario pack, UAT | 2–3 days + your testing |
| 10 RC and release | 1 day |
| 5 LP oracle (parallel) | 5–8 days |

## 14. Risks

| Risk | Mitigation |
|---|---|
| v2 overfits the verifier's move set | Frozen verifier with a different configuration, perturbation probe, LP bound |
| A v1 competitor encoded real knowledge v2 lacks | Phase 1 surfaces it by tag before building; G1–G3 on the full set catch the rest |
| Stability gate conflicts with quality on genuinely flat ridges | Canonicalize picks among equal scores only; G7 measures shape after canonicalize |
| Runtime regression in the browser | G9 measured in the browser; suffix re-projection held in reserve |
| Test re-records hide a regression | Inventory classifies every assertion; value pins re-recorded in isolated commits with before/after tables |
| Scorecard too slow to iterate | core set, cached v1 baseline, sharded files |
