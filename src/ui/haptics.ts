// Tiny vibration patterns for a tap-only phone game. Honors the Vibration setting.
import { settings } from '../settings';

const P = {
  tap: 8, perfect: 12, miss: [25, 30, 25], bite: [30, 50, 30], snap: [60, 40, 120],
  hit: 18, heavy: 45, hurt: [35, 25, 35], ko: [30, 40, 30, 40, 120], win: [20, 30, 20, 30, 20, 30, 80],
} as const;

let last = 0;
export function buzz(kind: keyof typeof P): void {
  if (!settings.haptics || typeof navigator.vibrate !== 'function') return;
  const now = performance.now();
  if (kind === 'tap' || kind === 'perfect') { if (now - last < 60) return; }
  last = now;
  try { navigator.vibrate(P[kind] as number | number[]); } catch { /* blocked */ }
}
