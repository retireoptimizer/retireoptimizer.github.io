# Optimizer v2 — Phase 5 session 3 prompt (P5.3: scorecard-core ratchet)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). **P5.2 is ✅**: the opt tier
runs on either engine (`OPTIMIZER_ENGINE=v2 pnpm test:opt` 18/18; v1 unchanged). P5.3 replaces the
`optimizerAudit` ratchet with a scorecard-core ratchet in the opt tier (§8.3: "pins verifier gap and certificate
per case; may only shrink"). The new ratchet survives v1's deletion in Release N+1 (§11).

**Start of session**

1. Read `redesign-plan.md` §0 (§0.1, the P5.x rows, the 2026-11-27 rows of §0.6), §2 (certificate), §4.3–4.4
   (metrics, verifier), §8.3 and §11, then `phase5-inventory.md` § P5.2 results, plus `redesign-session-prompt.md`
   and `CLAUDE.md`.
2. Run `git status` and `git log --oneline -10`. Confirm the tracker matches: the P5.2 commits `036bb19`, `a0e19e6`,
   `fcb3fa7`, `2bdfc96`, `dcfb412`, `1175640`, then the P5.2 close + this prompt. The working tree should be clean.
   Fix the tracker first if it doesn't match, and say what was wrong.

**State at the end of the last session (2026-11-27)**

- Test engine: `src/engine/__testutil__/testEngine.ts` (`TEST_ENGINE`, `engineTimeout`). `optimizeCached` /
  `optimizeFresh` take an optional per-call `engine`.
- `optimizerAudit` now has a per-engine baseline. On v2 the gap is $0 on 5 of the 6 plans; planR is $46. Bracket
  inversions rose on planD (27 → 46) and planP (0 → 14). The ratchet doesn't pin inversions.
- Core set: `CORE_RUNS` in `__scorecard__/scenarios.ts`, 12 runs (7 Max End, 3 Max Spending, 2 Earliest Retire).
  The verifier is in `__scorecard__/verifier/` (never changes). v2's `Certificate` (`optimizer2/certify.ts`) has
  `lpBound?`, `gapBound`, `inversions`, `floorMargin`, `seedSpread`.
- G4–G7 and G10 are still unmeasured for v2. Raise this with me before Phase 5 can end.

**Scope**

1. **Design first and put it to me.** Cover:
   - which core runs go in the opt tier (cost on v2 in process, ~3 min cap per file, split if needed);
   - what is pinned per case: the verifier gap, the certificate fields, and the metric;
   - the shrink-only rule and slack (the current audit uses max($100, 5 %));
   - the baseline file and how to re-record it (`UPDATE_*`);
   - which engine it runs on: v2 only (it measures v2's certificate), skipped under v1, or also v1's verifier gap;
   - whether `optimizerAudit` is deleted now or at Release N+1 (§11).

   Measure the cost of the chosen runs before proposing.
2. **Build** as approved: an opt-tier file listed in `OPT_FILES`, calling `optimizeCached`. Record the baseline in
   its own commit with a table.
3. Tracker: P5.3 🟨 at start, then ✅ with the commits and a session-log row. Then write the P5.4 prompt
   (`test:opt:engines`).

**Rules that matter most (unchanged)**

- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- `pnpm test:fast` after every code change. Fast-tier timeouts in `moves.test.ts` / crude tests under load are known
  flakes: re-run alone.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`. When optimizer2
  changes, also the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`,
  `fidelity.v1.test.ts`; `optimizeEngine.test.ts` when the switch or `optimizer2/result.ts` changes.
- New opt-tier tests: `optimizeCached`, `engineTimeout` for limits, and a file listed in `OPT_FILES`.
- One heavy run at a time when its timings matter. A full `OPTIMIZER_ENGINE=v2 pnpm test:opt` takes ~10 min.
- Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement
  first, then a §0.7 entry. No PRs, never push.
