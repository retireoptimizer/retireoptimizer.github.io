# Optimizer v2 — Phase 5 session 2 prompt (P5.2: opt tier on v2)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). **P5.1 is ✅**: the inventory
`docs/optimizer-confidence/phase5-inventory.md` classifies all 87 opt-tier cases and proposes the P5.2 routing.
P5.2 makes `test:opt` green with `OPTIMIZER_ENGINE=v2`, with deliberate re-records in their own commits.

**Start of session**

1. Read `redesign-plan.md` §0 (§0.1, the P5.x rows, the 2026-11-27 rows of §0.6), §8.3 and §11, then
   `phase5-inventory.md` in full, plus `redesign-session-prompt.md` (standing rules) and `CLAUDE.md` (test tiers,
   `optimizeCached`).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: the last commits are the P4.6 close
   `895dc85`, then P5.1 + this prompt. The working tree should be clean. Fix the tracker first if it doesn't match, and
   say what was wrong.

**State at the end of the last session (2026-11-27)**

- The inventory found 60 property, 5 v1-internal, 10 value-pin and 12 no-optimizer cases. Read against
  `optimizer2/` without running anything, the 60 property cases came out 43 pass, 15 check, and 2 `mcAware` fallback
  to v1.
- The opt-tier tests still call `optimizeStrategy` / `optimizeCached` directly. `OPTIMIZER_ENGINE` doesn't exist yet.
- G4–G7 and G10 are still unmeasured for v2. This must be raised with me before Phase 5 can end.

**Scope**

1. **Borderline decisions first.** Put the 6 borderline cases (inventory "Borderline cases for your review") and the
   routing proposal to me. Wait for my calls before building. Record the calls in §0.7 if any of them changes the plan.
2. **Routing** (as approved): `__testutil__/testEngine.ts`; `optimizeCached` → `optimizeWith` with the engine in the
   key; `optimizeFresh` for the raw determinism calls; `runIf` v1 where approved. Prove v1 is unchanged: run
   `pnpm test:opt` on v1, and `optimizerSnapshot` must be bit-identical.
3. **Time first, then run v2.** Time one samplePlan ME / MS / ER on v2 in process. Then run the opt tier one file at
   a time with `OPTIMIZER_ENGINE=v2`. Use `pnpm vitest run <file>` for each file, not the whole tier at once, because
   the machine struggles under load. Record each failure as: case id, what moved, and the cause. A property failure
   is a v2 bug until shown otherwise: bring it to me, and don't re-record it.
4. **Re-records** (value pins only): per-engine `optimizerSnapshot.v2.snap.json` / `optimizerAudit.v2.baseline.json`,
   each in its own commit with a before/after table in the message.
5. Tracker: P5.2 🟨 at start, then ✅ with the commits, a per-file pass table and a session-log row. Then write the
   next prompt (P5.3 scorecard-core ratchet).

**Rules that matter most (unchanged)**

- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- Any `model.ts` change (e.g. if a 24 % conversion cap goes into v2): re-check Max End LP text identity on the full
  set. Hash every plan's free and fixed model before and after in a scratch study, then delete it.
- `pnpm test:fast` after every code change. Fast-tier timeouts in `moves.test.ts` / crude tests under load are known
  flakes: re-run alone.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`. When optimizer2
  changes, also the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`,
  `fidelity.v1.test.ts`; `optimizeEngine.test.ts` when the switch or `optimizer2/result.ts` changes.
- New opt-tier tests call `optimizeCached` and go in an `OPT_FILES` file.
- One heavy run at a time when its timings matter. Run scorecards with `--workers` ≤ 4 (nice 19).
- Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement
  first, then a §0.7 entry. No PRs, never push.
