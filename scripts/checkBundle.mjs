// D7 bundle guard. Run after `pnpm build`: `pnpm check:bundle`.
// The engine worker is inlined into the main chunk (`?worker&inline`), so "worker-only" is not
// enough: HiGHS must ship as separate assets (glue + wasm) that the worker fetches at runtime.
// The improve pool worker is its own chunk (`poolWorker-*.js`, D16), fetched on the first v2 run;
// it is checked like any other chunk.
// Fails if any JS chunk contains HiGHS code (also inside base64-inlined workers), or if the
// assets or the worker's references to them are missing.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.argv[2] ?? 'dist', 'assets');
const files = readdirSync(dir);
const SIGNATURES = [/HighsReentrancyError/, /Highs_lpCall/, /HighsUnsupportedOptionError/];
const errors = [];

const glue = files.filter((f) => /^highs-.*\.mjs$/.test(f));
const wasm = files.filter((f) => /^highs-.*\.wasm$/.test(f));
if (glue.length !== 1) errors.push(`expected one highs-*.mjs asset, found ${glue.length}`);
if (wasm.length !== 1) errors.push(`expected one highs-*.wasm asset, found ${wasm.length}`);

const chunks = files.filter((f) => f.endsWith('.js'));
for (const f of chunks) {
  const text = readFileSync(join(dir, f), 'utf8');
  const decoded = [...text.matchAll(/["'`]([A-Za-z0-9+/=]{20000,})["'`]/g)].map((m) =>
    Buffer.from(m[1], 'base64').toString('utf8'),
  );
  for (const body of [text, ...decoded]) {
    const hit = SIGNATURES.find((re) => re.test(body));
    if (hit) errors.push(`${f} contains HiGHS code (${hit})`);
  }
  const all = [text, ...decoded].join('\n');
  for (const a of [...glue, ...wasm]) {
    if (!all.includes(a)) errors.push(`${f} does not reference ${a}`);
  }
}

if (errors.length) {
  console.error(`checkBundle: FAIL\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`checkBundle: ok — ${chunks.join(', ')} free of HiGHS; assets ${glue[0]}, ${wasm[0]}`);
