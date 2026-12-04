We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.

Where we are (2026-12-03, P7.2 Release N 🟨; pre-merge check in progress)

* RC1 ✅ local tag `rc1` (never pushed). No `src/` or `scripts/` change since `104d11b` (v2 G4–G7 full set).
* Pre-merge check on `optimizer-v2` (§10), 2026-12-03 session: `tsc -b --force` 0, `lint` clean, `test:fast` 1750 passed / 1 skipped, `test:e2e` 26/26, `test:opt:engines` v1 149 passed, v2 152 passed + 1 timeout (samplePlan bracket-fill test, 119 s alone vs 150 s budget; timeout raised to `engineTimeout(90_000)` like its sibling, test-only). Tracker §0.6 (22).
* Full scorecard (your run, overnight, same flags as `104d11b`):
  `SCORECARD_V2_VERIFY=1 SCORECARD_V2_STARTS=1 SCORECARD_V2_STABILITY=1 pnpm scorecard --set full --engines v1,v2 --workers 4`
  (≈ 5 h 19 m last time; v1 all cache hits; seconds contended, not judged — G9 stays on the paired timing).

This session: take up the scorecard results and close out P7.2 Release N (§10), with the user:

1. Start: `git status` (only `docs/optimizer-confidence/scorecard/*` should be modified), `git log --oneline -4`, `git tag -l rc1`.
2. Scorecard sanity vs `104d11b` (as `phase7/p7.1-g4g7.md` §1): pass count (488/488 expected), report step, errors / missing; v1 244/244 identical except `seconds` (cache hits); v2 `metric`, `age`, `spend`, `endValue`, `policyHash`, `evaluations`, `years` identical 244/244 vs `git show 104d11b:docs/optimizer-confidence/scorecard/v2-full.json` (diff by run id, ignore `seconds` / `info.sec*`). Gates must match: G1 83/89, G2 84/89, G3 51/66, G4 218/244, G5 150/152, G6 194/244, G7 99/244 (v1 86/244), G-C 244/244. **Any result change is a bug to diagnose, not a new baseline** — stop and report to the user.
3. If identical: write `phase7/p7.2-release-n.md` (pre-merge check results, one table); either revert the scorecard outputs (`git checkout -- docs/optimizer-confidence/scorecard`) or commit them if only `seconds` moved (your call; default revert, keeps `104d11b` the reference).
4. Release notes (draft for the user's wording, `docs/optimizer-confidence/release-notes-N.md`): re-optimizing gives a better result; saved results stay valid (D1); pre-59½ lock on every goal + "allow withdrawals before 59½" checkbox (P7.0); fixed-amount expense rows (P7.0a); explanation fixes (F10, P8.1: filing-status ceilings, who set the conversion amount, federal-bracket wording); stale-plan banner re-optimizes the selected goal; `OptimizeResult.engine` recorded for support; rollback = flip `DEFAULT_ENGINE` in `optimizeEngine.ts`. Known, carried: G4–G7 items (§0.5), B-owned certificate `gapBound` $25,065, SS auto-fix stale mark, browser planA bracket-fill Max End 23.6 s (inside D15).
5. Checks, then commit on `optimizer-v2`: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`. Tracker: P7.2 row, §0.1, §0.6 line.
6. On the user's go: local merge `optimizer-v2` → `main` (`git checkout main && git merge --no-ff optimizer-v2`), `pnpm test:fast` on `main`; no PR, never push (push is the user's call). Tracker on `main`: P7.2 ✅, §0.1 next action P7.3 Release N+1.

Rules (unchanged): golden CSVs and `bitExact` never change; `optimizer.ts` (v1) frozen; `projection.ts` only for the pre-59½ feature; verifier changes via review + §0.7; no plan-named logic; plan changes need the user + §0.7; no PRs, never push. Delete throwaway files before committing. If you must stop for the user's input: commit first (after the checks) and write the next prompt (`phase7j-session-prompt.md`).
