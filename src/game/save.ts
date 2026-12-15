// What survives a blackout: clams in the bank and the boat (and what's bolted to it).
export type Save = { bank: number; boat: 1 | 2 | 3; upgrades: string[]; runs: number; wins: number; bestZone: number; seenIntro: boolean; bestMs?: number };
const KEY = 'fishin-save-v1';

export function loadSave(): Save {
  const blank: Save = { bank: 0, boat: 1, upgrades: [], runs: 0, wins: 0, bestZone: 0, seenIntro: false };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...blank, ...JSON.parse(raw) };
  } catch { /* storage blocked */ }
  return blank;
}

export function writeSave(s: Save): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

export type BoatUpgrade = { id: string; name: string; icon: string; cost: number; desc: string; needs?: string };
export const BOAT_UPGRADES: BoatUpgrade[] = [
  { id: 'cooler', name: 'Bolted-On Cooler', icon: 'icons/cooler', cost: 40, desc: 'Start every run with 2 extra beers.' },
  { id: 'ashtray', name: 'Clamshell Ashtray', icon: 'icons/ashtray', cost: 40, desc: 'Start with 2 extra cigs. Smoke breaks cost 1 Guts instead of 2.' },
  { id: 'tackle', name: 'Tackle Box', icon: 'icons/lure-spoon', cost: 50, desc: 'Start every run with a random lure.' },
  { id: 'rack', name: 'Rod Rack', icon: 'icons/rod', cost: 70, desc: 'Your rod starts with a Bigger Bobber: hit ring +25%.' },
  { id: 'finder', name: 'Fish Finder', icon: 'icons/finder', cost: 60, desc: 'Fishing spots show exactly what is biting, and you get a third spot to pick from.' },
  { id: 'radio', name: 'Busted Radio', icon: 'icons/radio', cost: 80, desc: 'Start every run with a random band member.' },
  { id: 'boat2', name: 'Bass Boat', icon: 'icons/anchor', cost: 150, desc: 'A real aluminium boat. +8 max Guts every run.' },
  { id: 'boat3', name: 'Party Barge', icon: 'icons/bobber', cost: 300, desc: 'Pontoon, string lights, flamingo. Backup Fish rides along on every run.', needs: 'boat2' },
];
