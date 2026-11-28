We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* P5.6 ✅ `64ce689`: ratchet re-recorded on the P5.5 verifier. K-owned gap $2,609 (`baseMatches` true); B-owned $118,918, boundary infeasible; Z65 $348 (real, clean path).
* P5.7 ✅ `19ccc7c`: v2 full set with the verifier (`SCORECARD_V2_VERIFY=1`). G8 244/244 identical, G-C 244/244, G5 152/152. G4 207/244 under the amended rule (Max Spending by the boundary only, §0.7 2026-11-28): ME 78/89, MS 88/89, ER 41/66. Triage: `phase5-g4.md`.
* Phase 5 exit question answered (2026-11-28): ER class A fixed before the exit (P5.8); G6 / G7 on core (P5.9); G10 v1 fallback at Release N (D13); browser improve pool before P6.2 (D14, P6.1a). `test:opt:engines` green at `19ccc7c` (v1 131, v2 135, 16 min).

Start of session

1. Read `redesign-plan.md` §0 (§0.1, the P5.6–P5.9 rows, the 2026-11-28 rows of §0.3, §0.6 and §0.7), §8.1, §8.2, plus `phase5-g4.md`, `redesign-session-prompt.md` and `CLAUDE.md`. Read `src/engine/optimizer2/goals/earliestRetire.ts`, the move set it uses (`optimizer2/moves/`), and `__scorecard__/verifier/audit.ts` (anchor moves, for the idea only: v2 must not import the verifier).
2. Run `git status` and `git log --oneline -10`. Confirm the tracker matches: P5.6 `64ce689`, P5.7 `19ccc7c`, then this prompt's commit (MS G4 rule, exit decisions, tracker). If not, fix the tracker first and say what was wrong.

Scope

1. P5.8: Earliest Retire end-balance refine.
   * Measure first: on B-owned, M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned and X-fireopt-optimized (ER), say which stage of `earliestRetire.ts` sets the shipped policy at the solved age and why it leaves conversion room (55–57, 59–63 on B-owned) and pre-tax bracket-top room unused. Report before changing code.
   * Then propose a general change (no plan-named logic): e.g. anchor moves (conversion / pre-tax draw to the standard deduction, bracket tops, 0 % LTCG top, IRMAA tiers, with the pre-59 lock) in the refine at the solved age. Include a runtime estimate against D3 (ER is at 0.42× of v1 in Node).
   * After my go: fast tests, the optimizer2 opt files, then an ER-only full re-run with the verifier (`--only`, ~66 runs, `--workers 2`, nice 19). Target: no ER G4 fail > 0.1 %; G3, G-C and the ER timing not worse. Then re-record the ratchet (own commit, before/after table).
2. P5.9: v2 start hooks (start the solve from a given policy: v1's result, a constant split, the LP seed), then G6 and G7 on core. If v2 fails G7 broadly, bring the numbers and a threshold proposal; don't change the gate without my agreement.
3. Phase 5 exit: `test:opt:engines` once more, then §0.1 to Phase 6 if both tasks pass. The next prompt starts at P6.1, then P6.1a.

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options).
* `pnpm test:fast` after every code change (re-run `moves.test.ts` / crude timeouts alone if they flake under load). Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; optimizer2 changes also run the optimizer2 opt files.
* One heavy run at a time when its timings matter. Scorecard: `--workers 2`, nice 19, `--only` subsets where possible.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement, then a §0.7 entry. No PRs, never push.
