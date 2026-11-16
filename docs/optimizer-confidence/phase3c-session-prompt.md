# Optimizer v2 — Phase 3 session 3 prompt (P3.4 decision →)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 (Max End, §7.1): P3.1 ✅,
P3.2 ✅ (`2a750f2`), P3.3 ✅ (`ed61b38`), P3.4 ⛔ — the checkpoint failed twice and needs my decision first.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7 and §12, `redesign-session-prompt.md` (standing rules: tracker updates as tasks
   start and close, commits per task, no PRs, never push) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -8`; confirm the tracker matches: P3.4 run 1 `bc4327a`, run 2 `c950a32`, in the commit
   after it; session-log rows 2026-11-16 and 2026-11-16 (2). Fix the tracker first if not, and say what was wrong.
3. Read `phase3-checkpoint.md` (summary, by coverage, runs below the bar). Then ask me for the P3.4 decision below
   unless I have already given it in this prompt.

**Where P3.4 stands (run 2, `v2-full.json`)**

- Max End ≥ v1 + verifier − $100: **82/89 (92.1%)**, bar 85/89 → FAIL by 3 runs. vs v1 alone 88/89. Never below crude+.
- Failures: M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-modeOwned −$20.3K (ACA), X-fireopt-optimized −$2.0K, G −$1.4K,
  T −$1.0K (QCD), M-wideGap-balanced-r65-ssnone-mid-CA-pension-L25pct-modeOwned −$1.0K, J −$560,
  M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned −$458. Six of seven ship an improved seed; the LP gave no gain there.
- **D3 breached:** median 20.4 s vs v1 19.5 s; per-case H-owned 70.8 s > 60 s cap. p95 70.8 s is within v1's 159.6 s.
  Stage costs: seeds median 10.6 s / p95 45.2 s (every crude+ seed improved at 60K), LP 7.7 / 28.4, LP improve ≈ 0.
- Run 1 (best 3 seeds improved): 76/89, median 10.0 s, below crude+ on 8 (R-owned −$34.3K).

**Options to put to me**

1. Recover the runtime without losing quality, then re-run: stop improving seeds whose improved score lands in an
   already-seen basin, or a smaller per-seed budget (most converge well under 60K) — target median ≤ 19.5 s, no case > cap.
2. Accept 92.1% and start P3.5 class widening (§7.2): ACA first (9/11, the −$20.3K run), mode-owned conversions
   (37/42; frozen bracket-fill sizing, P3.1 residual 1) next.
3. Stop per D9 (keep v1; contract fixes as v1 patches).

**Open items to carry (not P3.4 blockers)**

- Determinism: HiGHS's 5 s wall-clock limit makes time-limited solves timing-dependent (K-owned failed G8 in the core
  run). Needs a deterministic limit (e.g. node limit) before Phase 4.
- Round-trip conversions (conversion and Roth draw in the same year) on 19 owned runs: canonicalize (P4.3).
- Core-set `v2-core.json` was recorded with the P3.2 budgets (2 × 8K / 12K); re-run it after the next solve change.

**What exists (`src/engine/optimizer2/`)**

- `core/years.ts`: decision years (first year either person is retired → household end), `expandPerYear`, fill window.
- `rates.ts`, `moves/` (`anchor`, `shift`, `polish` lifted from the audit; `jump` = per-year quarter-grid split; `improve.ts`
  loop with budget, strict accept > $1, lock, `onEvaluation`). Reproduces the audit exactly where the ranges agree.
- `propose/seeds.ts`: pure splits, eighths grid (`split:a/b/c`), v1's screens (`screen:*`), lock, dedupe.
- `core/solve.ts`: raw seeds → improve every crude+ seed (`seedBudget` 60K) + grid top 3 (`gridBudget` 12K) → LP passes
  from the best improved seed → improve LP best (`lpBudget` 20K) → best. LP skipped under a lock or when every seed runs out.
- Scorecard: engine `v2` (`__scorecard__/v2.ts`, `ScorecardEngine.setup` loads HiGHS). Max End run lists:
  `pnpm scorecard --set full --engines v2 --workers 2 --only <json of "<id> · max-end-balance">` (~35 min), then
  `HEAVY=1 pnpm vitest run src/engine/__study__/phase3Checkpoint.study.test.ts` writes `phase3-checkpoint.md`.

**Rules that matter most** (unchanged): `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`, `__scorecard__/verifier/`
never change; no plan-named logic; output = f(plan, goal, options); the verifier's $250/$500 shifts stay verifier-only
(§4.4). `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check the exit code),
`pnpm lint`, `pnpm test:fast`; `optimizer2.test.ts` (opt) when optimizer2 changes. Scorecard runs `--workers 2`.
