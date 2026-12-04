import { describe, expect, it } from 'vitest';
import { engineOverride, engineSwitchEnabled, parseEngineParam } from './engineOverride';

describe('parseEngineParam', () => {
  it.each([
    ['http://localhost:5173/?optimizer=v2#/inputs', 'v2'],
    ['http://localhost:5173/?optimizer=v1', 'v1'],
    ['http://localhost:5173/#/inputs?optimizer=v2', 'v2'],
    ['http://localhost:5173/?optimizer=v1#/inputs?optimizer=v2', 'v1'],
    ['http://localhost:5173/?x=1&optimizer=v2', 'v2'],
  ])('%s → %s', (href, engine) => {
    expect(parseEngineParam(href)).toBe(engine);
  });

  it.each([
    'http://localhost:5173/#/inputs',
    'http://localhost:5173/?optimizer=v3',
    'http://localhost:5173/?optimizer=V2',
    'http://localhost:5173/?optimizer=',
    'http://localhost:5173/?engine=v2',
  ])('%s → undefined', (href) => {
    expect(parseEngineParam(href)).toBeUndefined();
  });
});

describe('engineSwitchEnabled', () => {
  it('dev or a release-candidate build only', () => {
    expect(engineSwitchEnabled({ DEV: true })).toBe(true);
    expect(engineSwitchEnabled({ DEV: false, VITE_RELEASE_CANDIDATE: '1' })).toBe(true);
    expect(engineSwitchEnabled({ DEV: false })).toBe(false);
    expect(engineSwitchEnabled({ DEV: false, VITE_RELEASE_CANDIDATE: '0' })).toBe(false);
    expect(engineSwitchEnabled({ DEV: false, VITE_RELEASE_CANDIDATE: 'true' })).toBe(false);
  });
});

describe('engineOverride', () => {
  const href = 'http://localhost:5173/?optimizer=v2#/inputs';
  it('honoured when enabled, ignored in a production build', () => {
    expect(engineOverride({ DEV: true }, href)).toBe('v2');
    expect(engineOverride({ DEV: false, VITE_RELEASE_CANDIDATE: '1' }, href)).toBe('v2');
    expect(engineOverride({ DEV: false }, href)).toBeUndefined();
  });

  it('no location (worker, Node) → undefined', () => {
    expect(engineOverride({ DEV: true }, undefined)).toBeUndefined();
  });
});
