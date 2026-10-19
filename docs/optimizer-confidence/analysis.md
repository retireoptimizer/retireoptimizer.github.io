# Optimizer confidence — analysis and recommendations

Status: analysis complete, no optimizer changes made. Inputs for an implementation plan.
Branch: `optimality-audit` (local only). Data: [audit-baseline.md](audit-baseline.md).

## 1. Summary

The optimizer finds good answers most of the time. It can't tell how good they are, and nothing outside it checks. Phase 1 added that check: an independent **optimality audit**. Run on every fixture plan, it shows:

1. **The max-end-balance search leaves small but consistent money on the table.** It's 0–0.31% of the final score, and 15 of 19 working fixtures have a gap above zero.
2. **The outer goals are much weaker.** The gap is 1.5% for Earliest Retire, and 9.5% and 72% of the leftover end balance for Max Spending (money that could have been spent). These goals never use the multi-start search.
3. **A policy a user could set by hand beats the optimizer in 3 of 21 cases.** That policy is "the same withdrawal split every year, no conversions".
4. **Results depend on where the search lands.** Changing spending by ±0.5% changes the shipped schedule's shape a lot in 6 of 19 plans (policy distance 0.34–0.74), while the score barely moves. Many equally good policies exist, and which one ships comes down to the search path.
5. **The audit closes the measured gaps in under 1 second, using 4–6K projections.** On your plan, the optimizer spent 372K. The cost comes from how the search is built, not from a lack of compute.

What I recommend: make the optimizer **verifiable first, then redesign it**. Run the audit's moves as a final strict-improvement pass. Fix the outer goals so they get the same search quality as max-end-balance. Separate "optimize" from "make it look smooth". Only then redesign the search space, with an LP oracle as the independent yardstick. Section 7 has the plan and the measurable acceptance criteria.

## 2. What Phase 1 built

`src/engine/audit/optimalityAudit.ts`:

- `auditPolicy(plan, policy, opts)` and `auditOptimizeResult(livePlan, result)` take any finished policy and score it with the optimizer's own objective. `endTaxAdjustedReal` is the after-tax end balance; running out of money is always worse than not.
- **Move families** the optimizer's per-year grid can't represent:
  - **anchor**: resize one year's conversion or pre-tax draw so it lands exactly on a tax kink: the standard deduction, each bracket top up to 24%, the 0% LTCG top, an IRMAA tier, or 400% FPL.
  - **shift**: move $1K, $5K or $20K of ordinary income from a high-rate year to a low-rate year. The move goes through either lever in each year (a conversion, or a pre-tax draw swapped against Roth or taxable), so spending stays unchanged.
  - **polish**: fine single-year steps.
- **Measured marginal rates, both directions.** For each year the audit adds and removes $1K of ordinary income and measures the change in federal tax, state tax, ACA premium and IRMAA two years later. The two directions differ at a kink: a year filled to the top of the 12% bracket costs 22% more on the next dollar but saves only 12% on the last one. The bracket rate stored on each projection row is badly wrong in Social Security years. See finding F6.
- **Strict acceptance.** A move is kept only if it improves the score by more than $1. There's no smoothness tie-break.
- **Respects the same constraints the optimizer does.** It never writes a conversion into a policy whose conversions come from a mode. For Earliest Retire, it never raises the pre-tax share before 59.
- **Outputs:** the gap (a lower bound on how far the policy is from optimal), the moves, gain by move family, and inversions before and after the audit.

Tests:

| Tier | File | What it does |
|---|---|---|
| fast | `audit/optimalityAudit.test.ts` | 15 unit tests, about 1s: exact scoring, finds a planted gap, converged output finds nothing more, deterministic, budget, mode-owned conversions, pre-59 lock |
| opt | `audit/optimizerAudit.test.ts` | Ratchet. Pins each cheap fixture's gap in `optimizerAudit.baseline.json`. A gap may shrink but not grow. About 28s |
| heavy | `__study__/optimalityAudit.study.test.ts` | Produces `audit-baseline.md` |

Fixture: your export, stored as `zero-return-single.json`: single filer, 0% returns and inflation, 5% state tax. With flat returns, only the rate each dollar pays matters, so it's a clean test of how well the search handles brackets.

