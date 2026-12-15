// Pure turn-based combat rules. No DOM: the UI plays back the returned events,
// and the balance simulator runs the same code.
import { CHART, ENEMIES, EnemyDef, EnemyMove, ITEMS, ItemId, Move, MOVES, StatusKind, WEAPONS } from './data';
import { between, Rng, rng as defaultRng, roll, weighted } from './rng';

export type Status = { kind: StatusKind; turns: number };

export type Player = {
  hp: number; maxHp: number;
  power: number; aim: number; tough: number;
  buzz: number; nerve: number; maxNerve: number;
  weapon: string;
  items: Record<ItemId, number>;
  clams: number;
  statuses: Status[];
  allies: string[];
  smokeCost: number;
};

export type Enemy = {
  def: EnemyDef; hp: number; maxHp: number; statuses: Status[]; type: EnemyDef['type'];
  phase: number; angry: boolean;
  /** The move it will use next turn, shown to the player. */
  intent: EnemyMove | null;
};

export type Hit = { hit: boolean; dmg: number; crit: boolean };
export type Ev =
  | { k: 'attack'; move: Move; hits: Hit[]; mult: number; total: number; status?: StatusKind }
  | { k: 'eattack'; move: EnemyMove; hits: Hit[]; total: number; debuff?: StatusKind; steal?: number; drain?: number }
  | { k: 'eheal'; move: EnemyMove; amount: number }
  | { k: 'brace'; nerve: number }
  | { k: 'counter'; dmg: number }
  | { k: 'ebuff'; move: EnemyMove; kind: StatusKind }
  | { k: 'esulk'; move: EnemyMove }
  | { k: 'tick'; who: 'enemy' | 'player'; kind: StatusKind; dmg: number }
  | { k: 'skip'; who: 'enemy' | 'player'; kind: StatusKind }
  | { k: 'stumble' }
  | { k: 'drink'; heal: number; buzz: number }
  | { k: 'smoke'; nerve: number; cost: number }
  | { k: 'talk'; gift: ItemId | null; success: boolean; reaction: 'liked' | 'hated' | 'meh' | 'none' }
  | { k: 'phase'; type: EnemyDef['type'] }
  | { k: 'ally'; who: string; action: 'poke' | 'tangle' | 'cheer' | 'heal' | 'slap' | 'miss'; amount: number }
  | { k: 'block'; who: string; move: EnemyMove };

export function newPlayer(): Player {
  return {
    hp: 40, maxHp: 40, power: 0, aim: 0, tough: 0,
    buzz: 0, nerve: 1, maxNerve: 3,
    weapon: 'fists',
    items: { beer: 2, cig: 2, worm: 99, clams: 0 },
    clams: 0,
    statuses: [], allies: [], smokeCost: 2,
  };
}

/** Global tuning knobs per enemy tier (junk, fish people, mutants, Earl). Set from tools/sim.ts runs. */
export const TIER_HP = [1, 1.2, 1.25, 1.1];
export const TIER_DMG = [1, 1.15, 1.2, 1.1];

export function newEnemy(key: string, scale = 1): Enemy {
  const def = ENEMIES[key];
  const hp = Math.round(def.hp * scale * TIER_HP[def.tier]);
  const e: Enemy = { def, hp, maxHp: hp, statuses: [], type: def.type, phase: 1, angry: false, intent: null };
  planEnemy(e);
  return e;
}

/** Pick (and telegraph) the enemy's next move. */
export function planEnemy(e: Enemy, r: Rng = defaultRng): void {
  const hpFrac = e.hp / e.maxHp;
  const options = e.def.moves.filter(m => {
    if (m.heal) return hpFrac < 0.6;
    if (m.buff) return !has(e.statuses, m.buff);
    return true;
  });
  e.intent = weighted(options.length ? options : e.def.moves, r);
}

/** Brace: take half damage from the next hit and steady your nerve. */
export function brace(p: Player): Ev[] {
  add(p.statuses, 'brace', 2); // survives the end-of-turn tick; cleared after the enemy acts
  const n = p.nerve < p.maxNerve ? 1 : 0;
  p.nerve += n;
  return [{ k: 'brace', nerve: n }];
}

