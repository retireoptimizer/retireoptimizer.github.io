# Optimizer v2 — Phase 4 session 7 prompt (P4.6 full scorecard, all goals)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 is complete; D12 = one
cut-over. **P4.1–P4.5 are ✅** (goals, `canonicalize.ts`, `certify.ts`, and the engine switch `src/engine/optimizeEngine.ts`;
`phase4-maxspend.md`, `phase4-earliestretire.md`, `phase4-canonicalize.md`, `phase4-certify.md`, `phase4-switch.md`).
Start P4.6.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §7.3 (exit Phase 4), §8.1–8.2 (gates, contracts, triage classes) and the 2026-11-21
   to 2026-11-24 §0.7 entries, plus `redesign-session-prompt.md` (standing rules) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`. Confirm the tracker matches: P4.5 and this prompt are in the commit
   after `15a5454`. Session log runs to 2026-11-24. Fix the tracker first if it doesn't match, and say what was wrong.
3. Read how the scorecard runs v2 for every goal (`__scorecard__/engines.ts`, `v2.ts`, `improvePool.ts`, the `pnpm
   scorecard` script) and how `diff-full.md` is produced.

**Scope (P4.6):** full scorecard, all goals (244 runs), v2 vs the recorded v1 baseline; `diff-full.md`; every loss
triaged in §0.5 (class A–D, action). Gates G1–G12 and G-C updated in §0.4. Estimate the run's wall time and tell me
before starting it; it is the one heavy run of the session.

**Carried over:**
- Max Spending below G2 on 2 of P4.5's 13 sample plans: X-fireopt-2026-05-29 −$5,473,
  M-single-tradHeavy-rretired-ss70-high-… −$544 (`phase4-switch.md`).
- Max End losses left at Phase 3: M-wideGap-…-r55-aca −$20.3K, X-fireopt-optimized −$2.0K, T −$1.0K, J −$605.
- Earliest Retire: where v1's own result fails `pre-59-pre-tax`, a later v2 age is a §0.5 entry (baseline violates
  the goal, §0.7 2026-11-23). B's model-side gap (+$35K) is a triage candidate.
- G12 is at risk: v2 ships conversions on 5 of 9 P4.3 sample runs where v1 adopted its baseline.
- In process, v2 fails D3 (paired median 2.11×, Max End 2.50×); D3 is judged with the pool (Node now, browser at P6).
  Score timing with the pool, not in process.
- v2's moves hold the pre-59 lock in the policy only; anything that scores candidates outside `solve` must check
  `lockHolds` per row.
- If a gate cannot be met or a loss is class A, stop and report with numbers; propose a plan change, record it in §0.7
  only after I agree.

**Rules that matter most (unchanged):**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` never change.
- No plan-named logic; output = f(plan, goal, options).
- Any `model.ts` change: re-check Max End LP text identity on the full set. Hash every plan's free and fixed model
  before and after in a scratch study, then delete it.
- `pnpm test:fast` after every change.
- Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint` and `pnpm test:fast`. When
  optimizer2 changes, also run the opt files `optimizer2.test.ts`, `optimizer2.goals.test.ts`, `improvePool.test.ts`
  and `fidelity.v1.test.ts`; `optimizeEngine.test.ts` when the switch or `optimizer2/result.ts` changes; the full `pnpm test:opt` when v1's path changes.
- Scratch studies that import `highs` (directly or through `__scorecard__/v2.ts`) break `importBoundary.test.ts` or
  the bundle rules: keep them out of `src/` or delete them before committing.
- One heavy run at a time when its timings matter.
