// Mid-run checkpoint: saved at the start of every catch, so closing the tab
// (or a phone call) doesn't throw away a run. Resuming restarts that catch.
import type { Run } from './run';

const KEY = 'fishin-run-v1';

export function saveRun(run: Run): void {
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, at: Date.now(), run })); } catch { /* storage full or blocked */ }
}

export function loadRun(): Run | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d?.v !== 1 || !d.run?.player || typeof d.run.zone !== 'number') return null;
    const r = d.run as Run;
    r.events ??= []; r.ms ??= 0; r.taken ??= []; r.instruments ??= [];
    return r;
  } catch { return null; }
}

export function clearRun(): void {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
