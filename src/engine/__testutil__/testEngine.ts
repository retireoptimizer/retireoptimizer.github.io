import type { Engine } from '../optimizeEngine';

/** The engine the opt tier runs on (P5.2): default v2, the engine the app ships (P7.3a);
 *  `OPTIMIZER_ENGINE=v1 pnpm test:opt` runs it on v1 (`pnpm test:opt:engines` runs both).
 *  Read through `import.meta.env`, which Vitest fills from the process environment. */
export const TEST_ENGINE: Engine = import.meta.env.OPTIMIZER_ENGINE === 'v1' ? 'v1' : 'v2';

/** v2 runs in process in tests (no seed pool) and ~2–2.7× slower than alone under opt-tier load. */
const V2_TIMEOUT_SCALE = 2.5;

/** A test timeout written for v1, scaled for `TEST_ENGINE`: `ms` on v1, 2.5 × `ms` on v2 (P5.2). */
export const engineTimeout = (ms: number): number => (TEST_ENGINE === 'v2' ? ms * V2_TIMEOUT_SCALE : ms);
