/** Browser loader, used only inside the engine worker (D7).
 *
 *  The worker is bundled inline (`?worker&inline`), so anything it imports lives in the main
 *  chunk. HiGHS therefore ships as two separate assets — its ESM glue and `highs.wasm` — fetched
 *  on the first LP solve. The glue is fetched as text and imported from a `text/javascript` blob
 *  URL, so a host that serves `.mjs` with the wrong MIME type (GitHub Pages) still works.
 *  Emscripten falls back to ArrayBuffer instantiation when the wasm MIME type is wrong.
 *
 *  A blob-URL worker cannot resolve relative URLs, so asset URLs are resolved against the page
 *  base sent by the main thread (`configureAssets`). */
import type { Highs } from 'highs';
import type { HighsLoader } from './solve';

export function browserHighsLoader(glueUrl: string, wasmUrl: string, baseUrl: () => string): HighsLoader {
  return async () => {
    const base = baseUrl();
    const glueAbs = new URL(glueUrl, base).href;
    const wasmAbs = new URL(wasmUrl, base).href;
    const res = await fetch(glueAbs, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(`HiGHS glue fetch failed: ${res.status} ${glueAbs}`);
    const blobUrl = URL.createObjectURL(new Blob([await res.text()], { type: 'text/javascript' }));
    try {
      const mod = (await import(/* @vite-ignore */ blobUrl)) as {
        default: (opts: { locateFile: (file: string) => string }) => Promise<Highs>;
      };
      return await mod.default({ locateFile: () => wasmAbs });
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  };
}
