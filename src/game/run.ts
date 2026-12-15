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
};

export function newRun(): Run {
  return { player: newPlayer(), zone: 0, fightInZone: 0, rodWindow: 1, lure: null, instruments: [], caught: 0, talked: 0, taken: [] };
}
