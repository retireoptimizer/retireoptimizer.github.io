We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far:
* P5.4 ✅: `pnpm test:opt:engines` is green on both engines (v1 131 tests, 283 s; v2 135 tests, 730 s).
* P5.5 ✅: the frozen verifier was fixed (option (b), §0.7 2026-11-27).
  * It now expands policies from their earliest window, not from person A's retirement age.
  * It only counts contract-clean policies (no owned-conversion round-trip, no pre-lock pre-tax draw) in the audit, the perturbations, the floor and the boundary checks.

The fix stopped at fast tests (your call). This session re-measures on the fixed verifier and takes Phase 5 to its exit question.

Start of session

1. Read `redesign-plan.md` §0 (§0.1, the P5.x rows, the 2026-11-27 rows of §0.6 and §0.7), §4.4, §8.1 (G4–G7, G10), §8.3, §9.3 and §10, plus `redesign-session-prompt.md` and `CLAUDE.md`. Read `src/engine/__scorecard__/coreRatchet.ts` and `verifier/verify.ts`.
2. Run `git status` and `git log --oneline -10`. Confirm the tracker matches: P5.4 `fbde3d4`, P5.5 `15b9342`, then this prompt's commit. The working tree should be clean. If the tracker doesn't match, fix it first and say what was wrong.

State (2026-11-27)

* `coreRatchet.{me1,me2,mix}.baseline.json` were recorded on the pre-fix verifier (`50a70d8`). They still pass (the rules are one-sided), but they are loose. Expected after a re-record:
  * K-owned `baseMatches` true, with a gap far below $47,883;
  * B-owned and Z65 gaps lower;
  * B-owned boundary infeasible.

  Not yet measured.
* The scorecard's v1 verifier numbers (`scorecard/v1-core.json`, `v1-full.json`) are pre-fix. `SCORECARD_VERSION` was not bumped, because a bump forces a ~7 h v1 full recompute. The fix only changes v1 numbers where v1's result breaks the contract (round-trips, pre-59) or has windows before A retires.
* The v2 scorecard engine runs with `verify: false` (`__scorecard__/engines.ts`), so G4/G5 for v2 on the full set have never been measured.
* G6 (start independence), G7 (stability) and G10 (Monte Carlo) are unmeasured for v2:
  * v2 has no start hooks;
  * the stability nudges are off for v2;
  * v2 has no Monte Carlo refine, so `mcAware` falls back to v1.
* The browser improve pool is not built. P6.4 browser timing depends on it, and Max End is already at 0.97× of v1 in Node.

Scope

1. **Ratchet re-record (P5.6).** `UPDATE_RATCHET=1 OPTIMIZER_ENGINE=v2`, one file at a time, alone. Own commit, with a before/after table per run: verifier gap, `baseMatches`, boundary, floor. Explain any change that isn't one of the expected ones above before committing.
2. **G4/G5 for v2 on the full set (P5.7).** Propose first, with a measured cost estimate, how to turn the verifier on for v2 (e.g. an env override of `scoreOptions` in `engines.ts`; the verifier code stays as is). Then run it after my go, with `--workers 2`, `nice 19`. Report G4 (gap ≤ max($100, 0.01 % of the metric); Max Spending leftover) and G5 (floor never beats v2), with the failing runs listed and triaged per §8.2.
3. **v1 verifier numbers.** Recommend one of these, and let me choose:
   * bump `SCORECARD_VERSION` (~7 h v1 recompute);
   * re-verify v1 core only;
   * leave v1 as pre-fix and note it in the reports.
4. **Phase 5 exit question.** Put to me, with options and costs:
   * G6 (v2 start hooks);
   * G7 (stability nudges on v2, ~4× full-scorecard time);
   * G10 (accept the v1 fallback for `mcAware` at Release N, or build an MC refine);
   * whether the browser improve pool comes before P6.1–P6.3 or with P6.4.
5. Tracker: new rows P5.6 / P5.7 (🟨 → ✅ with evidence), a session-log row, and the next prompt.

Rules that matter most (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options).
* Run `pnpm test:fast` after every code change. Fast-tier timeouts in `moves.test.ts` and crude tests are known flakes under load: re-run them alone.
* Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`. When optimizer2 changes, also run the optimizer2 opt files. Run `pnpm test:opt:engines` before the Phase 5 exit.
* One heavy run at a time when its timings matter. The scorecard on this machine: `--workers 2`, `nice 19`, and `--only` subsets where possible.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement first, then a §0.7 entry. No PRs, never push.
