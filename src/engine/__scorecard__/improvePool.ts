/** Node worker pool for v2's seed improves (P3.4 D3: parallel seeds), an `ImproveRunner` for
 *  `solveParallel`. Jobs go to the next free worker; results are stored by job index, so the solve's
 *  output is the same as `solve`'s for any pool size or scheduling. The worker entry is bundled
 *  once per process with Vite (SSR, every dependency inlined) because Node cannot load the
 *  engine's extensionless TypeScript imports directly. The browser pool is separate (P6). */
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Worker } from 'node:worker_threads';
import { build } from 'vite';
import type { ImproveOutcome, ImproveRunner } from '../optimizer2/core/solve';
import type { ImproveMessage } from './improveWorker';

let bundled: Promise<string> | null = null;

function workerFile(): Promise<string> {
  bundled ??= (async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'fireopt-improve-'));
    await build({
      configFile: false, logLevel: 'silent',
      ssr: { noExternal: true, target: 'node' },
      build: {
        ssr: resolve('src/engine/__scorecard__/improveWorker.ts'), outDir, emptyOutDir: true, minify: false,
        rollupOptions: { output: { format: 'es', entryFileNames: 'improveWorker.mjs' } },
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
  const runner: ImproveRunner = (plan, jobs, onDone) => new Promise((resolveAll, reject) => {
    const out: ImproveOutcome[] = new Array(jobs.length);
    let next = 0, finished = 0;
    if (!jobs.length) { resolveAll(out); return; }
    const now = Date.now();
    const feed = (w: Worker) => {
      if (next >= jobs.length) return;
      const k = next++;
      w.postMessage({ k, plan, job: jobs[k], now } satisfies ImproveMessage);
    };
    const cleanup = () => workers.forEach((w) => { w.off('message', onMessage.get(w)!); w.off('error', reject); });
    const onMessage = new Map<Worker, (m: { k: number } & ImproveOutcome) => void>();
    for (const w of workers) {
      const h = ({ k, result, seconds }: { k: number } & ImproveOutcome) => {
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
  return { runner, size, close: async () => { await Promise.all(workers.map((w) => w.terminate())); } };
}
