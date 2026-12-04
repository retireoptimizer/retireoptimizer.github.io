We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.
Where we are (2026-12-03, P7.2 Release N 🟨; branch side closed, merge pending your go)

* Pre-merge check ✅ and full-scorecard sanity ✅ vs `104d11b` (`phase7/p7.2-release-n.md`; §0.6 (22)–(23)): headline results 244/244, gates unchanged; 5 MS diagnostic diffs = HiGHS wall-clock backstop (§11 item 9). Scorecard outputs reverted.
* Version 2.4.0 in `package.json`; lab `#/lab` stays hidden (your calls). Release notes draft `release-notes-N.md` (your wording pending).
* `main` has 2.3.1 (`4a19d72`, `1fa0591`: survivor SS, `ssStartAge`) that the branch never got. `git merge-tree` conflicts: `src/engine/projection.ts`, `src/engine/explain/optimizerRationale.ts`; `package.json` and `releases.ts` touched on both sides (§0.7 2026-12-03).

This session, with the user:

1. Start: `git status` (clean), `git log --oneline -3`, `git log --oneline optimizer-v2..main` (expect exactly `1fa0591`, `4a19d72`; anything else: stop and report).
2. On the user's go: `git checkout main && git merge --no-ff optimizer-v2`. Resolve keeping both sides: in `projection.ts` both the `ssStartAge` HSA change and P7.0's pre-59½ code; in `optimizerRationale.ts` both `ssStartAge` and the F10 / P8.1 wording; `package.json` 2.4.0; `releases.ts` keep 2.3.1 and add a 2.4.0 entry above it from `release-notes-N.md` (user's wording).
3. Checks on `main`: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`, `pnpm test:opt`. Golden CSVs and `bitExact` must pass unchanged (2.3.1 moved none on `main`); a failure is a merge bug, stop and report.
4. Re-score coupleDeath + HSA runs on `main` (`--only` list, v2 and v1, `caffeinate`; back up and restore `scorecard/` first, `raw/` resumes): record how far 2.3.1 moves them in `p7.2-release-n.md` §3 (recorded, not gated; v1 is no longer a cache hit since the projection changed).
5. Tracker on `main`: P7.2 ✅, §0.1 next action P7.3 Release N+1, §0.6 line. Commit. No PR, never push (push is the user's call).

Rules (unchanged): golden CSVs and `bitExact` never change; `optimizer.ts` (v1) frozen; `projection.ts` only for the pre-59½ feature (and the 2.3.1 merge resolution); verifier changes via review + §0.7; no plan-named logic; plan changes need the user + §0.7; no PRs, never push. A commit on `main` during a branch is merged into the branch the same session. Delete throwaway files before committing.