**Limits.** The audit is itself a local search, so its gap is a lower bound, not a proof of optimality. One encouraging sign: on your plan, auditing the optimizer's output and auditing a crude "75% pre-tax every year" policy both end within $40 of $598.5K. Phase 4's LP oracle is what turns that lower bound into a two-sided bracket.

## 3. Findings

### F1. The max-end-balance gap is small but present in most plans

Gap as a share of score: D 0.23%, F 0.22%, A 0.23%, N 0.31%, R 0.19%, C 0.11%; others under 0.1%. The cheap-options ratchet shows the same pattern (D $21K, F $19K). Most of it is recovered by anchor and polish moves, which means the shipped years sit close to a kink, not on it.

### F2. The outer goals ship a much weaker search

| Case | Gap | Notes |
|---|---|---|
| Earliest Retire (your plan) | $8.8K, 1.5% | 13 inversions → 2 after the audit |
| Max Spending, plan P | $1.9K, 9.5% of end balance | |
| Max Spending, plan D | $22.0K, 72% of end balance | |

Why: `min-retirement-age` walks the retirement age down from the starting age, and at each age runs **one** warm-started `innerOptimize`. That seed is the previous age's policy, with the new first year cold-started as taxable-first. Max Spending runs a bisection of screen-only probes and then one full refinement. Neither uses `multiStartInner` or any of its ~12 competitors. So the Earliest Retire answer for your plan ($589.7K) is worse than plain max-end-balance at the same age 58 with cheap options ($596.7K). For Max Spending, the leftover end balance is spending that could have happened: the true answer is a higher spending level.

On top of that, Earliest Retire applies a **post-hoc clamp** ([optimizer.ts:1708-1725](../../src/engine/optimizer.ts)). If any year before 59 draws pre-tax, it moves that year's pre-tax share to Roth and doesn't re-optimize afterwards. **That clamp is why your year 1 has no pre-tax draw and no tax.** My earlier answer said early-withdrawal penalties weren't the reason. That was wrong: the engine doesn't charge the penalty, but this goal avoids it with the clamp. The clamp is right in intent. What's missing is re-optimizing afterwards: the 12% bracket room at 58 could have been filled with a conversion, which carries no penalty.

Re-running the full max-end optimizer from scratch on a solved plan isn't uniformly better either. On both Max Spending cases it **ran out of money**, at a spending level the warm-started bisection had shown to be feasible. At a razor-thin feasibility boundary, the starting point decides the outcome.

### F3. A hand-set policy sometimes beats the optimizer

The best constant split with no conversions (45 projections) beats the shipped result on D (+$2.5K), F (+$1.6K) and your Earliest Retire plan (+$5.6K). This is the cleanest evidence that the result depends on the landing: the search space contains the simple policy, and the search still finishes below it.

### F4. The shipped schedule's shape is unstable

| Plan | Spending ±0.5%: score change | Policy distance (−0.5% / +0.5%) |
|---|---|---|
| B | ±$20K, gap 0 both ways | 0.73 / 0.74 |
| F | | 0.67 / 0.004 |
| C | | 0.39 / 0.000 |
| R | | 0.34 / 0.33 |
| O | | 0.34 / 0.28 |
| Your plan (Earliest Retire) | | 0.58 / 0.44 |

Policy distance is the mean per-year change in pre-tax share plus conversion ÷ $50K. Across all plans the score moves smoothly and symmetrically (about ±$40K), but the schedule's shape can jump. Several of these are **flat directions**: many policies score the same. For example, the order of Roth vs taxable when their growth and tax treatment match, or timing when returns are 0%. The search picks one depending on its path. The gap is also path-dependent: C has $0.6K / $6.2K / $5.9K and F has $6.9K / $14.8K / $1.1K across the three nudges.

For you, this shows up as "the recommendation changed shape when I nudged an input" — exactly the inconsistency you described.

### F5. Compute is not the bottleneck

- A projection on your plan takes about 0.1 ms.
- The optimizer used 10K–42K evaluations on the fixtures, 192K on your plan at fixed age 58, and 372K on Earliest Retire.
- The audit converged in 4–6K evaluations, under 1 second.

Better search moves, not more evaluations, close the gap.

### F6. Bracket rates mislead in Social Security years

On your plan, measured marginal cost compared with the bracket rate the row reports:

| Age | Bracket + state | Measured |
|---|---|---|
| 72–74 | 12% + 5% | 32–33% |
| 75–76 | 22% + 5% | 45.7% |

