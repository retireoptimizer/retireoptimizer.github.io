/** How the engine worker starts pool workers (D16). The pool worker is a separate asset, not inlined,
 *  so the main chunk carries no second copy of the engine. Built, it is fetched as text into a blob
 *  URL on the first v2 run (the HiGHS glue's path), so a host that serves .js with the wrong MIME
 *  type still works; dev serves the worker module itself. The single-file build aliases this module
 *  to `poolWorkerSpawner.inline.ts` (vite.config.singlefile.ts): it has no assets to fetch. */
import poolWorkerUrl from './poolWorker.ts?worker&url';
import DevPoolWorker from './poolWorker.ts?worker';

export interface PoolWorkerSpawner { spawn: () => Worker; /** Frees the blob URL once the workers are terminated. */ release: () => void }

export async function poolWorkerSpawner(assetBase: string): Promise<PoolWorkerSpawner> {
  if (import.meta.env.DEV) return { spawn: () => new DevPoolWorker(), release: () => {} };
  const url = new URL(poolWorkerUrl, assetBase).href;
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`improve pool worker fetch failed: ${res.status} ${url}`);
  const blobUrl = URL.createObjectURL(new Blob([await res.text()], { type: 'text/javascript' }));
  return { spawn: () => new Worker(blobUrl), release: () => URL.revokeObjectURL(blobUrl) };
}