export const has = (s: Status[], k: StatusKind) => s.some(x => x.kind === k);
function add(s: Status[], kind: StatusKind, turns: number): void {
  const e = s.find(x => x.kind === kind);
  if (e) e.turns = Math.max(e.turns, turns); else s.push({ kind, turns });
}
function tickDown(s: Status[]): void {
  for (const x of s) x.turns--;
  for (let i = s.length - 1; i >= 0; i--) if (s[i].turns <= 0) s.splice(i, 1);
}

export function weaponMoves(p: Player): Move[] {
  const list = WEAPONS[p.weapon].moves.map(id => MOVES[id]);
  if (p.weapon !== 'fists') list.unshift(MOVES.jab);
  if (p.items.cig > 0) list.push(MOVES.flick);
  return list;
}

export function buzzPower(p: Player): number { return Math.round((p.buzz / 100) * 5); }

/** Chance a move lands, 0..1, after buzz and debuffs. */
export function hitChance(p: Player, m: Move): number {
  let acc = m.acc + p.aim - (p.buzz / 100) * 0.4;
  if (has(p.statuses, 'soaked')) acc -= 0.15;
  if (has(p.statuses, 'blind')) acc -= 0.3;
  return Math.max(0.15, Math.min(0.99, acc));
}

export function typeMult(m: Move, e: Enemy): number { return CHART[m.type][e.type]; }

export function playerAttack(p: Player, e: Enemy, moveId: string, r: Rng = defaultRng): Ev[] {
  const m = MOVES[moveId];
  const out: Ev[] = [];
  p.nerve -= m.nerve;
  if (moveId === 'flick') p.items.cig--;
  const mult = typeMult(m, e);
  const hits: Hit[] = [];
  const def = e.def.def + (has(e.statuses, 'guard') ? 4 : 0);
  for (let i = 0; i < (m.hits ?? 1); i++) {
    const hit = roll(hitChance(p, m), r);
    const crit = hit && roll(0.08 + p.aim * 0.2, r);
    const base = (m.power + p.power + buzzPower(p)) * mult * between(0.9, 1.1, r) * (crit ? 1.5 : 1);
    const dmg = hit ? Math.max(1, Math.round(base) - def) : 0;
    hits.push({ hit, dmg, crit });
    e.hp = Math.max(0, e.hp - dmg);
    if (e.hp <= 0) break;
  }
  const total = hits.reduce((s, h) => s + h.dmg, 0);
  let status: StatusKind | undefined;
  if (m.status && total > 0 && e.hp > 0 && roll(m.status.chance, r)) { add(e.statuses, m.status.kind, m.status.turns); status = m.status.kind; }
  out.push({ k: 'attack', move: m, hits, mult, total, status });
  bossPhase(e, out);
  return out;
}

function bossPhase(e: Enemy, out: Ev[]): void {
  if (e.def.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.phase = 2;
    e.type = 'slimy';
    out.push({ k: 'phase', type: 'slimy' });
  }
}

export function drink(p: Player): Ev[] {
  p.items.beer--;
  const heal = Math.min(10, p.maxHp - p.hp);
  p.hp += heal;
  const before = p.buzz;
  p.buzz = Math.min(100, p.buzz + 25);
  return [{ k: 'drink', heal, buzz: p.buzz - before }];
}

export function smoke(p: Player): Ev[] {
  p.items.cig--;
  const before = p.nerve;
  p.nerve = Math.min(p.maxNerve, p.nerve + 2);
  const cost = Math.min(p.smokeCost, p.hp - 1);
  p.hp -= cost;
  return [{ k: 'smoke', nerve: p.nerve - before, cost }];
}

