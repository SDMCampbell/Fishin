// One run: a day on the lake. Everything here resets when you black out.
import type { Layer } from '../audio/banjo';
import { newPlayer, Player } from './combat';

export type Run = {
  player: Player;
  zone: number;           // 0 gold shallows, 1 dusk reeds, 2 toxic deep, 3 Earl
  fightInZone: number;
  rodWindow: number;      // banjo hit-window multiplier
  lure: { id: string; casts: number } | null;
  instruments: Layer[];
  caught: number;
  talked: number;
  taken: string[];        // reward ids taken (for one-offs)
  finder: boolean;
  shopUsed: boolean;
  events: string[];
  ms: number;             // time on the water (survives save/resume)
};

export function newRun(): Run {
  return { player: newPlayer(), zone: 0, fightInZone: 0, rodWindow: 1, lure: null, instruments: [], caught: 0, talked: 0, taken: [], finder: false, shopUsed: false, events: [], ms: 0 };
}

import { INSTRUMENTS, LURES } from './data';
import { pick } from './rng';
import type { Save } from './save';

/** Boat upgrades that carry over between runs. */
export function applyUpgrades(run: Run, save: Save): void {
  const u = new Set(save.upgrades);
  const p = run.player;
  if (u.has('cooler')) p.items.beer += 2;
  if (u.has('ashtray')) { p.items.cig += 2; p.smokeCost = 1; }
  if (u.has('tackle')) { const l = pick(Object.values(LURES)); run.lure = { id: l.id, casts: l.casts }; }
  if (u.has('rack')) run.rodWindow += 0.25;
  if (u.has('radio')) run.instruments.push(pick(INSTRUMENTS).id);
  if (u.has('boat2')) { p.maxHp += 8; p.hp += 8; }
  if (u.has('boat3')) p.allies.push('backupfish');
  if (u.has('finder')) run.finder = true;
}
