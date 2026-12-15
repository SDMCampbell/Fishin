// Post-fight reward cards.
import { INSTRUMENTS, LURES, WEAPONS } from './data';
import { ALLY_INFO } from './combat';
import { Run } from './run';
import { pick, rng, shuffle, weighted } from './rng';

export type Rarity = 'common' | 'rare' | 'epic';
export type Reward = {
  id: string; kind: 'weapon' | 'stat' | 'item' | 'rod' | 'heal' | 'lure' | 'instrument' | 'ally';
  name: string; desc: string; art: string; rarity: Rarity; weight: number;
  ok?: (r: Run) => boolean; apply: (r: Run) => void; once?: boolean;
};

const stat = (id: string, name: string, desc: string, art: string, apply: (r: Run) => void, weight = 1, rarity: Rarity = 'common', ok?: (r: Run) => boolean): Reward =>
  ({ id, kind: 'stat', name, desc, art, rarity, weight, apply, ok });

export const REWARDS: Reward[] = [
  stat('guts', 'Thick Skin', '+6 max Guts, and heal 6.', 'icons/guts', r => { r.player.maxHp += 6; r.player.hp += 6; }, 1.2),
  stat('power', 'Forearm Day', '+1 Power on every hit.', 'icons/power', r => { r.player.power += 1; }),
  stat('aim', 'Squint', '+7% aim. Helps when drunk.', 'icons/aim', r => { r.player.aim += 0.07; }),
  stat('tough', 'Pot Helmet', 'Take 1 less damage from every hit.', 'icons/tough', r => { r.player.tough += 1; }, 0.8, 'rare'),
  stat('nerve', 'Iron Lungs', '+1 max Nerve, and fill it up.', 'icons/ashtray', r => { r.player.maxNerve += 1; r.player.nerve = r.player.maxNerve; }, 0.6, 'rare', r => r.player.maxNerve < 6),
  { id: 'sixpack', kind: 'item', name: 'Six-Pack', desc: '+3 beers.', art: 'icons/beer', rarity: 'common', weight: 1.1, apply: r => { r.player.items.beer += 3; } },
  { id: 'carton', kind: 'item', name: 'Gas Station Cigs', desc: '+3 cigs and +1 Nerve.', art: 'icons/cigs', rarity: 'common', weight: 1, apply: r => { r.player.items.cig += 3; r.player.nerve = Math.min(r.player.maxNerve, r.player.nerve + 1); } },
  { id: 'clams', kind: 'item', name: 'Sunken Wallet', desc: '+15 clams.', art: 'icons/clam', rarity: 'common', weight: 0.8, apply: r => { r.player.clams += 15; } },
  { id: 'nap', kind: 'heal', name: 'Nap in the Boat', desc: 'Heal half your max Guts. Sober up.', art: 'icons/anchor', rarity: 'common', weight: 1, ok: r => r.player.hp < r.player.maxHp * 0.8, apply: r => { r.player.hp = Math.min(r.player.maxHp, r.player.hp + Math.ceil(r.player.maxHp / 2)); r.player.buzz = 0; } },
  { id: 'ring', kind: 'rod', name: 'Bigger Bobber', desc: 'The banjo hit ring gets 25% bigger. Easier reeling.', art: 'icons/bobber', rarity: 'rare', weight: 0.8, ok: r => r.rodWindow < 2, apply: r => { r.rodWindow += 0.25; } },
  { id: 'rod', kind: 'rod', name: 'Graphite Rod', desc: 'Hit ring +15% and +1 Power.', art: 'icons/rod', rarity: 'rare', weight: 0.6, once: true, apply: r => { r.rodWindow += 0.15; r.player.power += 1; } },
];

export const LURE_REWARDS: Reward[] = Object.values(LURES).map(l => ({
  id: `l-${l.id}`, kind: 'lure' as const, name: l.name, desc: l.desc, art: `icons/${l.icon}`, rarity: 'common' as Rarity, weight: 0.7,
  ok: (r: Run) => r.lure?.id !== l.id,
  apply: (r: Run) => { r.lure = { id: l.id, casts: l.casts }; },
}));

export const INSTRUMENT_REWARDS: Reward[] = INSTRUMENTS.map(i => ({
  id: `i-${i.id}`, kind: 'instrument' as const, name: i.name, desc: i.desc, art: `icons/${i.icon}`, rarity: 'rare' as Rarity, weight: 0.75,
  ok: (r: Run) => !r.instruments.includes(i.id),
  apply: (r: Run) => { r.instruments.push(i.id); },
}));

export const ALLY_REWARDS: Reward[] = Object.entries(ALLY_INFO).map(([id, a]) => ({
  id: `a-${id}`, kind: 'ally' as const, name: a.name, desc: a.desc, art: `allies/${id}`, rarity: 'epic' as Rarity, weight: 0.55,
  ok: (r: Run) => !r.player.allies.includes(id) && r.player.allies.length < 2 && (id === 'backupfish' || r.zone >= 1),
  apply: (r: Run) => { r.player.allies.push(id); },
}));

export function weaponRewards(r: Run): Reward[] {
  const cur = WEAPONS[r.player.weapon].rank;
  const maxRank = r.zone * 2 + 2;
  return Object.values(WEAPONS).filter(w => w.rank > cur && w.rank <= maxRank).map(w => ({
    id: `w-${w.id}`, kind: 'weapon' as const, name: w.name, desc: w.blurb, art: `arms/${w.arm}`,
    rarity: (w.rank >= 5 ? 'epic' : w.rank >= 3 ? 'rare' : 'common') as Rarity, weight: 1.4,
    apply: (run: Run) => { run.player.weapon = w.id; },
  }));
}

/** Three different reward cards. At most one weapon. */
export function rollRewards(r: Run, n = 3): Reward[] {
  const pool = [...REWARDS, ...LURE_REWARDS, ...INSTRUMENT_REWARDS, ...ALLY_REWARDS].filter(x => (!x.ok || x.ok(r)) && !(x.once && r.taken.includes(x.id)));
  const out: Reward[] = [];
  const weapons = weaponRewards(r);
  if (weapons.length && rng() < 0.75) out.push(pick(weapons));
  const rest = shuffle([...pool]);
  while (out.length < n && rest.length) {
    const x = weighted(rest);
    rest.splice(rest.indexOf(x), 1);
    out.push(x);
  }
  return shuffle(out);
}
