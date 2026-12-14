/** The improve pool's protocol and scheduler, shared by the Node pool (`__scorecard__/improvePool.ts`)
 *  and the browser pool (`browserPool.ts`, P6.1a). A pool is an `ImproveRunner` over worker
 *  endpoints: seed improves go to the next free worker and come back by job index, so the solve's
 *  output is the same as `solve`'s for any pool size or scheduling; `passes` (step 4b's second LP
 *  chain) runs on worker 0 and `solve` (Max End's speculative baseline) on worker 1 (P5.10).
 *
 *  Every message carries the caller's `asOfYear()` (the plan's start year and law year, D1 of the
 *  2027 law-year plan), so a solve sees one year whichever thread runs it. In the browser the year is
 *  fixed for the session, so a run that crosses midnight still sends one year; in Node it follows
 *  the caller's (possibly faked) `Date`. Workers set it right before the synchronous work. */
import type { Highs } from 'highs';
import type { Plan } from '../../../schemas/plan';
import { asOfYear, setAsOfYear } from '../../asOf';
import { improve } from '../moves/improve';
import { loadHighs } from '../propose/lp/solve';
import {
  runPassJob, solve, type ImproveJob, type ImproveOutcome, type ImproveRunner, type PassJob, type PassOutcome,
  type PassRunner, type SolveResult, type SolveRunner,
} from '../core/solve';

/** `call` tags each runner call so a reply never reaches another call's handler. */
export type PoolMessage =
  | { kind: 'improve'; call: number; k: number; plan: Plan; job: ImproveJob; asOfYear: number }
  | { kind: 'passes'; call: number; plan: Plan; job: PassJob; asOfYear: number }
  | { kind: 'solve'; call: number; plan: Plan; opts: Parameters<SolveRunner>[1]; lp: boolean; asOfYear: number };

export type PoolReply =
  | ({ call: number; k: number } & ImproveOutcome)
  | { call: number; outcome: PassOutcome | SolveResult }
  | { call: number; error: string };

/** One worker, as the scheduler sees it. */
export interface PoolEndpoint {
  post(m: PoolMessage): void;
  /** Subscribes to the worker's replies and failures; returns the unsubscribe. */
  listen(onReply: (r: PoolReply) => void, onError: (e: unknown) => void): () => void;
}

const failure = (r: PoolReply): Error | null => ('error' in r ? new Error(`improve pool worker: ${r.error}`) : null);

export function poolRunner(workers: PoolEndpoint[]): ImproveRunner {
  let calls = 0;
  const improveRunner = (...[plan, jobs, onDone]: Parameters<ImproveRunner>) => new Promise<ImproveOutcome[]>((resolveAll, reject) => {
    const call = ++calls;
    const out: ImproveOutcome[] = new Array(jobs.length);
    let next = 0, finished = 0;
    if (!jobs.length) { resolveAll(out); return; }
    const year = asOfYear();
    const feed = (w: PoolEndpoint) => {
      if (next >= jobs.length) return;
      const k = next++;
      w.post({ kind: 'improve', call, k, plan, job: jobs[k], asOfYear: year });
    };
    const unsubs: Array<() => void> = [];
    const cleanup = () => unsubs.forEach((u) => u());
    const fail = (e: unknown) => { cleanup(); reject(e); };
    for (const w of workers) {
      unsubs.push(w.listen((r) => {
        if (r.call !== call) return;
        const err = failure(r);
        if (err) { fail(err); return; }
        const { k, result, seconds } = r as Extract<PoolReply, { k: number }>;
        out[k] = { result, seconds };
        onDone?.(k);
        if (++finished === jobs.length) { cleanup(); resolveAll(out); } else feed(w);
      }, fail));
      feed(w);
    }
  });
  /** One message to worker `i`, answered by `outcome`. */
  const one = <T>(i: number, msg: (call: number) => PoolMessage) => new Promise<T>((resolveOne, reject) => {
    const call = ++calls;
    const w = workers[i];
    const unsub = w.listen((r) => {
      if (r.call !== call) return;
      unsub();
      const err = failure(r);
      if (err) reject(err);
      else resolveOne((r as Extract<PoolReply, { outcome: unknown }>).outcome as T);
    }, (e) => { unsub(); reject(e); });
    w.post(msg(call));
  });
  const passes: PassRunner = (plan, job) => one<PassOutcome>(0, (call) => ({ kind: 'passes', call, plan, job, asOfYear: asOfYear() }));
  const solveOn: SolveRunner = (plan, opts, lp) =>
    one<SolveResult>(Math.min(1, workers.length - 1), (call) => ({ kind: 'solve', call, plan, opts, lp, asOfYear: asOfYear() }));
  return Object.assign(improveRunner, { passes, solve: solveOn });
}

/** Worker side: runs one message. HiGHS comes from the registered loader (`setHighsLoader`) and is
 *  awaited before the year is set, so the synchronous work always runs on its own message's year. */
export async function runPoolMessage(m: PoolMessage): Promise<PoolReply> {
  try {
    if (m.kind === 'passes') {
      const highs: Highs = await loadHighs();
      setAsOfYear(m.asOfYear);
      return { call: m.call, outcome: runPassJob(highs, m.plan, m.job) };
    }
    if (m.kind === 'solve') {
      const highs = m.lp ? { highs: await loadHighs() } : {};
      setAsOfYear(m.asOfYear);
      return { call: m.call, outcome: solve(m.plan, { ...m.opts, ...highs }) };
    }
    setAsOfYear(m.asOfYear);
    const t = performance.now();
    const result = improve(m.plan, { windows: m.job.windows, source: 'optimizer' }, m.job.opts);
    return { call: m.call, k: m.k, result, seconds: (performance.now() - t) / 1000 };
  } catch (e) {
    return { call: m.call, error: e instanceof Error ? `${e.message}\n${e.stack ?? ''}` : String(e) };
  }
}