/** Odds that talking (with an optional gift) calms the fish down. */
export function talkChance(e: Enemy, gift: ItemId | null): { chance: number; reaction: 'liked' | 'hated' | 'meh' | 'none' } {
  const hpFrac = e.hp / e.maxHp;
  let score: number;
  let reaction: 'liked' | 'hated' | 'meh' | 'none';
  if (!gift) { score = 0.18; reaction = 'none'; }
  else if (e.def.likes.includes(gift)) { score = 1; reaction = 'liked'; }
  else if (e.def.hates.includes(gift)) { score = 0; reaction = 'hated'; }
  else { score = ITEMS[gift].giftValue * 0.6; reaction = 'meh'; }
  let chance = score * (1.08 - hpFrac * 0.78);
  if (e.def.boss) chance *= 0.45;
  if (e.angry) chance *= 0.5;
  return { chance: Math.max(0, Math.min(0.95, chance)), reaction };
}

export function talk(p: Player, e: Enemy, gift: ItemId | null, r: Rng = defaultRng): Ev[] {
  const { chance, reaction } = talkChance(e, gift);
  if (gift && gift !== 'worm') {
    if (gift === 'clams') p.clams = Math.max(0, p.clams - 5); else p.items[gift]--;
  }
  const success = roll(chance, r);
  if (reaction === 'hated') e.angry = true;
  return [{ k: 'talk', gift, success, reaction }];
}

/** Start-of-player-turn checks. Returns events and whether the player loses the turn. */
export function playerTurnStart(p: Player, r: Rng = defaultRng): { evs: Ev[]; skip: boolean } {
  const evs: Ev[] = [];
  let skip = false;
  for (const s of p.statuses) {
    if (s.kind === 'burn') { const dmg = Math.min(3, p.hp - 1); p.hp -= dmg; evs.push({ k: 'tick', who: 'player', kind: 'burn', dmg }); }
  }
  const stun = p.statuses.find(s => s.kind === 'stun' || s.kind === 'tangled');
  if (stun) { evs.push({ k: 'skip', who: 'player', kind: stun.kind }); skip = true; }
  else if (p.buzz >= 100 && roll(0.3, r)) { evs.push({ k: 'stumble' }); skip = true; }
  return { evs, skip };
}

/** End of the player's turn: buzz wears off, statuses tick down. */
export function playerTurnEnd(p: Player): void {
  p.buzz = Math.max(0, p.buzz - 6);
  tickDown(p.statuses);
}

export function enemyTurn(p: Player, e: Enemy, r: Rng = defaultRng): Ev[] {
  const out: Ev[] = [];
  for (const s of e.statuses) {
    if (s.kind === 'burn' || s.kind === 'bleed') {
      const dmg = s.kind === 'burn' ? 4 : 3;
      e.hp = Math.max(0, e.hp - dmg);
      out.push({ k: 'tick', who: 'enemy', kind: s.kind, dmg });
    }
  }
  if (e.hp <= 0) return out;
  bossPhase(e, out);
  const stun = e.statuses.find(s => s.kind === 'stun' || s.kind === 'tangled' || s.kind === 'charmed');
  if (stun) {
    out.push({ k: 'skip', who: 'enemy', kind: stun.kind });
    tickDown(e.statuses);
    return out;
  }
  const m = e.intent ?? e.def.moves[0];
  const done = () => { p.statuses = p.statuses.filter(s => s.kind !== 'brace'); planEnemy(e, r); tickDown(e.statuses); return out; };
  if (m.sulk) out.push({ k: 'esulk', move: m });
  else if (m.heal) {
    const amount = Math.min(m.heal, e.maxHp - e.hp);
    e.hp += amount;
    out.push({ k: 'eheal', move: m, amount });
  } else if (m.buff) {
    add(e.statuses, m.buff, m.buff === 'guard' ? 2 : 3);
    out.push({ k: 'ebuff', move: m, kind: m.buff });
  } else {
    const hits: Hit[] = [];
    const mul = TIER_DMG[e.def.tier] * (has(e.statuses, 'pumped') ? 1.5 : 1) * (e.angry ? 1.2 : 1) * (e.phase === 2 ? 1.15 : 1) * (has(p.statuses, 'brace') ? 0.4 : 1);
    if (p.allies.includes('backupfish') && roll(0.2, r)) {
      out.push({ k: 'block', who: 'backupfish', move: m });
      return done();
    }
    for (let i = 0; i < (m.hits ?? 1); i++) {
      const hit = roll(m.acc ?? 0.9, r);
      const crit = hit && roll(0.05, r);
      const dmg = hit ? Math.max(1, Math.round((m.power ?? 0) * mul * between(0.85, 1.15, r) * (crit ? 1.5 : 1)) - p.tough) : 0;
      hits.push({ hit, dmg, crit });
      p.hp = Math.max(0, p.hp - dmg);
      if (p.hp <= 0) break;
    }
    const total = hits.reduce((s, h) => s + h.dmg, 0);
    const ev: Ev = { k: 'eattack', move: m, hits, total };
    if (total > 0 && m.debuff) { add(p.statuses, m.debuff, m.debuffTurns ?? 2); ev.debuff = m.debuff; }
    if (total > 0 && m.stealClams) { const s = Math.min(p.clams, m.stealClams); p.clams -= s; ev.steal = s; }
    if (total > 0 && m.drainNerve) { const d = Math.min(p.nerve, m.drainNerve); p.nerve -= d; ev.drain = d; }
    out.push(ev);
    if (has(p.statuses, 'brace') && p.hp > 0) {
      // braced: you eat the hit and swing back
      const dmg = Math.round(5 + p.power + buzzPower(p));
      e.hp = Math.max(0, e.hp - dmg);
      out.push({ k: 'counter', dmg });
    }
  }
  return done();
}

