/// <reference lib="webworker" />
/** Browser improve-pool worker (P6.1a), spawned by the engine worker (`browserPool.ts`): one
 *  seed improve, LP chain or whole solve per message (`protocol.ts`, the Node pool's protocol).
 *  HiGHS loads here on the first `passes` / LP `solve`, from the same glue / wasm assets as the
 *  engine worker; a blob-URL worker cannot resolve relative URLs, so the engine worker sends the
 *  page base first (`configure`). */
import { pinWorkerClock, runPoolMessage, type PoolMessage } from './protocol';
import { setHighsLoader } from '../propose/lp/solve';
import { browserHighsLoader } from '../propose/lp/highsBrowser';
import highsGlueUrl from 'highs?url';
import highsWasmUrl from 'highs/runtime?url';

export type PoolWorkerMessage = PoolMessage | { kind: 'configure'; assetBase: string };

let assetBase: string | null = null;
setHighsLoader(browserHighsLoader(highsGlueUrl, highsWasmUrl, () => assetBase ?? self.location.href));
const setNow = pinWorkerClock();

self.onmessage = async (e: MessageEvent<PoolWorkerMessage>) => {
  const m = e.data;
  if (m.kind === 'configure') { assetBase = m.assetBase; return; }
  self.postMessage(await runPoolMessage(m, setNow));
};
