/** Single-file build variant of `poolWorkerSpawner.ts` (aliased in vite.config.singlefile.ts): the
 *  pool worker inlined like the engine worker, since a single file has no assets to fetch. */
import PoolWorker from './poolWorker.ts?worker&inline';
import type { PoolWorkerSpawner } from './poolWorkerSpawner';

export async function poolWorkerSpawner(_assetBase: string): Promise<PoolWorkerSpawner> {
  void _assetBase;
  return { spawn: () => new PoolWorker(), release: () => {} };
}
