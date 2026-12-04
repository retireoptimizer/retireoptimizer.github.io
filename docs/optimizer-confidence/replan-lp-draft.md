# Re-plan around the LP proposer — draft for review

Status: **approved 2026-11-06, applied to `redesign-plan.md`** (§0.7). It replaced redesign-plan §2, §6, §7, §12 and §13 and the
P2–P5 task rows, through a dated §0.7 entry. D6 = re-plan (2026-11-06).

## 1. Why, in one paragraph

Phase 1 showed that local moves from simple or v1-style starting points reach v1 + verifier on 76% of runs at best
(`phase1-plus-results.md`). 35 of the 58 remaining losses did not move at all with 4× the starting points and 3× the budget, so
the gap is where the search starts, not how long it runs. The LP proposer models the tax rules directly and computes a
near-global starting policy. The audit's moves then polish it in the real engine. The engine stays the only judge.

## 2. What v2 becomes

```
optimizer2/
  propose/lp/        model.ts, solve.ts (HiGHS), realize.ts, linearize passes   ← lp-prototype-spec §5–§6
  propose/seeds.ts   crude+ seeds (3 constant splits + v1 screens)              ← P1.3, already built test-side
  core/solve.ts      candidates = LP proposal(s) + seeds → audit moves → best    ← P1 crude solve, promoted
  goals/             maxEnd, maxSpend (LP scalar s, then engine bisection guard), minAge (lock inside LP + solve)
  canonicalize.ts, certify.ts                                                    ← unchanged from §6
```

- **The seeds stay.** The LP is one candidate among several, never the only one. On any plan where the LP is wrong or slow,
  v2 is no worse than crude+, which is already measured.
- **The release bar does not change.** G1–G3 (never worse than v1 on any run) and the rest of §8 still decide.

## 3. Coverage: the LP class is narrow

The spec's v1 plan class covers **74 of 244 runs (30%)**. Census of what excludes the rest (a run can have several):

| Feature | Runs | Of which P1.3 still loses |
|---|---|---|
| NIIT > 0 | 69 | 29 |
| Senior bonus (2025–2028, 65+) | 48 | 16 |
| QCD / charitable | 28 | 6 |
| ACA | 25 | 13 |
| HSA | 21 | 11 |
| TIPS ladder | 20 | 5 |
| Lump-sum / inherited IRA | 17 | 2 |

Without senior bonus as an exclusion: 96 runs (39%). Proposal (D8): **frozen-constant mode.** For a feature the model does
not yet cover, take its per-year amounts from the reference projection and hold them fixed in the LP, as spec M2 already
does for Social Security. The LP then proposes for every plan; the engine refine corrects what the frozen amounts get wrong.
Features are then modeled exactly in loss order: NIIT and senior bonus first (one binary per year each), then ACA, HSA.

## 4. Revised phases

| Phase | Content | Exit / decision point | Estimate |
|---|---|---|---|
| 2 LP core | Spec M1–M3: HiGHS, model, fidelity per piece. NIIT + senior bonus added to the class | Fidelity (spec §8) on class fixtures | 4–6 days |
| 3 Propose → refine, Max End | Realize, re-linearize, frozen-constant mode, `core/solve.ts` with LP + seeds. New scorecard engine `lp` | **Checkpoint:** Max End ≥ v1 + verifier − $100 on ≥ 95% of runs. Fail → stop, report, decide (§6) | 3–5 days |
| 4 Class widening | Model the features that still lose (by count: ACA, HSA, QCD …), one per commit with fidelity tests | Max End checkpoint on the full set | 2–5 days |
| 5 Goals | Max Spending (LP scalar s + engine guard probes), Earliest Retire (lock inside the model) | Full scorecard all goals, G1–G12 | 3–4 days |
| 6 Canonicalize, certify, engine switch | Former P2.4–P2.6 | Tests green | 2 days |
| 7 Test inventory and re-records | Former P4 | `test:opt:engines` green | 2 days |
| 8 UAT, browser timing, release | Former P6–P7 | Your sign-off | 3–4 days + your testing |

Total about 19–28 working days, against 15–20 in the original plan. The LP oracle (old Phase 5) is no longer a separate
track: the proposer's MILP objective is the bound, reported per run (D4 becomes moot).

## 5. New decisions

| # | Question | Recommended | Why it matters |
|---|---|---|---|
| D7 | HiGHS (WebAssembly, ~4 MB) ships in the app | Yes, lazy-loaded inside the worker only; never in the main bundle | The spec allowed it as a devDependency only. Shipping it is required for an LP proposer |
| D8 | Plans with features the LP doesn't model | Frozen-constant mode for all plans, exact modeling added in loss order | The alternative (seeds only for those plans) leaves 61% of runs where v2 = crude+ |
| D9 | What if Phase 3's checkpoint fails | Stop and report. Fallback: keep v1, ship the targeted contract fixes (pre-59 lock, round-trips) as v1 patches | Bounds the cost if the LP is not the answer either |

## 6. Risks specific to the LP route

| Risk | Mitigation |
|---|---|
| MILP too slow in the browser (SS + IRMAA + NIIT binaries × 30–45 years) | Binaries only in years the reference projection can reach the kink; time limit with best incumbent; seeds still run |
| Realized policy cannot reproduce the LP's dollar draws (spec §6) | Measure residual per run; audit closes small gaps; explicit-dollar policy mode considered only with your approval (touches the engine) |
| Frozen-constant mode proposes poorly where a feature dominates (ACA cliff) | Those runs are measured separately in the Phase 3 checkpoint; ACA is first in line for exact modeling |