The cause is Social Security taxability, where each extra $1 makes up to $0.85 more of the benefit taxable. Any design that targets kinks or ranks years by rate must use **measured** rates in both directions. The same applies to the "Why" explanations shown in the app.

### F7. The objective and constraints have gaps that shape the answer

- **The 10% early-withdrawal penalty isn't modeled.** Max-end-balance draws pre-tax at 58 at no cost, while Earliest Retire forbids it with a clamp. Two goals, two rules. Roth withdrawals before 59½ are also unrestricted: no contribution basis, no earnings rule, no 5-year rule.
- **The end-balance haircut is a flat `taxAdjOrdRate` (22%) with no state tax.** On your plan, a dollar taken out now pays 5% state; the same dollar left in pre-tax at the end pays none in the haircut. So the objective structurally favors deferral by the state rate. `taxAdjLtcgRate` is 0 in your export.
- **The heir-rate assumption sets the break-even.** At 22%, a 22% conversion is roughly neutral, so small modeling choices tip the decision either way.

### F8. Tolerances are layered and the losses add up

| Where | Tolerance |
|---|---|
| Nelder-Mead accept | `max($1000, 0.1% × score)`, then prefer smoother |
| Conversion smoothing | each move may lose up to 0.1%; 6 passes × pair/triple/5-year moves |
| Split smoothing | 0.1% per move; 4 passes |
| Conversion adoption guard | conversions must beat no-conversion by `max($1000, 0.1%)` |
| Elsewhere | round-trip collapse, unreachable-split normalization, a conversion cap of `min(trad, $394K)` with 12.5% steps |

There's no total budget, so smoothing can cumulatively give away much more than 0.1%.

### F9. Fixes have piled up, each targeting a past failure

`multiStartInner` runs 3 seeds, refines 2, then up to about 12 competitor paths. Each competitor's comment names the plan it was added for: bracket-fill without conversions, zero pre-Medicare conversions, presets with pinned conversions, bracket-fill conversion at three ceilings. Each one fixed its case. Together they make behavior hard to predict, and they don't cover the outer goals.

### F10. The explanations ("Why" column) are partly wrong

- They quote "$100,800 ceiling", the married-filing-jointly 12% top, for a single filer whose 12% top is $50,400.
- The text "manual schedule sets the conversion amount to zero" appears when the optimizer chose zero ([yearDecisions.ts:123](../../src/engine/explain/yearDecisions.ts)).
- Marginal-rate statements use the bracket rate, which misleads per F6.

## 4. Root causes

1. **The decision variables don't match the problem's shape.** Tax is piecewise linear in income, so optima sit at kinks or along flat directions. The search uses fractions of withdrawals and fractions of a $394K cap, which almost never land on a kink.
2. **The basic move isn't expressible.** Good tax planning is "move income from expensive years to cheap years". Changing one year at a time can't make a two-year change. Single-year moves that fall short by more than the accept threshold get rejected.
3. **Optimizing and presenting are mixed together.** Smoothness preferences enter through accept tolerances during the search, rather than as a separate step with a single budget.
4. **The outer goals reuse a weaker inner search.** That's the source of the largest gaps (F2).
5. **Nothing independent verifies the result.** Every fix was found by example, so new competitors accumulate (F9).
6. **Many optima score the same, and nothing picks among them consistently.** So the shipped schedule depends on the search path (F4).

## 5. Options considered

| Option | What it is | Result | Effort | Verdict |
|---|---|---|---|---|
| A. Tune grids and tolerances | Finer steps, smaller thresholds | Partly closes F1, not F2–F4; more evaluations | S | No: treats symptoms |
| B. Audit as a final pass | Run audit moves inside `optimizeStrategy` for every goal, strict acceptance | Closes the measured gaps (F1, most of F2); cheap (<1s) | S | **Yes, first** |
| C. Fix the outer goals | Final policy gets multi-start + polish; Earliest Retire constraint applied inside the search; Max Spending re-probes upward with the polished policy | Closes F2 and the clamp issue | M | **Yes** |
| D. Separate optimize from present | Remove smoothness tolerances from the search; add a final canonicalize step with one total loss budget and deterministic tie-breaks | Addresses F4 and F8 | M | **Yes** |
| E. Redesign the search space | Per-year decision = target taxable income from measured-rate kinks, plus a continuous fill; within-year Roth/taxable mix solved separately; income transfers between years built in; retire most competitors | Addresses root causes 1–2 | L | Yes, after B–D, judged by the audit |
| F. LP/MILP oracle | HiGHS WebAssembly build (`highs` on npm, MIT, ~4 MB) on a linearized model: brackets, deduction, state, balances and RMDs are linear; Social Security, IRMAA and ACA need yes/no variables | Upper bound and seed, so a real gap number | L | Yes, as a **test-only oracle** first |
| G. Gradient search over all years | Finite differences across ~2N variables | Piecewise-linear objective means kinks; weak convergence | M | No, not on its own |
| H. Dynamic programming | Year-by-year over balance states | Three continuous balances; too many states | — | Reject |

