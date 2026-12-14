import * as Comlink from 'comlink';
import type { EngineWorkerAPI } from './worker';
// ?worker&inline embeds the worker as a base64 blob URL — no HTTP request to
// GitHub Pages, which incorrectly serves some chunks as application/octet-stream.
import InlineWorker from './worker.ts?worker&inline';
import { engineSwitchEnabled } from './engineOverride';
import { AsOfMismatch, asOfYear } from './asOf';

let workerInstance: Worker | null = null;
let proxy: Comlink.Remote<EngineWorkerAPI> | null = null;

/** Engine calls awaiting a reply. The rollover watcher reloads only when this is 0. */
let inFlight = 0;
export const engineCallsInFlight = (): number => inFlight;

/** Calls that run engine work (the rest are configuration and diagnostics). */
const TRACKED = new Set<string>(['monteCarlo', 'historicalSweep', 'optimize', 'previewPresets', 'verify']);

let mismatchHandler: ((e: AsOfMismatch) => void) | undefined;
/** Called on an AsOfMismatch before it is thrown to the caller (the rollover module reloads). */
export function onAsOfMismatch(handler: (e: AsOfMismatch) => void): void { mismatchHandler = handler; }

/** Reply check (D1 defense in depth): a stamped reply for another year means some realm missed the
 *  session's year. Never expected; it turns a silent mix of years into a visible reload. */
function checkAsOf(r: unknown): void {
  const y = (r as { asOfYear?: unknown } | null)?.asOfYear;
  if (typeof y !== 'number' || y === asOfYear()) return;
  const e = new AsOfMismatch(asOfYear(), y);
  mismatchHandler?.(e);
  throw e;
}

/** Counts TRACKED calls in flight and checks their replies; everything else passes through. */
function tracked(remote: Comlink.Remote<EngineWorkerAPI>): Comlink.Remote<EngineWorkerAPI> {
  return new Proxy(remote, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver);
      if (typeof key !== 'string' || !TRACKED.has(key)) return value;
      return async (...args: unknown[]) => {
        inFlight++;
        try {
          const r = await (value as (...a: unknown[]) => Promise<unknown>)(...args);
          checkAsOf(r);
          return r;
        } finally {
          inFlight = Math.max(0, inFlight - 1);
        }
      };
    },
  });
}

/** Lazy-init the singleton engine worker + Comlink proxy. */
export function getEngineWorker(): Comlink.Remote<EngineWorkerAPI> {
  if (!proxy) {
    workerInstance = new InlineWorker();
    const remote = Comlink.wrap<EngineWorkerAPI>(workerInstance);
    void remote.configureAssets(document.baseURI);
    // Before any other call: messages on the port are handled in order.
    void remote.configureAsOf(asOfYear());
    proxy = tracked(remote);
  }
  return proxy;
}

// Dev / RC builds: the engine worker from the console, for browser timing and UAT scripts (§9.3).
if (engineSwitchEnabled(import.meta.env)) Object.assign(globalThis, { __fireoptEngine: getEngineWorker });

/** Terminate the worker. Use this when worker source changes during dev — the
 *  worker bundle is loaded once on first call and won't pick up code changes
 *  without explicit termination. Also used by the UI's "Reload Engine" button. */
export function disposeEngineWorker() {
  if (workerInstance) workerInstance.terminate();
  workerInstance = null;
  proxy = null;
  // A terminated worker never answers its pending calls.
  inFlight = 0;
}

// Auto-dispose the worker on Vite hot module replacement — otherwise the worker
// instance survives module reloads, freezing in whatever code was bundled when
// the page first opened. This is the root cause of "I edited the engine but the
// optimizer still produces old output" in dev.
if (import.meta.hot) {
  import.meta.hot.dispose(() => disposeEngineWorker());
  // Also dispose if either the worker entry or the optimizer module reloads.
  import.meta.hot.accept(['./worker.ts', './optimizer.ts', './projection.ts', './tax.ts', './law/index.ts', './law/y2026.ts', './law/y2027.ts', './law/statutory.ts', './asOf.ts'], () => {
    disposeEngineWorker();
  });
}
