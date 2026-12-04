We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). P5.3 is ✅: the scorecard-core ratchet runs v2 on the 12 core runs in 3 opt-tier files (`src/engine/__scorecard__/coreRatchet.{me1,me2,mix}.test.ts`, skipped under v1), and `optimizerAudit` is v1 only. P5.4 adds `pnpm test:opt:engines` (§8.3: "running the opt tier twice with `OPTIMIZER_ENGINE=v1` and `OPTIMIZER_ENGINE=v2`. Required before each phase exit and before the merge into `main`").

Start of session

1. Read `redesign-plan.md` §0 (§0.1, the P5.x rows, the 2026-11-27 rows of §0.6), §4.4 (verifier), §8.1, §8.3, §10 and §11, then `phase5-inventory.md` § P5.2 results, plus `redesign-session-prompt.md` and `CLAUDE.md`.
2. Run `git status` and `git log --oneline -10`. Confirm the tracker matches: P5.3 build `ecc32ea`, baselines `50a70d8`, then the P5.3 close + this prompt. The working tree should be clean. If the tracker doesn't match, fix it first and say what was wrong.

State at the end of the last session (2026-11-27)

* Opt tier on v2 (`OPTIMIZER_ENGINE=v2 pnpm test:opt`): last full run 616 s (P5.2). Since then `optimizerAudit` skips on v2 (−~112 s) and the 3 ratchet files run on v2 (152 s wall in parallel, ~2 min each alone). v1 opt tier: 331 s (P5.2); the ratchet files skip.
* Ratchet re-record: `UPDATE_RATCHET=1 OPTIMIZER_ENGINE=v2`, one file at a time. Snapshot / audit pins: `UPDATE_BITEXACT=1` / `UPDATE_AUDIT=1` (per-engine files).
* Frozen-verifier findings (P5.3, pinned as measured, option (a)):
  * It drops policy windows before person A retires (K-owned: v2 converts at 58–64; base $1.345M vs metric $1.724M).
  * It gains through round-trips and pre-59 pre-tax draws the contract forbids (B-owned $149K gap and boundary "feasible at 54"; Z65 $349).

  Until a reviewed fix (option (b), plan change, §0.7), G4 can't be judged for v2.
* G4–G7 and G10 are still unmeasured for v2 on the full set. Raise this with me (together with option (b)) before Phase 5 can end.

Scope

1. Add `test:opt:engines` to `package.json`: the opt tier under `OPTIMIZER_ENGINE=v1`, then under `OPTIMIZER_ENGINE=v2`. Fail if either fails, and report each run separately. Keep it a plain script (no new tooling). `test.yml` stays unchanged.
2. Run it alone (one heavy run at a time, ~15 min). Both runs must be green. Record files / tests / seconds per engine in the P5.4 row and a session-log row. If anything fails, stop and report with numbers. Don't loosen a pin without my call.
3. Tracker: P5.4 🟨 at the start, then ✅ with the commit. Then put the Phase 5 exit question to me:
   * G4–G7 / G10 for v2;
   * the verifier fix (option (b));
   * whether P5.5+ is needed, or Phase 6 (browser pool / UAT) starts.

   Write the next prompt accordingly.

Rules that matter most (unchanged)

* `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change (option (b) needs my agreement first).
* No plan-named logic; output = f(plan, goal, options).
* Run `pnpm test:fast` after every code change. Fast-tier timeouts in `moves.test.ts` and crude tests are known flakes under load: re-run them alone.
* Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement first, then a §0.7 entry. No PRs, never push.
