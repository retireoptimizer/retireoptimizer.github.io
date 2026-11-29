/** The in-app engine switch (redesign-plan §9.1, P6.1): `?optimizer=v1|v2` in the URL picks the
 *  optimizer engine for the app's runs. Not persisted, not in the plan, not in `optimizerKey`;
 *  honoured only in dev or a release-candidate build (`VITE_RELEASE_CANDIDATE=1 pnpm build`).
 *  The routes are hash routes, so the parameter is read from the search part and from a query
 *  inside the hash (`/#/inputs?optimizer=v2`); the search part wins. */
import type { Engine } from './optimizeEngine';

export interface EngineSwitchEnv { DEV?: boolean; VITE_RELEASE_CANDIDATE?: string }

export function engineSwitchEnabled(env: EngineSwitchEnv): boolean {
  return env.DEV === true || env.VITE_RELEASE_CANDIDATE === '1';
}

/** The engine named by `optimizer=` in `href`, or undefined (absent or not v1 / v2). */
export function parseEngineParam(href: string): Engine | undefined {
  const url = new URL(href, 'http://localhost/');
  const hashQuery = url.hash.includes('?') ? url.hash.slice(url.hash.indexOf('?')) : '';
  for (const q of [url.search, hashQuery]) {
    const v = new URLSearchParams(q).get('optimizer');
    if (v === 'v1' || v === 'v2') return v;
  }
  return undefined;
}

/** The engine for this page's optimizer runs, or undefined (the default engine). */
export function engineOverride(
  env: EngineSwitchEnv = import.meta.env,
  href: string | undefined = globalThis.location?.href,
): Engine | undefined {
  return href && engineSwitchEnabled(env) ? parseEngineParam(href) : undefined;
}
