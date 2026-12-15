// The lake is split into zones that get nastier the further out you go.
import type { Zone } from '../ui/scene';
import { FISHFOLK, JUNK, MUTANTS } from './data';

export type ZoneDef = { id: Zone; name: string; blurb: string; pool: string[]; boss: string; bossScale: number; bossName: string; tier: number; catches: number };

export const ZONES: ZoneDef[] = [
  { id: 'gold', name: 'The Golden Shallows', blurb: 'Junk, mostly. Angry junk.', pool: JUNK, boss: 'starfish', bossScale: 2.2, bossName: 'Five-Point Frank, Reef Boss', tier: 0, catches: 4 },
  { id: 'dusk', name: 'The Dusk Reeds', blurb: 'The fish here have jobs. And mouths.', pool: FISHFOLK, boss: 'catfish', bossScale: 1.6, bossName: 'Big Mudflap, Union Rep', tier: 1, catches: 4 },
  { id: 'toxic', name: 'The Toxic Deep', blurb: 'Something leaked. A lot of something.', pool: MUTANTS, boss: 'shark', bossScale: 1.45, bossName: 'Chad, Gym Owner', tier: 2, catches: 4 },
  { id: 'toxic', name: "Earl's Hole", blurb: 'The deepest, darkest, grumpiest water.', pool: [], boss: 'earl', bossScale: 1, bossName: 'One-Eyed Earl, King of the Lake', tier: 2, catches: 0 },
];

/** Enemy HP scale for the n-th catch in a zone. */
export const catchScale = (n: number) => 1 + n * 0.1;
