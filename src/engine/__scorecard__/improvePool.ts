/** Node worker pool for v2's seed improves (P3.4 D3: parallel seeds), an `ImproveRunner` for
 *  `solveParallel`; its `passes` runs the solve's second LP chain on worker 0 and its `solve` a
 *  whole solve (Max End's speculative baseline) on worker 1 (P5.10). Scheduling and protocol are
 *  `optimizer2/pool/protocol.ts`, shared with the browser pool (P6.1a). The worker entry is bundled
 *  once per process with Vite (SSR, every dependency inlined) because Node cannot load the
 *  engine's extensionless TypeScript imports directly. */
import { mkdirSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Worker } from 'node:worker_threads';
import { build } from 'vite';
import type { ImproveRunner } from '../optimizer2/core/solve';
import { poolRunner, type PoolEndpoint } from '../optimizer2/pool/protocol';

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

const endpoint = (w: Worker): PoolEndpoint => ({
  post: (m) => w.postMessage(m),
  listen: (onReply, onError) => {
    w.on('message', onReply);
    w.on('error', onError);
    return () => { w.off('message', onReply); w.off('error', onError); };
  },
});

export async function createImprovePool(size: number): Promise<ImprovePool> {
  const file = await workerFile();
  const workers = Array.from({ length: size }, () => new Worker(file));
  return { runner: poolRunner(workers.map(endpoint)), size, close: async () => { await Promise.all(workers.map((w) => w.terminate())); } };
}
