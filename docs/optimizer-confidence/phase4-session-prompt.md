# Optimizer v2 — Phase 4 session 1 prompt (P4.1 Max Spending)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). **Phase 3 is complete**
(2026-11-21): Max End checkpoint 85/89 (run 6), D3 amended to the paired ratio and passing in Node, **D12 = one
cut-over for all goals**. Phase 4 starts with P4.1 (Max Spending on the core, §7.3).

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §6, §7 (esp. §7.3) and §12, `redesign-session-prompt.md` (standing rules: tracker
   updates as tasks start and close, commits per task, no PRs, never push) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -10`. Confirm the tracker matches: D3 option 1 profile `4b9275c`
   (`phase3-d3-cheaper.md`), D3 amendment `7881a49`, D12 + P3.4–P3.6 closed + this prompt in the commit after it.
   Session-log rows to 2026-11-21 (1 row). Fix the tracker first if not, and say what was wrong.
3. Read `lp-prototype-spec.md` §5.5 (scalar spend s), v1's Max Spending path in `optimizer.ts` (guard probes, legacy
   floor, zero-expense proxy stream, unreachable-legacy headline; read only, it stays frozen) and
   `src/engine/optimizer2/core/solve.ts`.

**Where things stand (2026-11-21)**

- Max End v2: seeds (parallel pool) → LP passes (trust region, D11 200 nodes, ACA exact, mode-owned bracket-fill sizing)
  → improve. Full set 85/89 ≥ v1 + verifier − $100; remaining M-wideGap-…-r55-aca −$20.3K, X-fireopt-optimized −$2.0K,
  T −$1.0K, J −$605 (→ P4.6 triage).
- Runtime (pool 4, Node): per-run v2 / v1 median 0.78×, p95 33.6 vs 49.7 s, 0 per-case breaches. Browser pool not built
  (P6).
- Known open items carried into Phase 4: round-trip conversions on owned runs (P4.3 canonicalize); G-type plans' `cvz`
  can be trimmed to halve their later LP solves at the same objective (optional speed-up, `phase3-d3-cheaper.md`).

**This session: P4.1.** Propose the Max Spending design before building (LP with scalar s per spec §5.5 vs a bracket of
full solves; which probes are full `solve`s; v1's two guard probes; legacy floor), with the evidence that will close
P4.1 (goal tests green in `optimizer2.goals.test.ts`, opt tier, `optimizeCached`). Ask me only if a §0.3 decision blocks
it.

**Rules that matter most (unchanged)**: `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`,
`__scorecard__/verifier/` never change; no plan-named logic; output = f(plan, goal, options); the verifier's $250/$500
shifts stay verifier-only (§4.4). `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force`
(check the exit code), `pnpm lint`, `pnpm test:fast`; `optimizer2.test.ts`, `improvePool.test.ts` and
`fidelity.v1.test.ts` (opt) when optimizer2 changes. Scratch studies that import `highs` break `importBoundary.test.ts`:
keep them out of `src/` or delete them before committing. Scratch study files under `src/engine/__study__/` only run with
`HEAVY=1`. One heavy run at a time when its timings matter.
