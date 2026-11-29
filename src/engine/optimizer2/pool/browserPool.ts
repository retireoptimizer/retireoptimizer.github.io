/** Browser improve pool (P6.1a, D14): v2's seed improves, step 4b's second LP chain and Max End's
 *  speculative baseline on workers spawned by the engine worker (nested dedicated workers), the
 *  same `ImproveRunner` contract as the Node pool (`protocol.ts`), so the result equals the
 *  in-process one. Terminating the engine worker (HMR, "Reload Engine") closes its pool workers. */
import type { ImproveRunner } from '../core/solve';
import { poolRunner, type PoolEndpoint } from './protocol';
import type { PoolWorkerMessage } from './poolWorker';
// Inline like the engine worker: no separate chunk for a host to serve with the wrong MIME type.
import PoolWorker from './poolWorker.ts?worker&inline';

/** Pool size cap: 4 workers is the D3 evidence (`phase3-timing-pool4.md`, `phase4-timing-pool4.md`). */
export const POOL_MAX = 4;

/** One core is left to the engine worker (it runs the main LP chain beside the pool). */
export function poolSize(hardwareConcurrency: number | undefined): number {
  return Math.max(1, Math.min(POOL_MAX, (hardwareConcurrency || POOL_MAX + 1) - 1));
}

export interface BrowserPool { runner: ImproveRunner; size: number; dispose(): void }

const endpoint = (w: Worker): PoolEndpoint => ({
  post: (m) => w.postMessage(m),
  listen: (onReply, onError) => {
    const reply = (e: MessageEvent) => onReply(e.data);
    const fail = (e: ErrorEvent | MessageEvent) => onError(new Error(`improve pool worker: ${'message' in e ? e.message : 'message could not be read'}`));
    w.addEventListener('message', reply);
    w.addEventListener('error', fail);
    w.addEventListener('messageerror', fail);
    return () => {
      w.removeEventListener('message', reply);
      w.removeEventListener('error', fail);
      w.removeEventListener('messageerror', fail);
    };
  },
});

/** `null` where a worker cannot spawn workers (the caller runs in process). */
export function createBrowserPool(size: number, assetBase: string): BrowserPool | null {
  if (typeof Worker === 'undefined') return null;
  const workers = Array.from({ length: size }, () => new PoolWorker());
  for (const w of workers) w.postMessage({ kind: 'configure', assetBase } satisfies PoolWorkerMessage);
  return { runner: poolRunner(workers.map(endpoint)), size, dispose: () => workers.forEach((w) => w.terminate()) };
}
