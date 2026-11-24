# P4.5 — engine switch

Run 2026-11-24 on the code committed with this file. Node, date pinned, one process, nothing else heavy running.

## Shape (your calls 2026-11-24)

Option (a): a wrapper module owns the switch, and `optimizer.ts` is byte-identical.

| Piece | What |
|---|---|
| `src/engine/optimizeEngine.ts` | `Engine = 'v1' \| 'v2'`, `DEFAULT_ENGINE = 'v1'` (rollback = this line, §10); `EngineOptions = OptimizeOptions & { engine? }`; `EngineResult = OptimizeResult & { engine; certificate? }`; `prepareEngine` (async: loads HiGHS once for v2, D7) + `optimizeWith` (sync; v2 before `prepareEngine` throws). `engine` is internal: not in the plan, `optimizerKey` or `OptimizerResultSchema` (the saved result picks named fields) |
| `mcAware` | v2 has no MC refine (§7.3, G10), so an `mcAware` v2 call runs on v1 and reports `engine: 'v1'` (`resolveEngine`) |
| `optimizer2/result.ts` | v2 goal results → `OptimizeResult` + `certificate` (moved from `__scorecard__/v2.ts`), and `resultFromPolicy` (moved; `__scorecard__/resultFromPolicy.ts` re-exports it so `verifier/` keeps its import path) |
| `worker.ts` | `optimize` is `async`: `await prepareEngine(options)` then `optimizeWith`; `OptimizeWorkerOptions.engine`. Comlink already hands the caller a Promise, so `strategyActions` is unchanged. Nothing passes `engine` yet: `?optimizer=` is P6.1 |
| v2 runtime | In process: the seed improves run on the engine worker's thread. The browser improve pool is P6 |
| One-runner rule | `strategyStatic.test.ts`: only the switch calls `optimizeStrategy`, only the worker calls `optimizeWith` |

Evidence that v1 is unchanged: no diff in `optimizer.ts`; `optimizeEngine.test.ts` (opt): `optimizeWith` with the default
engine deep-equals `optimizeStrategy` on Z58 for all three goals; the v2 contract on the app path
(`optimizerView` → `optimizeWith` → `applyResult`: result `'fresh'`, `runProjection(enginePlan)` reproduces the metric,
`certificate`, `engine`, outer-goal fields and headlines). Bundle: main chunk 1,229.6 → 1,299.4 KB (v2's engine code in
the inlined worker), `check:bundle` ok (no HiGHS code).

Cost at P5.2: `OPTIMIZER_ENGINE=v2` reaches only tests that go through the switch (`optimizeCached`, scorecard
`engines.ts`); the 8 v1 test files that call `optimizeStrategy` directly are re-pointed or classed v1-internal in the P5.1
inventory.

## Paired sample: in-process v2 vs v1 (`APP_OPTIONS`)

Every 7th full-set scenario (13 plans) × its goals = 34 runs, both engines back to back through `optimizeWith`, order
alternating per run. 27 min.

| Goal | n | v2 / v1 per-run median | v1 / v2 median s | p95 v1 / v2 s | Cap breaches | Total v1 / v2 s |
|---|---|---|---|---|---|---|
| Max End | 13 | **2.50×** | 8.3 / 34.5 | 87.5 / 130.1 | 3 | 251 / 546 |
| Max Spending | 13 | 1.04× | 16.5 / 15.5 | 69.9 / 46.8 | 0 | 299 / 237 |
| Earliest Retire | 8 | 1.63× | 9.6 / 12.0 | 112.5 / 19.5 | 0 | 205 / 104 |
| All | 34 | 2.11× | 9.6 / 16.7 | 87.5 / 101.2 | 3 | 756 / 887 |

**In process, v2 fails D3** (Max End 2.50× vs 0.78× on the Node pool-4 run of 2026-11-17: the seed improves run
serially). This matches the shape chosen: in process only behind the dev-only switch, and the browser pool (P6) is a
precondition for v2 as the default. Breaches: D-owned (68.9 s vs cap 60), R-owned (101.2 vs 71.4),
X-fireopt-2026-05-29 (130.1 vs 105.0), all Max End.

Quality, for P4.6 (not P4.5 evidence): Max End v2 ≥ v1 − $1 on 13/13; Earliest Retire same age 8/8; Max Spending
below v1 by more than G2's max($500, 0.25%) on 2/13: X-fireopt-2026-05-29 −$5,473 and
M-single-tradHeavy-rretired-ss70-high-… −$544.

