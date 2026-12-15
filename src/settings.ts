// Player settings: volumes, rhythm timing offset, reduced motion, buzz (haptics).
export type Settings = { music: number; sfx: number; offsetMs: number; reduceMotion: boolean; haptics: boolean };

const KEY = 'fishin-settings-v1';
const defaults = (): Settings => ({
  music: 0.8, sfx: 1, offsetMs: 0,
  reduceMotion: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  haptics: true,
});

export const settings: Settings = (() => {
  try { return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return defaults(); }
})();

const listeners: (() => void)[] = [];
export function onSettings(f: () => void): void { listeners.push(f); f(); }
export function saveSettings(): void {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* ignore */ }
  listeners.forEach(f => f());
}
