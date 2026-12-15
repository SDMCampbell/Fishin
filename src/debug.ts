// Test hooks. Enabled with ?test in the URL; used by tools/playtest.cjs.
export const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const TEST = params.has('test');

export const debug = {
  /** 'perfect' | 'sloppy' | null: plays the rhythm game by itself. */
  autoplay: (params.get('autoplay') as 'perfect' | 'sloppy' | null) ?? null,
  /** Speeds up waits (bites, pauses). */
  fast: params.has('fast'),
  /** Pick fight moves automatically. */
  automove: params.has('automove'),
  /** Start the run in this zone (0-3). */
  zone: params.get('zone') ? Number(params.get('zone')) : 0,
  /** One catch per zone before the boss. */
  short: params.has('short'),
  seed: params.get('seed') ? Number(params.get('seed')) : null,
  /** Always roll a lake event between catches. */
  events: params.has('events'),
};

export function waitScale(ms: number): number {
  return debug.fast ? Math.min(ms, 60) : ms;
}

declare global {
  interface Window { __fishin?: Record<string, unknown> }
}

export function expose(name: string, value: unknown): void {
  if (!TEST) return;
  window.__fishin = window.__fishin || {};
  window.__fishin[name] = value;
}
