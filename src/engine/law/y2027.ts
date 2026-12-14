import type { LawEntry } from './types';

/** 2027 federal values. Only values verified against primary text go here, each with its citation
 *  (research track R, filled in P5 of the 2027 law-year plan). Never invent a value: a field left
 *  out is filled by the fallback (2026 indexed by FALLBACK_CPI with its statutory rounding) and
 *  marked estimated. */
export const y2027: LawEntry = {
  values: {},
  source: {},
};
