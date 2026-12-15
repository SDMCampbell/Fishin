// Where to fish next: each spot hints at what lives there.
import { ENEMIES, EnemyType, LURES } from './data';
import { pick, rng, shuffle } from './rng';
import { Run } from './run';

export type Spot =
  | { kind: 'fish'; name: string; blurb: string; type: EnemyType; pool: string[]; key: string; bonus: 'clams' | 'lure' | 'beer' | null }
  | { kind: 'shop'; name: string; blurb: string };

const NAMES: Record<EnemyType, [string, string][]> = {
  crunchy: [['Rocky Point', 'Shells and boulders. Crunchy things.'], ['Old Pier Pilings', 'Barnacles everywhere. Crunchy.']],
  squishy: [['Weedy Cove', 'Soft, squishy things hide in the weeds.'], ['Lily Pad Flats', 'Something squishy under the pads.']],
  slimy: [['Muddy Bank', 'Slimy things wallow here.'], ['Drainage Pipe', 'It is slimy. Everything is slimy.']],
};

export function rollSpots(run: Run, pool: string[], withShop: boolean): Spot[] {
  const byType = new Map<EnemyType, string[]>();
  for (const k of pool) { const t = ENEMIES[k].type; byType.set(t, [...(byType.get(t) ?? []), k]); }
  const types = shuffle([...byType.keys()]);
  const n = run.finder ? 3 : 2;
  const out: Spot[] = [];
  for (const t of types.slice(0, n)) {
    const [name, blurb] = pick(NAMES[t]);
    const p = byType.get(t)!;
    const r = rng();
    out.push({ kind: 'fish', name, blurb, type: t, pool: p, key: pick(p), bonus: r < 0.2 ? 'clams' : r < 0.32 ? 'lure' : r < 0.44 ? 'beer' : null });
  }
  if (withShop) out.push({ kind: 'shop', name: 'Bait Shop Dock', blurb: 'Spend clams on beer, cigs, lures and a nap.' });
  return out;
}

export type ShopItem = { id: string; name: string; icon: string; cost: number; desc: string; buy: (r: Run) => void; ok?: (r: Run) => boolean };
export const SHOP: ShopItem[] = [
  { id: 'beer', name: 'Cold Beer', icon: 'beer', cost: 6, desc: '+1 beer', buy: r => { r.player.items.beer++; } },
  { id: 'cig', name: 'Loose Cigs', icon: 'cigs', cost: 6, desc: '+2 cigs', buy: r => { r.player.items.cig += 2; } },
  { id: 'lure', name: 'Mystery Lure', icon: 'lure-spoon', cost: 14, desc: 'A random lure', buy: r => { const l = pick(Object.values(LURES)); r.lure = { id: l.id, casts: l.casts }; } },
  { id: 'nap', name: 'Nap on the Dock', icon: 'anchor', cost: 12, desc: 'Heal 60% of max Guts', buy: r => { r.player.hp = Math.min(r.player.maxHp, r.player.hp + Math.ceil(r.player.maxHp * 0.6)); r.player.buzz = 0; }, ok: r => r.player.hp < r.player.maxHp },
];

/** Applies a fishing spot's bonus; returns a short label for the pop-up. */
export function applySpotBonus(run: Run, s: Spot): string | null {
  if (s.kind !== 'fish' || !s.bonus) return null;
  if (s.bonus === 'clams') { run.player.clams += 8; return '+8 clams'; }
  if (s.bonus === 'beer') { run.player.items.beer++; return '+1 beer'; }
  const l = Object.values(LURES)[Math.floor(rng() * 4)];
  run.lure = { id: l.id, casts: l.casts };
  return `Found a ${l.name}`;
}

