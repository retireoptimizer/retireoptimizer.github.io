We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in docs/optimizer-confidence/redesign-plan.md (§0 is the tracker; §1–14 are the plan).

Done so far

* P5.8 ✅ `2323e9f`: Earliest Retire clean re-improve. P5.9 ✅ `0265f43` + gates `c222c65`: start hooks; G6 11/12, G7 7/12 (amended rules).
* P5.10 🟨 (2026-11-28, no code changed; findings in `phase5-g4.md` § P5.10, data in `experiments/p510-lp-reference-replay.jsonl`, replay script `experiments/p510-lp-reference-replay.test.ts.txt`):
  * **Cause: the LP reference.** `solve` runs the LP passes from the best improved seed only. On K-owned, pass 1 from `improved:taxable` ($1,724,151) hits the 200-node limit and realizes $1,720,572 (model $1,724,507) → `noGain`, best pass 0, the LP improve never runs; shipped $1,724,099. From the same solve's `improved:pretax` ($1,723,875) the chain reaches $1,729,900 (p1 $1,729,353). Canonicalize (−$52, no `capBound`), budgets and the pick are ruled out.
  * F-owned is not this cause: no top-4 reference beats its shipped $7,017,670; its G6 starts agree; its $2,668 gap stays a recorded residual.
  * 41/70 Max End runs where the LP ran stop at pass 1 with `noGain`.
  * Replay of a second chain from the next-best improved seed (continue while a pass beats the solve's best): gains on 7/41: R-owned +$11,356, K-owned +$5,749, S-owned +$5,748, T +$2,414, H-owned +$1,697, J +$1,536, T-owned +$1,526 (6 of 7 larger than the verifier's gap); 33 no gain.
  * D3 (Max End median per-run v2 / v1 is 0.977× today; the middle of the distribution is sparse: 0.97 0.98 | 1.02 1.03): sequential chain 2 → 1.271× (3 breaches); concurrent on the pool → 1.161× (R-owned 73.1 s vs cap 64.0); concurrent, pass 1 + LP improve only → ≈ 0.98–1.0×, but K-owned likely stays below the G6 bar ($1,729,933 = best start $1,730,106 − $173).

This session

1. Start of session: read `redesign-plan.md` §0 (§0.1, the P5.10 row, the 2026-11-28 rows of §0.6 and §0.7), §7.1, §7.3, §8.1, §8.2, `phase5-g4.md` § P5.10, `CLAUDE.md`, and src/engine/optimizer2/core/solve.ts, propose/lp/passes.ts, goals/maxEnd.ts, `__scorecard__/improvePool.ts` + `improveWorker.ts`. Run `git status` and `git log --oneline -10`; confirm the tracker matches (the last commit is the P5.10 findings + this prompt). Fix the tracker first if not.
2. **Ask me for the P5.10 fix choice before writing code.** Options (recommendation first):
   * (A) Concurrent second-reference LP chain, **pass 1 + LP improve only**, on the improve pool (HiGHS loaded in pool workers); adopt only when it beats the default best by > canonicalize's budget, so no run ships less. Then measure K-owned against the G6 bar and the 7 replay winners. Cheapest; may leave K-owned G6 failing (then accept it as a residual).
   * (B) (A) with more passes (continue while each pass beats the best by ≥ $10), paid for by running the no-conversion baseline solve (`BASELINE_SOLVE`, independent of the main solve except its trigger) speculatively in parallel on the pool. Needs a timing measurement first: per run, what the concurrent baseline saves vs what the extra passes cost.
   * (C) No fix: close P5.10 with the diagnosis, record K-owned (G6) and the 7 replay runs as known residuals (§0.5), go to the exit.
   Any option that builds HiGHS into pool workers also changes P6.1a (browser pool must carry HiGHS); say so in §0.7.
3. After my go (A or B): implement (no plan-named logic; output = f(plan, goal, options); the Node pool and in-process `solve` must give identical results: extend `improvePool.test.ts`). Then `pnpm test:fast`, the optimizer2 opt files, then a Max End full re-run with the verifier (`--only` on the 89 ME runs, `--workers 2`, nice 19; back up `v2-full.json`, merge by `runId`, `--report-only`). Then a paired pool-4 Max End re-time (`engineTiming.study.test.ts`, alone, ME only) for D3.
   * Target: K-owned G6 passes (or accepted); no ME run worse than its P5.7 metric by > $1; G1 / G-C not worse; ME D3 median ≤ 1.0×, p95 ≤ v1, 0 per-case breaches.
   * Re-record the ratchet (own commit, before/after table); re-run the core with starts + nudges (~32 min) because the fix touches the solve.
4. Phase 5 exit: run `pnpm test:opt:engines` alone (~16 min), then move §0.1 to Phase 6. Write the next prompt, starting at P6.1 then P6.1a (browser improve pool, before P6.2).

Scorecard tooling (learned 2026-11-28)

* `pnpm scorecard --only <file>` rewrites scorecard/v2-full.json with just the subset. Back up the full file first, then merge the subset's records back by `runId` (a small node script). After the merge, regenerate the reports with `--report-only`.
* A background run notifies on completion; don't start polling loops. `pgrep -f "<pattern>"` inside a shell loop matches its own command line and never ends. Processes started with `&` inside a backgrounded command don't notify on their own: `wait` for them in that command.
* Switches for v2 checks: `SCORECARD_V2_VERIFY=1` (G4/G5), `SCORECARD_V2_STARTS=1` (G6), `SCORECARD_V2_STABILITY=1` (G7). Core with all three takes ~32 min at `--workers 2`.
* The per-run Max End times for D3 projections are in `phase4-timing-pool4.md` (v1 s, v2 s, LP s columns).

Rules (unchanged)

* `projection.ts`, golden CSVs, `bitExact` and `optimizer.ts` never change. `__scorecard__/verifier/` changes only through review and a §0.7 entry.
* No plan-named logic; output = f(plan, goal, options).
* `pnpm test:fast` after every code change (re-run `moves.test.ts` / crude timeouts alone if they flake under load). Before each commit: `pnpm exec tsc -b --force` (check the exit code), `pnpm lint`, `pnpm test:fast`; optimizer2 changes also run the optimizer2 opt files and the ratchet.
* One heavy run at a time when its timings matter. Scorecard: `--workers 2`, nice 19, `--only` subsets where possible.
* Update the tracker as each task starts and closes, and commit it with the task. Plan changes need my agreement, then a §0.7 entry. No PRs, never push.
