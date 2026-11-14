/** D7 import boundary: only `src/engine/optimizer2/` and `src/engine/worker.ts` may import
 *  `highs`. ESLint enforces the same rule (`eslint.config.js`); this catches config drift.
 *  The built bundle is checked by `scripts/checkBundle.mjs`. */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const SRC = join(ROOT, 'src');
const HIGHS_IMPORT = /(?:from\s+|import\s*\(\s*|import\s+)['"]highs(?:[/?][^'"]*)?['"]/;

function* sourceFiles(dir: string): Generator<string> {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* sourceFiles(p);
    else if (/\.(ts|tsx|js|mjs)$/.test(e.name)) yield p;
  }
}

function allowed(rel: string): boolean {
  const posix = rel.split(sep).join('/');
  return posix.startsWith('src/engine/optimizer2/') || posix === 'src/engine/worker.ts';
}

describe('highs import boundary', () => {
  it('nothing outside optimizer2/ and worker.ts imports highs', () => {
    const offenders = [...sourceFiles(SRC)]
      .map((f) => relative(ROOT, f))
      .filter((rel) => !allowed(rel) && HIGHS_IMPORT.test(readFileSync(join(ROOT, rel), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('the pattern recognises every import form', () => {
    for (const s of [
      "import x from 'highs'",
      'import type { Highs } from "highs"',
      "import u from 'highs?url'",
      "import w from 'highs/runtime?url'",
      "await import('highs')",
      "import 'highs'",
    ]) expect(HIGHS_IMPORT.test(s), s).toBe(true);
    expect(HIGHS_IMPORT.test("import x from 'highsish'")).toBe(false);
  });
});