| Goal | Plan | v1 s | v2 s | v2 / v1 | Cap breach | v1 → v2 |
|---|---|---|---|---|---|---|
| ME | A | 2.3 | 30.1 | 12.95× |  | end +$2,672 |
| MS | A | 4.0 | 6.9 | 1.72× |  | spend 177,885 → 178,013 (+$128) |
| ER | A | 7.7 | 18.9 | 2.46× |  | age 61 → 61 |
| ME | D-owned | 31.7 | 68.9 | 2.17× | yes | end +$38,699 |
| MS | D-owned | 45.4 | 12.4 | 0.27× |  | spend 94,472 → 94,702 (+$231) |
| ER | D-owned | 25.9 | 8.7 | 0.33× |  | age 41 → 41 |
| ME | H | 1.7 | 34.5 | 20.74× |  | end +$5,248 |
| MS | H | 4.6 | 13.8 | 2.99× |  | spend 191,834 → 192,131 (+$297) |
| ER | H | 5.1 | 11.1 | 2.17× |  | age 60 → 60 |
| ME | K-owned | 21.7 | 46.4 | 2.14× |  | end +$333,370 |
| MS | K-owned | 21.6 | 22.5 | 1.04× |  | spend 169,487 → 177,598 (+$8,111) |
| ER | K-owned | 33.9 | 11.9 | 0.35× |  | age 58 → 58 |
| ME | O | 2.0 | 14.3 | 7.27× |  | end +$1,853 |
| MS | O | 4.5 | 9.7 | 2.14× |  | spend 211,533 → 212,026 (+$494) |
| ER | O | 11.5 | 13.5 | 1.17× |  | age 58 → 58 |
| ME | R-owned | 59.5 | 101.2 | 1.70× | yes | end +$39,096 |
| MS | R-owned | 58.0 | 22.4 | 0.39× |  | spend 108,643 → 108,171 (−$472) |
| ME | X-fireopt-2026-05-29 | 87.5 | 130.1 | 1.49× | yes | end +$18,944 |
| MS | X-fireopt-2026-05-29 | 69.9 | 46.8 | 0.67× |  | spend 194,157 → 188,684 (−$5,473) |
| ER | X-fireopt-2026-05-29 | 112.5 | 19.5 | 0.17× |  | age 55 → 55 |
| ME | M-single-tight-r55-ss62-flat-CA-aca-L0-owned | 8.3 | 3.6 | 0.44× |  | end +$0 |
| MS | M-single-tight-r55-ss62-flat-CA-aca-L0-owned | 34.6 | 18.8 | 0.54× |  | spend 43,031 → 43,052 (+$21) |
| ER | M-single-tight-r55-ss62-flat-CA-aca-L0-owned | 5.8 | 12.0 | 2.08× |  | age 55 → 55 |
| ME | M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned | 2.5 | 17.6 | 7.19× |  | end −$1 |
| MS | M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned | 3.3 | 9.9 | 2.96× |  | spend 104,338 → 104,414 (+$75) |
| ER | M-single-tradHeavy-r65-ss70-mid-CA-qcd-L0-modeOwned | 3.1 | 8.1 | 2.61× |  | age 60 → 60 |
| ME | M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned | 3.6 | 9.1 | 2.50× |  | end +$427 |
| MS | M-single-taxableHeavy-rretired-ssnone-mid-IL-tips-L25pct-modeOwned | 2.0 | 6.1 | 2.98× |  | spend 50,643 → 50,683 (+$40) |
| ME | M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned | 10.8 | 15.8 | 1.46× |  | end +$2,479 |
| MS | M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned | 28.2 | 21.3 | 0.75× |  | spend 115,852 → 115,308 (−$543) |
| ME | M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned | 12.2 | 35.5 | 2.91× |  | end +$3,853 |
| MS | M-single-tight-rretired-ss67-flat-NONE-pension-L0-owned | 16.5 | 15.5 | 0.94× |  | spend 89,806 → 89,619 (−$188) |
| ME | M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned | 7.0 | 38.3 | 5.47× |  | end +$111 |
| MS | M-wideGap-rothHeavy-rretired-ss67-high-CA-tips-L25pct-modeOwned | 6.7 | 31.2 | 4.67× |  | spend 137,073 → 137,113 (+$39) |
