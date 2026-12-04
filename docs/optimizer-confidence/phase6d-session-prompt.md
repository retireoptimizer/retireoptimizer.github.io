We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* Phase 5 closed 2026-11-28. D3 (runtime): median per-run v2 / v1 ≤ 1.0× (Node Max End ≤ 1.02×), p95 ≤ v1, per case ≤ max(1.2× v1, 60 s). **D15 (2026-11-29):** browser Max End at Release N is judged only by the per-case cap and p95 v2 ≤ 60 s. D13: `mcAware` falls back to v1 at Release N.
* Phase 6, 2026-11-29: P6.1 `d4cf0f7` (`?optimizer=` switch), P6.1a `e4ffc41` (browser improve pool), P6.2 `980bb47` (compare panel), **P6.3 `0f7bb94`** (UAT pack: `docs/optimizer-confidence/uat/`, 16 corpus exports, generator `src/engine/__scorecard__/uatPack.ts`, checklists and reasons in `uat/README.md`), **P6.4 `aaa7e7a` + D15 `10ba7ae`** (browser timing in `uat/signoff.md`, G9 browser ✅ under D15; `phase6/p6.4-browser-timing.md`), **P6.4a `760e608`** (D16: pool worker as a separate asset, `optimizer2/pool/poolWorkerSpawner.ts`; the single-file build aliases it to the inline variant).
* **P6.5 (user-owned UAT sign-off) 🟨:** U1–U4 pass, 12 of 45 rows, each with evidence in the row's Notes (`uat/signoff.md`); session-log row 2026-11-29 (7). Remaining: U5, U6, U7, U8, U9, U10, U11a, U11b, U11c, U12, U13 (incl. the MC-aware row), U14.

This session: continue P6.5 at U5

