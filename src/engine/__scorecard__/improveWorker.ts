/** Node worker for `improvePool.ts`: runs one seed improve per message. Bundled by the pool (Vite
 *  SSR build, everything inlined), never imported directly. The clock is pinned to the parent's
 *  `now` for every job: the projection reads `new Date().getFullYear()`, and a solve must see one
 *  "today" whichever thread runs it. */
import { parentPort } from 'node:worker_threads';
import type { Plan } from '../../schemas/plan';
import type { ImproveJob } from '../optimizer2/core/solve';
import { improve } from '../optimizer2/moves/improve';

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

export interface ImproveMessage { k: number; plan: Plan; job: ImproveJob; now: number }

parentPort!.on('message', ({ k, plan, job, now }: ImproveMessage) => {
  pinned = now;
  const t = performance.now();
  const result = improve(plan, { windows: job.windows, source: 'optimizer' }, job.opts);
  parentPort!.postMessage({ k, result, seconds: (performance.now() - t) / 1000 });
});
