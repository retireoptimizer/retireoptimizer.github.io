/** Node worker for `improvePool.ts`: runs one seed improve, one LP chain (`passes`, HiGHS
 *  loaded on first use, P5.10) or one whole solve (`solve`, Max End's baseline, P5.10), per message. Bundled by the pool (Vite SSR build, everything
 *  inlined but `highs`), never imported directly. The clock is pinned to the parent's
 *  `now` for every job: the projection reads `new Date().getFullYear()`, and a solve must see one
 *  "today" whichever thread runs it. */
import { parentPort } from 'node:worker_threads';
import type { Plan } from '../../schemas/plan';
import { runPassJob, solve, type ImproveJob, type PassJob, type SolveRunner } from '../optimizer2/core/solve';
import { improve } from '../optimizer2/moves/improve';
import { loadHighs, setHighsLoader } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';

const RealDate = Date;
let pinned = NaN;
class PinnedDate extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length) super(...(args as [number]));
    else super(pinned);
  }
  static now(): number { return pinned; }
}
globalThis.Date = PinnedDate as DateConstructor;

/** `call` tags each runner call so a reply never reaches another call's handler. */
export type ImproveMessage =
  | { kind: 'improve'; call: number; k: number; plan: Plan; job: ImproveJob; now: number }
  | { kind: 'passes'; call: number; plan: Plan; job: PassJob; now: number }
  | { kind: 'solve'; call: number; plan: Plan; opts: Parameters<SolveRunner>[1]; lp: boolean; now: number };

setHighsLoader(nodeHighsLoader);

parentPort!.on('message', async (m: ImproveMessage) => {
  if (m.kind === 'passes') {
    const highs = await loadHighs();
    pinned = m.now;
    parentPort!.postMessage({ call: m.call, outcome: runPassJob(highs, m.plan, m.job) });
    return;
  }
  if (m.kind === 'solve') {
    const highs = m.lp ? { highs: await loadHighs() } : {};
    pinned = m.now;
    parentPort!.postMessage({ call: m.call, outcome: solve(m.plan, { ...m.opts, ...highs }) });
    return;
  }
  pinned = m.now;
  const t = performance.now();
  const result = improve(m.plan, { windows: m.job.windows, source: 'optimizer' }, m.job.opts);
  parentPort!.postMessage({ call: m.call, k: m.k, result, seconds: (performance.now() - t) / 1000 });
});
