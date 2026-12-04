# Optimizer v2 — Phase 3 session 5 prompt (P3.5: bracket-fill sizing → replay → checkpoint)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 (Max End, §7.1): P3.4 ⛔
(checkpoint), P3.4a ✅ (D11, confirmed on the pipeline 2026-11-17), P3.5 🟨 (class widening: ACA ✅ `a99c271`, mode-owned
bracket-fill conversions built and committed, not yet replayed). My standing order (2026-11-17): P3.5 class widening, ACA
first then mode-owned conversions, re-running the checkpoint after each step.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7 and §12, `redesign-session-prompt.md` (standing rules: tracker updates as tasks
   start and close, commits per task, no PRs, never push) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -15`. Confirm the tracker matches: D11 on the pipeline (run 4 `decb62f`, G8
   `29fe96f`, pool-4 re-time `63806a6`, core `fcd0cdd`), ACA `a99c271` + hash `89021f0`, checkpoint run 5 `d2a1f40`,
   bracket-fill sizing `eb7cce9`, tracker + this prompt in the commit after it. Session-log rows to 2026-11-17 (7). Fix the tracker first if
   not, and say what was wrong.
3. Read `phase3-aca.md` and `phase3-checkpoint.md` (run 5: 83/89), then do step A without asking.

**Where things stand (2026-11-17, end of session)**

- Checkpoint run 5 (ACA): **83/89 (93.3%), 2 short of 85**. Remaining: M-wideGap-tradHeavy-r55-ss62-mid-IL-aca-L25pct-
  modeOwned −$20.3K, X-fireopt-optimized −$2.0K, G −$1.4K, T −$1.0K, M-wideGap-balanced-r65-ssnone-mid-CA-pension-
  L25pct-modeOwned −$1.0K, J −$605. D3 passes in Node (pool 4: v2 median 9.1 s vs v1 9.5).
- Bracket-fill sizing (`propose/lp/convSizing.ts`, `model.ts` `addConvSizing`, `passes.ts` `modelAt`). The engine sizes a
  mode-owned bracket-fill conversion from the year's window split (P:716-741, 819-827). The engine itself measures H and
  ∂H/∂pctTraditional, ∂H/∂pctRoth per window year, at the split `realize` writes for the reference draws. Clamped years
  are walked open by bisection. Slopes come from any two of the three share directions (corners). Balance terms are
  analytic. Model: free `cvh_t` = linearized H; cv = max(0, H) with `cvz0` (or min(cap, H) with `cvz1` where the
  reference sat on the cap); `cvz` is in the trust region. **Deviation from the approved formulation, to confirm with me:**
  H comes from engine finite differences, not a copy of P:700-790 in `constants.ts`. It is exact by construction at the
  measured split. A copy would need HSA/TIPS/QCD/lump-sum state the rows don't expose.
- Pass diagnostic on the 21 bracket-fill plans (seeds fixed, LP passes only), committed build:
  G +$3,444 (needs +$1,375 → flips), M-wideGap-balanced-r65 +$2,291 (needs +$998 → flips), couple-tight-r65 +$122,
  couple-balanced-hsa +$164. M-wideGap-tradHeavy-r55-aca now proposes (it was infeasible in the first build), but
  model − engine $73.6K, conversion residual $40.1K, no gain. C lost its earlier +$837 (model − engine −$6.9K). F's
  model is exact (gap $0), but its seed only does well through a window that spills: taxable reads 100% while the
  engine draws pre-tax, a policy `realize` cannot write, so the LP lands $157K below it (the seed still wins). Several
  plans keep a $20–90K conversion residual after one pass and stop on noGain: M-couple-rothHeavy-r60-qcd,
  coupleDeath-taxableHeavy-hsa, coupleDeath-tight-tips, couple-taxableHeavy-r60.
- Noise finding (`phase3-aca.md`): node-limited solves move ±$5K when the LP text changes cosmetically (column order). A
  failing margin of a few hundred dollars (J) is inside that noise.

**Step A — replay and checkpoint the bracket-fill build (no decision needed)**

1. LP-stage replay (~15 min, alone): `LPLIMIT_OUT=<dir> LPLIMIT_MODE=run LPLIMIT_TAG=bf LPLIMIT_CFG='{}' HEAVY=1 pnpm exec
   vitest run --project opt src/engine/__study__/lpLimit`, with `<dir>` holding a copy of
   `docs/optimizer-confidence/lplimit/refs.json` (the D11 session's fixed seeds). Compare per plan against `run-aca2.json`
   (the committed ACA build; `run-n200.json` is D11 before ACA): pass count at v1 + verifier − $100, LP s
   median/p95/max, and every run that moved. Plans without bracket-fill must be identical (their LP text is unchanged:
   check that first, as in `phase3-aca.md`). Expect 85/89 if G and M-wideGap-balanced-r65 flip and nothing else moves.
2. If the replay passes ≥ 85/89: full Max End scorecard + checkpoint (~20 min): `pnpm scorecard --set full --engines v2
   --workers 2 --only <every runId of v2-full.json>`, then `HEAVY=1 pnpm vitest run
   src/engine/__study__/phase3Checkpoint.study.test.ts`. Commit `v2-full.json`, `summary-v2-full.md`,
   `phase3-checkpoint.md`. Then pool-4 re-time for D3 (~40 min, after, not alongside; see `phase3-timing-pool4.md` for
   the commands), because the sizing adds projections per pass and more binaries. If the checkpoint and D3 pass: **stop
   and ask me D12** (P3.6, before P4.1), bringing what the D12 row lists.
3. If the replay is below 85/89: report the numbers and stop for my call. Candidates to bring: (a) the r55-aca plan's
   residual: which years and terms the linearization misses (balance terms are analytic and partial; the SS slope is
   missing from aT/aTr; tfb is held at the reference); (b) passes stop on the first noGain pass while the conversion
   residual is still large: allow one more pass when the residual shrank; (c) T (mode off, QCD frozen, residual $7K);
   (d) X-fireopt-optimized (owned, −$2.0K).

**Rules that matter most (unchanged)**: `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`, `__scorecard__/verifier/`
never change; no plan-named logic; output = f(plan, goal, options); the verifier's $250/$500 shifts stay verifier-only
(§4.4). `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check the exit code),
`pnpm lint`, `pnpm test:fast`; `optimizer2.test.ts`, `improvePool.test.ts` and `fidelity.v1.test.ts` (opt) when
optimizer2 changes. Scratch studies that import `highs` break `importBoundary.test.ts`: keep them out of `src/` or
delete them before committing. One heavy run at a time when its timings matter (a `tsc` build overlapping a timing run
moved one plan +18% this session). A scorecard `--only` run rewrites `v2-full.json` with just those runs: copy the
full file aside first and restore it.
