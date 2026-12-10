import { defineConfig, mergeConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import baseConfig from './vite.config'

function inlineFavicon(): import('vite').Plugin {
  return {
    name: 'inline-favicon',
    transformIndexHtml(html) {
      const svg = readFileSync(resolve(__dirname, 'public/favicon.svg'), 'utf-8')
      const dataUri = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
      return html.replace(/href="\.?\/favicon\.svg"/, `href="${dataUri}"`)
    },
  }
}

/** The HiGHS glue's own wasm URL is dead code under `instantiateWasm` (highsBrowser.inline.ts), but
 *  Vite would still inline a second copy of the wasm for it in every worker. */
function dropHighsGlueWasmUrl(): import('vite').Plugin {
  const pattern = 'new URL("highs.wasm",import.meta.url).href';
  return {
    name: 'drop-highs-glue-wasm-url',
    enforce: 'pre',
    transform(code, id) {
      if (!/[\\/]highs[\\/]build[\\/]highs\.mjs$/.test(id)) return null;
      if (!code.includes(pattern)) this.error(`highs.mjs no longer contains ${pattern}`);
      return code.replace(pattern, '""');
    },
  }
}

export default mergeConfig(baseConfig, defineConfig({
  plugins: [inlineFavicon(), dropHighsGlueWasmUrl(), viteSingleFile()],
  worker: { plugins: () => [dropHighsGlueWasmUrl()] },
  // One file, no assets to fetch: the improve pool worker is inlined (D16), and HiGHS is bundled
  // into the workers (a file:// page can't import() a blob URL in Safari).
  resolve: {
    alias: [
      { find: /^\.\/poolWorkerSpawner$/, replacement: './poolWorkerSpawner.inline' },
      { find: /^(.*\/lp)\/highsBrowser$/, replacement: '$1/highsBrowser.inline' },
    ],
  },
  build: {
    outDir: 'dist-singlefile',
    copyPublicDir: false,
  },
}))
