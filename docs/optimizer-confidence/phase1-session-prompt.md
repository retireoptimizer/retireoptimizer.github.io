# Optimizer v2 — Phase 1 session prompt

Paste this to start the Phase 1 session.

---

We are implementing the optimizer v2 redesign on the local branch `optimizer-v2`. The plan and its tracker are in
`docs/optimizer-confidence/redesign-plan.md` (§0 is the tracker; §1–14 are the plan). Phase 0 (scorecard harness and frozen
v1 baseline) is complete. This session is **Phase 1 — the decisive experiment (§5): P1.1 and P1.2**. No production code.

**Start of session**
1. Read `redesign-plan.md` in full (especially §1, §4, §5, §8), then §0.1 and §0.2. Read `CLAUDE.md` for the test-tier rules
   and `redesign-session-prompt.md` for the standing working rules (tracker updates, commits, no PRs, never push). They all
   apply here.
2. Run `git status` and `git log --oneline -8` and confirm the tracker matches reality (P0.1–P0.11 ✅, evidence commits
   exist, `scorecard/v1-core.json` and `v1-full.json` committed). If it doesn't, fix the tracker first and say what was wrong.
3. Set P1.1 to 🟨 and tell me your design for the crude engine (below) in a few lines before writing it.

**What Phase 0 left you**
- `pnpm scorecard [--set core|full|user] [--engines v1,<id>]` drives 8 shard files, then merges and writes
  `docs/optimizer-confidence/scorecard/{<engine>-<set>.json, summary-*.md, diff-<set>.md, report-<set>.html}`.
- Engines are registered in `src/engine/__scorecard__/engines.ts` (`ENGINES`). A record is cached by
  `recordKey` = engine `codeHash()` + `SCORECARD_VERSION` + goal + plan JSON (`metrics.ts`). v1 full is cached (244 runs, 0
  errors), so re-scoring v1 costs ~3 s. **Do not bump `SCORECARD_VERSION`, change `recordKey`, or change v1's `codeHash`
  inputs.** Any of those invalidates the v1 cache and costs ~7 h of recompute. Add new `RunRecord` fields as optional instead.
- `src/engine/__scorecard__/resultFromPolicy.ts` packages a per-year policy as an `OptimizeResult`. It was written for this
  phase's crude engine.
- The verifier (`__scorecard__/verifier/`, frozen copy: do not edit) records for every v1 run `verify.auditScore` and
  `verify.perturbScore`. **v1 + verifier** = max(`metric`, `auditScore`, `perturbScore`), already in `v1-full.json`.
- v1 baseline (full): G4 ❌ 187/244 (gaps broad, every tag ≥ 40% fail, max $246.0K on Earliest Retire), G5 ❌ 18/156,
  G7 ❌ 187/244, G-C ❌ 75/244 (68 round-trip conversions on outer goals, 9 pre-59 pre-tax draws).

**P1.1 — crude seeds + moves vs v1 + verifier, full set, all goals**
1. Add a test-only engine `crude` under `src/engine/__scorecard__/crude/`, registered in `ENGINES`:
   - Inner solve: the fixed seed set of §2 `core/seeds.ts` (3 constant pre-tax splits, no conversions), each improved
     with the audit's moves from `src/engine/audit/optimalityAudit.ts` (`auditPolicy`, the original, **not** the frozen
     verifier copy, per §1.5), at the audit's default configuration. Best of seeds wins, strict `> $1` accept,
     deterministic order.
   - Constraints: mode-owned conversions are never written (`conversion.optimize === false`); Earliest Retire uses
     `lockPreTaxBeforeAge: 59`. Check that `auditPolicy` respects both, and enforce them in the engine if it doesn't.
   - Outer goals: `optimizer.ts` is frozen and has no inner-solver hook, so the crude engine runs its own outer loops in
     test code. These mirror v1's: Max Spending searches the spend multiplier to v1's tolerance (reuse exported helpers or
     constants from `optimizer.ts` where possible, never edit the file), with a crude inner solve per probe. Earliest Retire
     searches integer ages with the pre-59 lock. Package the result with `resultFromPolicy`.
   - `codeHash` covers the crude engine's files, `optimalityAudit.ts` and `bitExact.snap.json`, so editing the engine
     invalidates its cache and nothing else.
   - Fast-tier unit tests for the engine on a tiny plan (budget-limited). Anything calling `optimizeStrategy` goes in the opt
     tier.
2. Validate on core first: `pnpm scorecard --set core --engines v1,crude`. Check the crude records are sane (0 errors, G-C
   contracts, runtime per run). Then run full in the background (`--set full --engines v1,crude`; resumable, cached per run).
   If the projected full runtime is above ~8 h, propose a cheaper option (e.g. skip the stability nudges for `crude`) and
   wait for my answer. Phase 1 decides on quality only.
3. Write `src/engine/__study__/phase1/phase1Report.study.test.ts` (heavy tier). It reads `v1-full.json` and
   `crude-full.json` and writes `docs/optimizer-confidence/phase1-results.md` with:
   - per goal: wins / ties / losses of crude vs **v1 + verifier**, with Max End and Earliest Retire metrics compared within
     $100, Max Spending compared on spend, and Earliest Retire compared on age first, then metric at equal age;
   - the share of runs where crude ≥ v1 + verifier − $100 (§5 threshold: ≥ 95%);
   - losses sorted by size, and loss rate per tag (single, couple, coupleDeath, wideGap, asset mix, retirement age, SS age,
     returns flat/mid/high, state, features aca/pension/hsa/tips/qcd/lumpSum, legacy, owned/modeOwned, golden/matrix/export),
     to show whether losses cluster;
   - crude's own verifier gap and contract failures next to v1's (context only).
4. Commit with `test(phase1): P1.1 …` and set P1.1 ✅ with the results file as evidence.

**P1.2 — decision (needs me)**
Apply the §5 table: proceed / widen scope (name the missing move family and the tag it fixes) / re-plan around the LP
proposer. **Stop and present the numbers and your recommendation. Don't record D6 until I agree.** Then record D6 in §0.3,
mark P1.2 ✅, and, if scope widens, add a §0.7 change-log entry and update §6.

While you have my attention, ask me for D1–D5 (§3). They block Phase 2, and the recommended defaults are in §0.3.

**Rules that matter most this phase**
- `projection.ts`, golden CSVs, `bitExact`, `optimizer.ts` and `__scorecard__/verifier/` must not change. `pnpm test:fast`
  after every change; `pnpm exec tsc -b --force` before each commit.
- No plan-named logic in the crude engine (§1.6). It is a yardstick for the move set, not a fix.
- Update the §0 tracker as tasks start and close, and commit it with the task. End of session: §0.1, session-log row,
  short summary (tasks closed, the §5 numbers, D6 recommendation, open decisions, next task = P2.1).