1. Start: read `redesign-plan.md` §0 (§0.1, P6.x rows, D3 / D13–D16, the 2026-11-29 rows of §0.6, §0.5 triage log), §9, `CLAUDE.md`, `uat/README.md` (personas, checklists, why each scenario), `uat/signoff.md` (done rows show the evidence style). Run `git status` and `git log --oneline -10`; confirm the tracker matches the last commits; fix it first if not.
2. For each persona, in order, starting at U5: gather evidence for its checklist line on **all its goals, v1 and v2**, present it compactly (a table per goal, plus what could look wrong and why it isn't, or is), and give a recommendation (pass / fail / accepted, with a proposed note). **Wait for the user's verdict** and record exactly that in the Check column and Notes ("You, <date>. …"). Never tick a row yourself. Metrics and timing are already filled from P6.4; quote them, don't re-time.
3. Any failing check: triage it (cause, a §0.5 row if it's a loss), and bring it to the user with options (recommendation first). No engine change without their call. Before calling something a miss, probe it: re-project the shipped policy with the alternative and check it against the contract (pre-59½ pre-tax lock: **lock age 59, not the retirement age**; no conversion in a year with a Roth draw, i.e. round-trip; no running out). In U4, two "obvious" gains turned out to be contract-forbidden.
4. Update the P6.5 row and the session log as you go; commit after each batch of verdicts (pre-commit checks: `pnpm exec tsc -b --force` exit code, `pnpm lint`, `pnpm test:fast`). When every row passes or has an accepted note: P6.5 ✅, then plan §10 (release) with the user.

Persona notes (from `uat/README.md`)

* U5 `H-owned`: B dies at 75 (MFJ → Single). Check that conversions are front-loaded before the single-filer years (compare taxable / marginal rate before and after the death year; single brackets are about half).
* U6 `Q-owned`: 74 / 72 couple, $2M pre-tax, QCDs. IRMAA: years land below a tier top, not $1 above. The `measureRates` probe shows it: "up" ≫ 1 (the next $1K crosses a tier) with a normal "down" means just under a tier; a "down" ≫ 1 means parked just over one (that's what v1 did in U4 at 67 / 70).
* U7 `D-owned` with 20% basis: 0% LTCG room used; gains harvested at the 0% top (look at `ltcg`, ordinary taxable vs the 0% LTCG top for a single filer).
* U8 `P-owned`: Max Spending higher than v1 (yes, +$425); leftover ≈ 0; never runs out (check `ranOut`, end balance). ME / ER both deplete or are equal.
* U9: legacy target 25% (`legacyTargetTaxAdjReal`); spend maximized with after-tax legacy met exactly. Compare the MS end balance to the target (v2 MS end $501,490 vs v1 $510,210; check the target value in the file). The U9 ER row is an accepted G3 triage entry.
* U10 `C` (bracket-fill conversions, mode-owned): the conversion setting is untouched; only withdrawals change (compare `rothConv` between v1 and v2, which should be identical, and the stored settings). U10 MS −$261 is within the G2 tolerance. For the manual-schedule variant: switch the mode to Manual in the app and re-run (optional).
* U11a/b/c (`R` HSA, `S` TIPS, `T` QCD): feature behaviour unchanged (HSA draws / receipts, rung maturities, QCD amounts the same between engines where the policy doesn't own them); result not worse (U11b MS −$104 within tolerance).
* U12 `X-fireopt-optimized`: imports as out of date. Re-optimize twice → identical (run v2 twice and compare JSON); nudge spending ±0.5% → schedule shape unchanged (compare per-year draws / conversions). U12 MS −$39 is within tolerance.
* U13 `A-owned`: ME / MS / ER via the compare panel as usual. MC-aware row: Monte Carlo page, MC optimize with a fixed seed and `?optimizer=v2` → reports engine v1 (D13); record success rate and tail outcome, v1 = v2 by construction.
* U14: retired single (age 66); all goals work; ER reports 66 on both (already measured).

How to gather evidence (what worked in U1–U4)

* RC build: `VITE_RELEASE_CANDIDATE=1 pnpm exec vite build`, then `cp docs/optimizer-confidence/uat/*.json dist/uat/` (a build empties `dist/`), and write `dist/uat/flat/<id>.json` = `optimizerView(importPlanFromJSON(file))` with a throwaway vitest file (date pinned with `pinDate`; delete it afterwards). `preview_start fireopt-preview` (4173).
* In the page: wait for `globalThis.__fireoptEngine` (poll up to ~15 s; **the pane reloads the page whenever a turn ends**), start runs without awaiting and keep results on `window`, then poll with awaited `preview_eval` calls of ≤ 28 s. `__fireoptEngine().optimize(plan, goal, { useNelderMead: true, thorough: true, engine })`. Rows: `projection.rows` (`ageA`, `ordIncome`, `stdDeduction`, `marginalRate`, `rothConv`, `wdTrd`, `wdTax`, `wdRth`, `rmd`, `ltcg`, `acaMagi`, `acaPremium`, `irmaaMagi`, `endTraditional`, `endTaxable`, `totalSS`, `inflationFactor`: divide by it for today's $).
* The compare panel (import via the header file input with a `DataTransfer`; set `plan.strategy.optimizer.goal` in the JSON first; button "Run v1 and v2", then "Verify" per engine) gives the verifier gap and certificate. Screenshots of the hidden pane don't scroll to the panel; quote the panel text instead.
* Measured marginal rates (Node, throwaway vitest file **without** `--project opt`, since that project only runs its listed files): `optimizeWith` (after `setHighsLoader(nodeHighsLoader)` and `prepareEngine`) → `applyResultToPlan` → `runProjection` → `measureRates(expandPerYear(p, p.customPolicy), proj, decisionYears(p).from, ws => runProjection(p, { policy: { windows: ws, source: 'optimizer' } }))` and `bracketInversions` (`optimizer2/rates.ts`). Inversions ignore growth, so on plans with returns some are justified. The certificate gap bound and the verifier say whether anything is exploitable.

Tooling notes

* `.claude/launch.json`: `fireopt-dev` 5173 (often held by another session), `fireopt-preview` 4173 (serves `dist/`), `fireopt-singlefile` 4180. Never start servers with Bash.
* A background Bash run notifies on completion; don't poll its output file or start shell polling loops.

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry. No plan-named logic; output = f(plan, goal, options).
* Update the tracker as you go and commit it with the work. Plan changes need the user's agreement, then a §0.7 entry. No PRs, never push.
* If you have to stop for the user's input: commit first (after the pre-commit checks) and write a self-contained prompt for the next session.