## 6. Decisions needed from you

1. **Early-withdrawal penalty.** Model the 10% penalty in the engine (with Rule of 55 and 72(t) out of scope), or keep it as a constraint (no pre-tax draws before 59½) applied the same way in every goal? Also model Roth contribution basis and earnings rules?
2. **End-balance haircut.** Include state tax? Keep 22% as the default?
3. **Tie-breaking among equal policies** (for the canonicalize step): smoothest schedule, fewest conversion years, earliest conversions, or closest to the previous result (stable re-runs)?
4. **Runtime budget.** Current app-mode runs take 1–6s on the fixtures, 6–13s for Max Spending, and 20s (fixed age) or 35s (Earliest Retire) on your plan. Is "no slower than today" the limit, or is some headroom acceptable?
5. **User-facing confidence.** Show an audit line such as "no single change found that improves this by more than $X"? Or keep it internal?

## 7. Recommended plan and acceptance criteria

Each phase must pass the Phase 1 ratchet (gaps can only shrink), `test:fast`, `test:opt`, and the heavy study. Golden projection CSVs are unaffected: they don't run the optimizer. The optimizer snapshot is re-recorded on purpose.

| Phase | Scope | Accept when |
|---|---|---|
| **2a. Audit pass** | Call the audit's move families after the inner search for every goal and every shipped policy; strict acceptance; respect each goal's constraints | Audit gap ≤ max($100, 0.01%) on all fixtures and goals; floor never beats the optimizer; runtime +≤1s |
| **2b. Outer goals** | Earliest Retire: lock pre-59 pre-tax inside the search (no post-hoc clamp), then multi-start + 2a at the solved age. Max Spending: after 2a, re-run the bisection upward with the polished policy | Earliest Retire on your plan ≥ $598K; Max Spending leftover gap ≈ 0 (≤ one bisection tolerance); same checks as 2a |
| **2c. Optimize vs present** | Remove smoothness tolerances from Nelder-Mead and smoothing; a final canonicalize step with one total loss budget (≤ min($250, 0.01%)) and the tie-break from §6.3 | Policy distance under spending ±0.5% ≤ 0.05 on all fixtures; schedules don't jump |
| **3. Search redesign** | Option E. Retire competitors that the redesign makes redundant | Matches or beats 2a–2c on every fixture with no more evaluations (median); competitors removed with no ratchet regression |
| **4. LP oracle** | Option F as a test-only check for a simplified plan class (single or joint filer, Social Security, RMDs, state tax; no ACA, IRMAA, HSA or TIPS) | Optimizer within 0.1% of the LP bound for that class; then decide whether to use LP seeding in production |
| **Side fixes** | F10 explanation texts; F7 objective decisions from §6 | — |

### What "confidence" means, as numbers

- **Optimal locally:** the audit gap is at or below its threshold for every fixture and goal.
- **Not beaten by simple policies:** the constant-split floor never wins.
- **Stable:** policy distance under small input changes stays at or below its threshold, and the score moves symmetrically.
- **Same answer from different starts:** audited scores from 3 different starting policies agree within $100.
- **Close to the bound** (Phase 4): within 0.1% of the LP bound on the simplified class.

## 8. Risks

- **The audit pass could hide search weaknesses.** Mitigation: keep reporting the pre-audit gap in the study, so Phase 3 is judged on the raw search.
- **The LP model could drift from the engine.** Mitigation: oracle only, and it's always scored by re-running the real projection.
- **Tighter acceptance could make schedules spikier.** Mitigation: Phase 2c canonicalizes with an explicit, small budget.
- **Changing the objective (§6.1–6.2) shifts every result.** Ship it separately, with release notes and a store migration only if the schema changes.
