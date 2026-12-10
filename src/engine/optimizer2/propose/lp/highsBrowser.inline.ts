/** Single-file build variant of `highsBrowser.ts` (aliased in vite.config.singlefile.ts). Opened from
 *  `file://`, the page and its inline workers have an opaque origin, and Safari refuses a dynamic
 *  `import()` of a blob URL there (CORS). So the glue is bundled statically and the wasm, inlined
 *  as a data URL, is decoded and instantiated through the `instantiateWasm` hook (this glue build
 *  ignores `wasmBinary`): nothing is fetched or imported. */
import highsFactory from 'highs';
import type { HighsLoader } from './solve';

function dataUrlBytes(url: string): Uint8Array<ArrayBuffer> {
  const comma = url.indexOf(',');
  if (!url.startsWith('data:') || comma < 0) throw new Error(`HiGHS wasm is not inlined: ${url.slice(0, 40)}`);
  const bin = atob(url.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function browserHighsLoader(_glueUrl: string, wasmUrl: string, _baseUrl: () => string): HighsLoader {
  void _glueUrl;
  void _baseUrl;
  return () => highsFactory({
    instantiateWasm: (imports: WebAssembly.Imports, done: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void) => {
      void WebAssembly.instantiate(dataUrlBytes(wasmUrl), imports).then((r) => done(r.instance, r.module));
      return {};
    },
  } as Parameters<typeof highsFactory>[0]);
}
