We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* P5.6 ✅ `64ce689`: ratchet re-recorded on the P5.5 verifier.
* P5.7 ✅ `19ccc7c`: G4/G5 for v2 on the full set (`SCORECARD_V2_VERIFY=1`). G5 152/152. Max Spending G4 is judged by the boundary only (§0.7 2026-11-28).
* P5.8 ✅ `2323e9f`: Earliest Retire clean re-improve of the shipped proof (step 7 in `earliestRetire.ts`; new `improve` options `noRoundTrip`, `holdLock`). G4 ER 41 → 53/66, 0 runs worse; full G4 219/244. 8 ER residuals ≤ $7,058 accepted.
* P5.9 ✅ `0265f43` + gates `c222c65`: start hook `SolveOptions.start`; scorecard starts (v1's result, even split, all pre-tax) behind `SCORECARD_V2_STARTS=1`; nudges behind `SCORECARD_V2_STABILITY=1`. Core run: G5 / G8 / G-C ✅, G4 10/12. G6 and G7 amended (§0.7 2026-11-28): G6 = no start beats the shipped result, 11/12; G7 = distance 0.10 + spending symmetry, 7/12.
* Decisions: D13 (G10: v1 fallback for `mcAware` at Release N), D14 (browser improve pool before P6.2, task P6.1a).

This session: P5.10, then the Phase 5 exit.

Start of session

1. Read `redesign-plan.md` §0 (§0.1, the P5.8–P5.10 rows, the 2026-11-28 rows of §0.3, §0.6 and §0.7), §7.1, §7.3, §8.1, §8.2, plus `phase5-g4.md`, `redesign-session-prompt.md` and `CLAUDE.md`. Read `src/engine/optimizer2/goals/maxEnd.ts`, `core/solve.ts`, `canonicalize.ts` and `certify.ts`.
2. Run `git status` and `git log --oneline -10`. Confirm the tracker matches: P5.8 `2323e9f`, P5.9 `0265f43`, the P5.9 gates commit `c222c65`, then this prompt's commit. If not, fix the tracker first and say what was wrong.

Scope

1. P5.10: K-owned Max End.
   * Facts: the shipped v2 result is $1,724,099. Each of the three independent starts reaches $1,729,879–$1,730,106. The verifier gap is $2,609. G7 spending nudges are lopsided: +$37.2K / −$28.6K.
   * F-owned (gap $2,668, nudges +$46.7K / −$38.4K, G7 distance 0.892) may share the cause; check it the same way.
   * Measure first, the way P5.8 did. Trace the default solve on K-owned stage by stage: raw seeds, improved seeds, the LP pass (reference, passes, `frozen`), the improved LP, `best`, then canonicalize (loss, `capBound`, moves) and anything after it. Compare with a `start` run that ends higher.
   * Find where the ~$6K is lost or never reached: a candidate that scored higher but lost the pick, canonicalize's loss, a budget cap, or the LP's reference.
   * Report the cause with numbers before changing code. Measurement code goes in a scratch test that you delete afterwards (`--silent=false --reporter=verbose` to see output).
   * Then propose a general fix (no plan-named logic), with a runtime estimate against D3 (Max End is at 0.97× of v1 in Node, the tightest goal). Prefer fixes that can't regress, like P5.8's "start from what ships, adopt only gains".
   * After my go: fast tests, the optimizer2 opt files, then a Max End full re-run with the verifier (`--only` on the 89 ME runs, `--workers 2`, nice 19).
   * Target: K-owned G6 passes; no ME run worse than its P5.7 metric by more than $1; G1 / G-C not worse; ME runtime within D3.
   * Then re-record the ratchet (own commit, with a before/after table), and re-run the core with starts + nudges if the fix touches the solve (~32 min).
2. Phase 5 exit: run `pnpm test:opt:engines` alone (~16 min), then move §0.1 to Phase 6. Write the next prompt, starting at P6.1 then P6.1a (browser improve pool, before P6.2).

Scorecard tooling (learned 2026-11-28)

* `pnpm scorecard --only <file>` rewrites `scorecard/v2-full.json` with just the subset. Back up the full file first, then merge the subset's records back by `runId` (a small node script). After the merge, regenerate the reports with `--report-only`.
* A background run notifies on completion; don't start polling loops. `pgrep -f "<pattern>"` inside a shell loop matches its own command line and never ends.
* Switches for v2 checks: `SCORECARD_V2_VERIFY=1` (G4/G5), `SCORECARD_V2_STARTS=1` (G6), `SCORECARD_V2_STABILITY=1` (G7). Core with all three takes ~32 min at `--workers 2`.

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options).
* `pnpm test:fast` after every code change (re-run `moves.test.ts` / crude timeouts alone if they flake under load). Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; optimizer2 changes also run the optimizer2 opt files and the ratchet.
* One heavy run at a time when its timings matter. Scorecard: `--workers 2`, nice 19, `--only` subsets where possible.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement, then a §0.7 entry. No PRs, never push.
