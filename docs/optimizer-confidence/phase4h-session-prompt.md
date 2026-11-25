# Optimizer v2 — Phase 4 session 8 prompt (P4.6 finish: G2 r50-hsa, G9 timing)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). **P4.6 is 🟨**: the full
scorecard (all goals, 244 runs) ran; G1, G3, G12 and G-C are done or triaged. Two items are left: G2's last class A
loss, then G9.

**Start of session**

1. Read `redesign-plan.md` §0 (especially §0.4, §0.5 and the 2026-11-24 rows of §0.6 and §0.7), §7.3, §8.1–8.2, plus
   `redesign-session-prompt.md` (standing rules) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: the last commits are P4.6 step 2
   `bbc988b`, the tracker fix `2807250`, G12 `f18c14c`, then the G2 triage + this prompt. The working tree should be
   clean (`v2-full.json` = the step 2 run). Fix the tracker first if it doesn't match, and say what was wrong.

**State at the end of the last session (2026-11-24)**

- G1 86/89 + 3 triaged; G3 56/66 + 10 triaged; **G12 ✅** after the amendment (same conversion status only);
  **G-C 0/244**.
- G2 86/89 + 2 triaged (the G3 round-trip rule now applies to G2, §0.7: r60-aca −$684, rretired −$544).
- **Open G2 loss:** M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending, v1 $65,458 vs v2
  $64,904 (−$554, tolerance $500, $54 beyond). v1's result is clean. v2's certificate `floorMargin` is +$13,371: a raw
  seed ends $13.4K higher than the shipped policy at the shipped spend. v2 stops mode-owned bracket-fill conversions
  at 59 by drawing taxable at 59–62; v1 keeps converting to 61.
- **Failed experiment (not committed):** adding every seed-stage `pool` policy to `known` in `goals/maxSpend.ts`
  (probe warm starts). It fixed r50-hsa (+$323) and rretired (+$486) but made 13 runs worse (worst −$1,339) and
  added 3 G2 failures (F −$835, R-owned −$671, X-fireopt-optimized −$598). Patch and per-run before/after:
  `docs/optimizer-confidence/experiments/p46-ms-pool-start.{patch,json}`. Lesson: Max Spending answers move by ~$500
  with the probe start alone, about the size of the G2 tolerance. Choosing the best start at each level is not the
  same as getting the best result after `improve`.

**Scope**

1. **G2 r50-hsa.** Propose a general fix to me before building it. Candidates to measure first, all cheap:
   - Keep the current start, and also run the final 20K improve (step 5) from the best pool policy at the boundary
     level. Ship the better of the two (never worse than today by construction, if the guard probes still run on
     the winner).
   - Re-run the boundary push from the floor seed when `floorMargin > 0` at the shipped level.
   Re-score Max Spending only (`--only` with the 89 MS run ids, `--engines v2 --workers 4`, ~11 min). Accept only
   if no run gets worse by more than $100 and G2 has no new failures. If nothing general works, bring the numbers and
   propose accepting it as class A (as r55-aca was for Max End).
   Before a re-score, back up `scorecard/v2-full.json`. A `--only` run merges into it, and `--report-only` consumes
   the raw shards.
2. **G9 (D3).** Paired pool-4 re-time of v1 and v2 on all goals (244 runs, `engineTiming.study.test.ts`; estimate
   1.5–2 h). Run it alone on the machine, after any G2 code change. Report the median of per-run v2/v1, p95 and
   per-case breaches, by goal. In process v2 was 2.11× (P4.5), so the pool is required.
3. Close P4.6 if G2 and G9 are settled: §0.4, §0.5 complete, P4.6 ✅ with evidence, session log. The next task is
   P4.7 only if G9 fails (suffix re-projection); otherwise Phase 5 (P5.1 inventory).

**Rules that matter most (unchanged)**

- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- Any `model.ts` change: re-check Max End LP text identity on the full set (hash every plan's free and fixed model
  before and after in a scratch study, then delete it).
- `pnpm test:fast` after every change. Fast-tier timeouts in `moves.test.ts` / crude tests under scorecard load
  are known flakes: re-run alone.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`. When optimizer2
  changes, also the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`,
  `fidelity.v1.test.ts`; `optimizeEngine.test.ts` when the switch or `optimizer2/result.ts` changes.
- Scratch studies that import `highs` stay out of `src/` or are deleted before committing.
- One heavy run at a time when its timings matter. Run scorecards with `--workers` ≤ 4 (nice 19).
- Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement
  first, then a §0.7 entry. No PRs, never push.
