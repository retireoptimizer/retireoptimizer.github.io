# Release N — draft release notes (for your wording)

Version: **2.4.0** (your call 2026-12-03; minor: new optimizer, new plan options; follows 2.3.1 on `main`).

---

## What's new

### A better optimizer
- **Re-optimizing now finds a better plan.** "Optimize for me" uses a new search engine. On our test set of 244 plans it matches or beats the old optimizer on almost every goal and plan: Max End Balance 83 / 89, Max Spending 84 / 89, Earliest Retirement 51 / 66, with every result passing the same safety checks (244 / 244).
  <!-- G1–G3 as "matches or beats": G1 = end balance ≥ v1 − $1; G2 = spend ≥ v1 − max($500, 0.25 %); G3 = age ≤ v1, then end ≥ v1 − $1. Your call whether to quote numbers. -->
- **Your saved results stay as they are.** A plan you optimized before this release isn't marked out of date and shows the same numbers until you press Optimize again.

### Withdrawals before 59½
- **Every goal now avoids early-withdrawal penalties.** Max End Balance and Max Spending used to draw from IRAs and 401(k)s before 59½ without counting the 10% penalty; only Earliest Retirement avoided it. Now all goals hold off pre-tax withdrawals until each person reaches 59½ (by birth month). This applies to each spouse separately.
- **New option: "Allow withdrawals before 59½ (pays the 10% penalty)"**, in Inputs › Optimization Goal and on the Dashboard's Optimize tab, shown while someone is under 59½. Leave it unchecked to avoid the penalty.
- **The penalty now shows up.** It appears in the Projections "Early WD Penalty" column (shown when non-zero), the cash-flow Sankey, the Dashboard's all-in tax, and lifetime-tax explanations. A warning says who chose the early draw: you, in "Set it myself", or the optimizer, when it had no other option.
- **New field: "Roth contributions (optional)"**, under the Roth balance of anyone under 59½. Contributions can come out early without tax or penalty; only earnings are penalized.

### Lock an expense's amount
- **The new lock button on an expense row keeps that amount fixed** when Max Spending or the spending slider scales your spending (inflation still applies). Example: gifts held at the annual gift-tax exclusion.
- New Projections columns: **Realized Gain** and **Total Outflow**. A warning appears when a brokerage account's cost basis looks wrong.

### Clearer explanations
- The decision trace quotes tax ceilings for your filing status. Before, a single filer saw married-filing-jointly figures.
- Roth conversion notes say who set the amount: you, the optimizer, or the conversion mode.
- Bracket wording now says "federal tax bracket" and notes that Social Security taxation can push the real marginal rate higher. Tax Drag lines read "Federal / State Bracket Rate".

### Fixes
- **Stale-plan banner:** "Re-optimize" on Projections, Taxes or Monte Carlo now uses the goal you picked on Inputs. Before, it reverted to the old result's goal.
- Fonts are bundled with the app, so the single-file build works offline. The Taxes `?tab=` links and the Help link work under every way of opening the app.
  <!-- 6755219 audit quick wins; drop if you don't list small fixes. -->

---

## Known limits (carried, not blockers)
- On some plans a slightly better plan exists nearby that the optimizer doesn't reach (local-optimality and stability checks: §0.5, `phase7/p7.1-g4g7.md`). It's never worse than the old optimizer by more than the tolerances above.
- Monte Carlo-aware optimizing still uses the old engine (D13).
- In the browser, Max End Balance with bracket-fill on some plans takes longer than before (about 24 s vs 3 s on one test plan), within the 60 s limit.
- The Social Security auto-fix doesn't mark the result out of date (Inputs page).

---

## For support / internal
- Each optimizer result records `engine: 'v2'` (`OptimizeResult.engine`). Saved results show `v1` or no field until re-optimized. The engine isn't part of the out-of-date key (D1).
- **Rollback:** set `DEFAULT_ENGINE` to `'v1'` in `src/engine/optimizeEngine.ts`. That's one line; v1 stays in the code until Release N+1.
- Known diagnostic carry: B-owned Earliest Retire certificate `gapBound` $25,065 (certify's improve allows round-trips the ER proofs forbid; diagnostic only, the shipped result is unaffected).
- Plan store version 39 (no-op migration). New optional fields: `rothBasis`, `fixedAmount` on expense rows, `allowEarlyWithdrawals`. Plans without them give bit-identical results.
- The lab Inputs redesign at `#/lab` is in the build (not linked from the nav); stays hidden, not removed (your call 2026-12-03).
