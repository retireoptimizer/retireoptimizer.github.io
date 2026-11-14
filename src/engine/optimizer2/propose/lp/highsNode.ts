/** Node loader for tests and the scorecard. Never imported by app code: the dynamic `import`
 *  would pull the HiGHS glue into the worker bundle (`scripts/checkBundle.mjs` fails if it does).
 *  In Node the package's ESM build locates `highs.wasm` next to itself. */
import type { HighsLoader } from './solve';

export const nodeHighsLoader: HighsLoader = async () => {
  const { default: highsLoader } = await import('highs');
  return highsLoader();
};
