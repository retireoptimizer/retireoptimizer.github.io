# Optimizer v2 — Phase 3 session 6 prompt (P3.5 runtime: D3 after ACA + bracket-fill → D12)

Paste this to start the next session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 3 (Max End, §7.1): P3.4
checkpoint now passes (run 6: 85/89), P3.5 🟨 (ACA `a99c271`, bracket-fill sizing `eb7cce9`, engine-measured headroom
approved 2026-11-17), **D3 median fails** after both. My answer to the D3 question is: **<fill in: option 1 / 2 / 3 / 4
below, or other>**.

**Start of session**

1. Read `redesign-plan.md` §0, §1, §2, §7 and §12, `redesign-session-prompt.md` (standing rules: tracker updates as tasks
   start and close, commits per task, no PRs, never push) and `CLAUDE.md` (test tiers).
2. Run `git status` and `git log --oneline -15`. Confirm the tracker matches: bracket-fill replay `2b5803f`
   (`phase3-bracketfill.md`, `lplimit/run-bf.json`), checkpoint run 6 `b822e42`, pool-4 re-time + tracker + this prompt in
   the commit after it. Session-log rows to 2026-11-17 (8). Fix the tracker first if not, and say what was wrong.
3. Read `phase3-bracketfill.md`, `phase3-timing-pool4.md` (ACA + bracket-fill re-time) and `phase3-aca.md`.

**Where things stand (2026-11-17, end of session)**

- LP replay 85/89 and **checkpoint run 6: 85/89 (95.5%) PASS**, identical to the replay. Remaining: M-wideGap-tradHeavy-
  r55-ss62-mid-IL-aca-L25pct-modeOwned −$20.3K, X-fireopt-optimized −$2.0K, T −$1.0K, J −$605.
- **Pool-4 re-time (paired, alone):** outputs match 89/89 both engines. v1 median 9.3 s / p95 49.7 / max 79.5; v2 11.8 /
  33.6 / 48.1 (seeds 2.1, LP 8.9; on D11 before ACA: LP 6.6, v2 9.1 vs v1 9.5). D3: median FAIL, p95 pass, 0 per-case
  breaches. v2 is faster on 52/89 (per-run median ratio 0.78×): the failure is the 25 bracket-fill plans and 7 ACA-only
  plans moving across the middle of the distribution.
- Attribution per plan vs the D11 report: bracket-fill plans +2.2 s median (+96.5 s total), ACA-only +2.0 s (+33.7 s),
  the other 57 −0.1 s. Counterfactual v2 medians: bracket-fill reverted 9.6 s (still > 9.3, so ACA alone breaks it), ACA-
  only reverted 11.2 s.
- **The cost is HiGHS time, not the sizing projections.** Same pass count, solves 1.5–10× slower: more rows, and some
  1-node optimal solves now stop at the 200-node limit (M-single-tradHeavy-r55-…-lumpSum: 0.4 → 4.7 s, 1.6 → 5.5 s; the
  plan gains nothing). G (the flip) runs 3 passes / 7 solves, 8.0 → 32.4 s. r55-aca 12.3 → 30.5 s, no gain.
- D12 numbers (run 6, for when D3 passes): v2 better than v1 by > $1K on 50/70 feasible runs, worse on 1 (r55-aca −$16.8K
  vs v1 alone); median +$3.2K, owned (non-modeOwned) median +$10.1K, mode-owned +$1.6K.

**The D3 question (asked 2026-11-17)** — options as put to me:

1. **Make the new pieces cheaper in HiGHS (recommended).** No plan change. (a) Sizing only where it can matter: drop
   `cvz` binaries and the `cvh` rows in years whose reference conversion is far from both clamps (cv = H is linear there),
   and in years outside the trust region's reach; (b) the same for ACA: `acz` only for breakpoints within the region;
   (c) profile one slow solve (lumpSum-r55 pass 1, G pass 2) for root LP vs branching. Gate: replay ≥ 85/89 with G and
   wideGap-balanced-r65 still flipping, LP median back to ≤ 7 s, then checkpoint + pool-4 re-time.
2. **Turn sizing on only where it pays:** the first pass as before (frozen conversions); sizing from pass 2 on, only when
   the conversion residual > a threshold. Cheap for plans that converge on pass 1. Needs a check that G and r65 still flip.
3. **Lower the node limit when the model has sizing/ACA binaries** (e.g. 100). Earlier n100 lost Z65; risky on G.
4. **Amend D3** (plan change, §0.7): e.g. Node median ≤ 1.25× v1, or measure the median only in the browser (P6) where
   v1 is also single-threaded. v2 is faster on 52/89 and better on 50/70.

**Step A (after my answer):** do the option. For option 1 or 2: LP replay first (`LPLIMIT_OUT=<dir> LPLIMIT_MODE=run
LPLIMIT_TAG=<tag> LPLIMIT_CFG='{}' HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/lpLimit`, `<dir>`
holding a copy of `lplimit/refs.json`; compare vs `lplimit/run-bf.json` and `run-aca2.json`; a comparator that checks
score, policy hash and every solve's status/nodes/ints is easy to rebuild). Then the full scorecard + checkpoint (copy
`v2-full.json` aside first: `--only` rewrites it) and the pool-4 re-time (`TIMING_OUT=<dir> TIMING_SHARDS=1
TIMING_SHARD=0 TIMING_POOL=4 HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming`, then the same
without `TIMING_SHARD` to merge; ~40 min, alone). If the checkpoint and D3 pass: **stop and ask me D12** with the D12
row's list.

**Rules that matter most (unchanged)**: `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts`, `__scorecard__/verifier/`
never change; no plan-named logic; output = f(plan, goal, options); the verifier's $250/$500 shifts stay verifier-only
(§4.4). `pnpm test:fast` after every change; before each commit `pnpm exec tsc -b --force` (check the exit code),
`pnpm lint`, `pnpm test:fast`; `optimizer2.test.ts`, `improvePool.test.ts` and `fidelity.v1.test.ts` (opt) when
optimizer2 changes. Scratch studies that import `highs` break `importBoundary.test.ts`: keep them out of `src/` or
delete them before committing. Scratch study files under `src/engine/__study__/` only run with `HEAVY=1`. One heavy run
at a time when its timings matter.
