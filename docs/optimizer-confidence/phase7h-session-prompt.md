We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan). Read `CLAUDE.md` first.

Where we are (2026-12-02, P7.1 RC1 ✅, local tag `rc1`; next P7.2 Release N)

* RC1: `8a6c8cb` `DEFAULT_ENGINE` = v2 (rollback one line, `optimizeEngine.ts`); `e68b73e` e2e 25/25 on the default engine; `104d11b` v2 G4–G7 full set. Tag `rc1` is local, never pushed.
* v2 G4–G7 full set (2026-12-02, results bit-identical to `f2c8ead`): G4 218/244, G5 150/152, G6 194/244, G7 99/244 (v1 86/244). G1 83/89, G2 84/89, G3 51/66, G-C 244/244, G12 ✅. Triage `phase7/p7.1-g4g7.md`. Your calls: not RC1 blockers, carried; §0.5 1 new + 4 re-classed (lock-respecting basins found by the verifier / starts); §11 item 8 (restart from the verifier's point / best start, §0.7 2026-12-02). G7 bar unchanged.
* `test:opt` alone after the flip: 149 passed, 12 skipped (411 s). Opt helpers pass `TEST_ENGINE` (v1) explicitly.
* G9 on the paired timing (your call 2026-12-02). P8.1 F10 ✅ before Release N: mention in the release notes.
* Carried (not blockers): B-owned ER certificate `gapBound` $25,065; SS auto-fix stale mark (`InputsPage.tsx`, Phase 2); browser v2 planA + bracket-fill Max End 23.6 s vs v1 3.1 s (inside D15).

This session, P7.2 Release N (§10), with the user:

1. Start: `git status`, `git log --oneline -6`, `git tag -l rc1`; `pnpm test:fast`.
2. Pre-merge check on `optimizer-v2` (§10): `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`, `pnpm test:opt:engines` (both engines over the opt tier, alone, ≈ 15–20 min), `pnpm test:e2e` (dev server running). Full scorecard: ask the user for timing (v1 cached unless the code hash moved; v2 ≈ 3–5 h with `--workers 4`; whether to set `SCORECARD_V2_VERIFY/STARTS/STABILITY`). Any result change vs `104d11b` is a bug to diagnose, not a new baseline.
3. Release notes (draft for the user's wording): re-optimizing gives a better result; saved results stay valid (D1); pre-59½ lock on every goal + allow checkbox (P7.0); fixed-amount expense rows (P7.0a); explanation fixes (F10, P8.1); stale-plan banner goal fix; `OptimizeResult.engine` recorded for support; rollback = flip `DEFAULT_ENGINE`.
4. On the user's go: local merge `optimizer-v2` → `main` (no PR, never push; push is the user's call). Tracker: P7.2 row, §0.1, §0.6 line.

Checks before each commit: `pnpm exec tsc -b --force` (exit code), `pnpm lint`, `pnpm test:fast`; `pnpm test:opt` when the diff touches the engine / optimizer (alone, ≈ 7 min). Update the tracker as you go (task row, §0.6 per step, §0.7 for every plan change). Delete throwaway files before committing. Rules (unchanged): golden CSVs and `bitExact` never change; `optimizer.ts` (v1) frozen; `projection.ts` only for the pre-59½ feature; verifier changes via review + §0.7; no plan-named logic; plan changes need the user + §0.7; no PRs, never push. If you must stop for the user's input: commit first (after the checks) and write the next prompt (`phase7i-session-prompt.md`).
