/** Node worker for `improvePool.ts`: runs one seed improve, one LP chain (`passes`, HiGHS
 *  loaded on first use, P5.10) or one whole solve (`solve`, Max End's baseline, P5.10), per message
 *  (`optimizer2/pool/protocol.ts`, shared with the browser pool). Bundled by the pool (Vite SSR
 *  build, everything inlined but `highs`), never imported directly. The clock is pinned to the
 *  parent's `now` for every job. */
import { parentPort } from 'node:worker_threads';
import { pinWorkerClock, runPoolMessage, type PoolMessage } from '../optimizer2/pool/protocol';
import { setHighsLoader } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';

const setNow = pinWorkerClock();
setHighsLoader(nodeHighsLoader);

parentPort!.on('message', async (m: PoolMessage) => {
  parentPort!.postMessage(await runPoolMessage(m, setNow));
});