export const ALLY_INFO: Record<string, { name: string; desc: string }> = {
  backupfish: { name: 'Backup Fish', desc: 'Pokes the enemy every turn and sometimes takes a hit for you.' },
  netdancer: { name: 'The Net Dancer', desc: 'Dances every turn. Sometimes tangles the fish in her nets (it loses a turn), sometimes fires you up (+1 Nerve).' },
  mermaid: { name: 'The Mermaid', desc: 'Heals 3 Guts every turn and tail-slaps every third turn.' },
};

/** Allies act after the player, before the enemy. */
export function allyTurn(p: Player, e: Enemy, turn: number, r: Rng = defaultRng): Ev[] {
  const out: Ev[] = [];
  for (const a of p.allies) {
    if (e.hp <= 0) break;
    if (a === 'backupfish') {
      if (roll(0.65, r)) { const d = 2 + Math.floor(turn / 3); e.hp = Math.max(0, e.hp - d); out.push({ k: 'ally', who: a, action: 'poke', amount: d }); }
      else out.push({ k: 'ally', who: a, action: 'miss', amount: 0 });
    } else if (a === 'netdancer') {
      if (!has(e.statuses, 'tangled') && roll(0.3, r)) { add(e.statuses, 'tangled', 1); out.push({ k: 'ally', who: a, action: 'tangle', amount: 0 }); }
      else if (p.nerve < p.maxNerve && roll(0.4, r)) { p.nerve++; out.push({ k: 'ally', who: a, action: 'cheer', amount: 1 }); }
    } else if (a === 'mermaid') {
      const h = Math.min(3, p.maxHp - p.hp);
      if (h > 0) { p.hp += h; out.push({ k: 'ally', who: a, action: 'heal', amount: h }); }
      if (turn % 3 === 2) { const d = 9; e.hp = Math.max(0, e.hp - d); out.push({ k: 'ally', who: a, action: 'slap', amount: d }); }
    }
  }
  return out;
}

/** After a fight you catch your breath and eat half a sandwich from the cooler. */
export function breather(p: Player): number {
  const h = Math.min(p.maxHp - p.hp, Math.max(4, Math.round(p.maxHp * 0.15)));
  p.hp += h;
  p.buzz = Math.max(0, p.buzz - 30);
  return h;
}

/** Apply the reel result to the start of a fight. */
export function reelBonus(e: Enemy, score: number, snapped: boolean, fiddle = false): 'perfect' | 'good' | 'ok' | 'sloppy' {
  if (snapped || score < 0.35) return 'sloppy';
  if (score >= 0.9) { e.hp = Math.round(e.hp * (fiddle ? 0.7 : 0.85)); add(e.statuses, 'stun', 1); return 'perfect'; }
  if (score >= 0.6) { e.hp = Math.round(e.hp * 0.92); return 'good'; }
  return 'ok';
}
