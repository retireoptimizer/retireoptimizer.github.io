import type { Engine } from '../optimizeEngine';

/** The engine the opt tier runs on (P5.2): `OPTIMIZER_ENGINE=v2 pnpm test:opt`. Default v1.
 *  Read through `import.meta.env`, which Vitest fills from the process environment. */
export const TEST_ENGINE: Engine = import.meta.env.OPTIMIZER_ENGINE === 'v2' ? 'v2' : 'v1';
