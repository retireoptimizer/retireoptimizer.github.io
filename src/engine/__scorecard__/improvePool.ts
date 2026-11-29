/** Node worker pool for v2's seed improves (P3.4 D3: parallel seeds), an `ImproveRunner` for
 *  `solveParallel`; its `passes` runs the solve's second LP chain on worker 0 and its `solve` a
 *  whole solve (Max End's speculative baseline) on worker 1 (P5.10). Jobs go to the next free
 *  worker; results are stored by job index, so the solve's output is the same as `solve`'s for any pool size or scheduling. The worker entry is bundled
 *  once per process with Vite (SSR, every dependency inlined) because Node cannot load the
 *  engine's extensionless TypeScript imports directly. The browser pool is separate (P6). */
import { mkdirSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Worker } from 'node:worker_threads';
import { build } from 'vite';
import type { ImproveOutcome, ImproveRunner, PassOutcome, PassRunner, SolveResult, SolveRunner } from '../optimizer2/core/solve';
import type { ImproveMessage } from './improveWorker';

let bundled: Promise<string> | null = null;

function workerFile(): Promise<string> {
  bundled ??= (async () => {
    // Inside the project, so the external `highs` (glue + wasm located beside it) resolves.
    const cache = resolve('node_modules/.cache');
    mkdirSync(cache, { recursive: true });
    const outDir = mkdtempSync(join(cache, 'fireopt-improve-'));
    await build({
      configFile: false, logLevel: 'silent',
      ssr: { noExternal: true, target: 'node' },
      build: {
        ssr: resolve('src/engine/__scorecard__/improveWorker.ts'), outDir, emptyOutDir: true, minify: false,
        rollupOptions: { external: ['highs'], output: { format: 'es', entryFileNames: 'improveWorker.mjs' } },
      },
    });
    return join(outDir, 'improveWorker.mjs');
  })();
  return bundled;
}

export interface ImprovePool { runner: ImproveRunner; size: number; close(): Promise<void> }

export async function createImprovePool(size: number): Promise<ImprovePool> {
  const file = await workerFile();
  const workers = Array.from({ length: size }, () => new Worker(file));
  let calls = 0;
  const improveRunner = (...[plan, jobs, onDone]: Parameters<ImproveRunner>) => new Promise<ImproveOutcome[]>((resolveAll, reject) => {
    const call = ++calls;
    const out: ImproveOutcome[] = new Array(jobs.length);
    let next = 0, finished = 0;
    if (!jobs.length) { resolveAll(out); return; }
    const now = Date.now();
    const feed = (w: Worker) => {
      if (next >= jobs.length) return;
      const k = next++;
      w.postMessage({ kind: 'improve', call, k, plan, job: jobs[k], now } satisfies ImproveMessage);
    };
    const cleanup = () => workers.forEach((w) => { w.off('message', onMessage.get(w)!); w.off('error', reject); });
    const onMessage = new Map<Worker, (m: { call: number; k: number } & ImproveOutcome) => void>();
    for (const w of workers) {
      const h = ({ call: c, k, result, seconds }: { call: number; k: number } & ImproveOutcome) => {
        if (c !== call) return;
        out[k] = { result, seconds };
        onDone?.(k);
        if (++finished === jobs.length) { cleanup(); resolveAll(out); } else feed(w);
      };
      onMessage.set(w, h);
      w.on('message', h);
      w.once('error', reject);
      feed(w);
    }
  });
  /** One message to worker `i`, answered by `outcome`. */
  const one = <T>(i: number, msg: (call: number) => ImproveMessage) => new Promise<T>((resolveOne, reject) => {
    const call = ++calls;
    const w = workers[i];
    const h = (m: { call: number; outcome: T }) => {
      if (m.call !== call) return;
      w.off('message', h); w.off('error', reject);
      resolveOne(m.outcome);
    };
    w.on('message', h);
    w.once('error', reject);
    w.postMessage(msg(call));
  });
  const passes: PassRunner = (plan, job) => one<PassOutcome>(0, (call) => ({ kind: 'passes', call, plan, job, now: Date.now() }));
  const solve: SolveRunner = (plan, opts, lp) =>
    one<SolveResult>(Math.min(1, size - 1), (call) => ({ kind: 'solve', call, plan, opts, lp, now: Date.now() }));
  const runner: ImproveRunner = Object.assign(improveRunner, { passes, solve });
  return { runner, size, close: async () => { await Promise.all(workers.map((w) => w.terminate())); } };
}
