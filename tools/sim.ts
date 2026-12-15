// Headless balance simulator: plays full runs with the real combat rules.
// Build+run: npx esbuild tools/sim.ts --bundle --platform=node --outfile=/tmp/sim.cjs && node /tmp/sim.cjs [runs] [skill]
import {
  allyTurn, breather, drink, enemyTurn, hitChance, newEnemy, Player, playerAttack, playerTurnEnd, playerTurnStart,
  reelBonus, smoke, brace, talk, talkChance, typeMult, weaponMoves, Enemy, buzzPower,
} from '../src/game/combat';
import { ItemId, WEAPONS } from '../src/game/data';
import { rollRewards } from '../src/game/rewards';
import { mulberry32, pick, setRng, rng } from '../src/game/rng';
import { newRun, Run } from '../src/game/run';
import { catchScale, ZONES } from '../src/game/zones';
import { applySpotBonus, rollSpots, SHOP } from '../src/game/spots';
import { MOVES, CHART } from '../src/game/data';
import { applyUpgrades } from '../src/game/run';
import { BOAT_UPGRADES } from '../src/game/save';
import { rollEvent } from '../src/game/events';

const RUNS = Number(process.argv[2] ?? 400);
const SKILL = Number(process.argv[3] ?? 0.75);
const VERBOSE = process.argv.includes('-v');
const BOAT = (process.argv.find(a => a.startsWith('--boat=')) ?? '--boat=').slice(7);
const UPGRADES = BOAT === 'all' ? BOAT_UPGRADES.map(u => u.id) : BOAT ? BOAT.split(',') : [];

function gauss(): number { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

function expected(p: Player, e: Enemy, id: string): number {
  const m = weaponMoves(p).find(x => x.id === id)!;
  return (m.power + p.power + buzzPower(p)) * typeMult(m, e) * hitChance(p, m) * (m.hits ?? 1);
}

type Choice = { kind: 'move'; id: string } | { kind: 'drink' } | { kind: 'smoke' } | { kind: 'brace' } | { kind: 'talk'; gift: ItemId | null };
const USE_BRACE = process.argv.includes('--brace');
let lastBrace = false;
function decide(p: Player, e: Enemy): Choice {
  if (p.hp < p.maxHp * 0.38 && p.items.beer > 0 && p.buzz < 80) return { kind: 'drink' };
  if (USE_BRACE && !lastBrace && e.intent?.power && e.intent.power * (e.intent.hits ?? 1) >= 11 && p.hp < p.maxHp * 0.6) return { kind: 'brace' };
  if (!e.def.boss && e.hp < e.maxHp * 0.4) {
    for (const g of ['beer', 'cig', 'clams', 'worm'] as ItemId[]) {
      const have = g === 'clams' ? p.clams >= 5 : g === 'worm' || p.items[g] > 0;
      if (have && talkChance(e, g).chance > 0.6) return { kind: 'talk', gift: g };
    }
  }
  const moves = weaponMoves(p).filter(m => m.nerve <= p.nerve && (m.id !== 'flick' || p.items.cig > 0));
  moves.sort((a, b) => expected(p, e, b.id) - expected(p, e, a.id));
  const best = moves[0];
  const all = weaponMoves(p).sort((a, b) => expected(p, e, b.id) - expected(p, e, a.id));
  if (all[0].nerve > p.nerve && p.items.cig > 0 && p.hp > 10 && expected(p, e, all[0].id) > 1.6 * expected(p, e, best.id) && e.hp > expected(p, e, best.id) * 2) return { kind: 'smoke' };
  return { kind: 'move', id: best.id };
}

type FightLog = { zone: number; boss: boolean; turns: number; result: string; hpIn: number; hpOut: number; key: string };

function fight(run: Run, key: string, scale: number, reelScore: number, lure: string | null, fiddle: boolean): FightLog {
  const p = run.player;
  const e = newEnemy(key, scale * (lure === 'stink' ? 1.2 : 1));
  if (lure === 'glow') e.statuses.push({ kind: 'stun', turns: 1 });
  if (lure === 'hot') e.statuses.push({ kind: 'burn', turns: 3 });
  const hpIn = p.hp;
  const bonus = reelBonus(e, reelScore, reelScore < 0.2, fiddle);
  let enemyFirst = bonus === 'sloppy';
  let turns = 0;
  for (let guard = 0; guard < 80; guard++) {
    if (!enemyFirst) {
      turns++;
      const st = playerTurnStart(p);
      if (p.hp <= 0) return { zone: run.zone, boss: !!e.def.boss || scale > 1.4, turns, result: 'lose', hpIn, hpOut: 0, key };
      if (!st.skip) {
        const c = decide(p, e);
        lastBrace = c.kind === 'brace';
        const evs = c.kind === 'move' ? playerAttack(p, e, c.id) : c.kind === 'drink' ? drink(p) : c.kind === 'smoke' ? smoke(p) : c.kind === 'brace' ? brace(p) : talk(p, e, c.gift);
        if (evs.some(x => x.k === 'talk' && x.success)) { playerTurnEnd(p); return { zone: run.zone, boss: scale > 1.4, turns, result: 'calm', hpIn, hpOut: p.hp, key }; }
      }
      playerTurnEnd(p);
      if (e.hp <= 0) break;
      allyTurn(p, e, turns - 1);
      if (e.hp <= 0) break;
    }
    enemyFirst = false;
    enemyTurn(p, e);
    if (e.hp <= 0) break;
    if (p.hp <= 0) return { zone: run.zone, boss: scale > 1.4, turns, result: 'lose', hpIn, hpOut: 0, key };
  }
  const d = e.def;
  p.clams += Math.round((d.clams[0] + d.clams[1]) / 2 * (lure === 'spoon' ? 1.6 : 1));
  return { zone: run.zone, boss: scale > 1.4, turns, result: 'win', hpIn, hpOut: p.hp, key };
}

function pickReward(run: Run, n: number): string {
  const cards = rollRewards(run, n);
  const p = run.player;
  const score = (c: (typeof cards)[number]) =>
    c.kind === 'weapon' ? 10 : c.kind === 'ally' ? 9 : c.kind === 'heal' && p.hp < p.maxHp * 0.5 ? 8 :
    c.id === 'guts' ? 6 : c.id === 'power' ? 6 : c.id === 'tough' ? 6.5 : c.kind === 'instrument' ? 5 : c.kind === 'lure' ? 4 :
    c.id === 'sixpack' && p.items.beer < 2 ? 5.5 : 3;
  const best = cards.sort((a, b) => score(b) - score(a))[0];
  best.apply(run);
  run.taken.push(best.id);
  return best.id;
}

function simRun(seed: number) {
  setRng(mulberry32(seed));
  const run = newRun();
  const p = run.player;
  applyUpgrades(run, { bank: 0, boat: 1, upgrades: UPGRADES, runs: 1, wins: 0, bestZone: 0, seenIntro: true });
  let events = 0;
  const logs: FightLog[] = [];
  let seconds = 0;
  for (run.zone = 0; run.zone < ZONES.length; run.zone++) {
    const z = ZONES[run.zone];
    seconds += 4;
    for (run.fightInZone = 0; run.fightInZone <= z.catches; run.fightInZone++) {
      const boss = run.fightInZone === z.catches;
      let key = boss ? z.boss : pick(z.pool);
      if (run.fightInZone === 0) run.shopUsed = false;
      if (!boss) {
        const spots = rollSpots(run, z.pool, !run.shopUsed && run.fightInZone > 0);
        const shop = spots.find(s => s.kind === 'shop');
        if (shop && p.clams >= 12 && p.hp < p.maxHp * 0.6) {
          run.shopUsed = true;
          for (const it of [SHOP[3], SHOP[0], SHOP[0], SHOP[1]]) if (p.clams >= it.cost && (!it.ok || it.ok(run))) { p.clams -= it.cost; it.buy(run); }
          seconds += 15;
        }
        const fishSpots = spots.filter(s => s.kind === 'fish') as Extract<(typeof spots)[number], { kind: 'fish' }>[];
        const val = (t: string) => Math.max(...WEAPONS[p.weapon].moves.map(m => CHART[MOVES[m].type][t as 'crunchy']));
        fishSpots.sort((a, b) => val(b.type) - val(a.type));
        key = fishSpots[0].key;
        applySpotBonus(run, fishSpots[0]);
        seconds += 4;
      }
      const inst = new Set(run.instruments);
      const tier = boss ? Math.min(2, z.tier + 1) : z.tier;
      const bpm = 96 + tier * 14;
      const exchanges = boss ? 4 : 3;
      seconds += 9 + (1 + exchanges * 2) * 4 * 60 / bpm + 3;
      const windowBonus = (run.rodWindow * (inst.has('washboard') ? 1.15 : 1) - 1) * 0.15;
      const score = Math.max(0, Math.min(1, SKILL + windowBonus + gauss() * 0.13));
      const perfects = Math.round(score * score * 14);
      if (inst.has('jug')) p.hp = Math.min(p.maxHp, p.hp + Math.min(8, perfects));
      if (inst.has('harmonica')) p.nerve = Math.min(p.maxNerve, p.nerve + Math.floor(perfects / 4));
      const lure = run.lure?.id ?? null;
      if (run.lure && --run.lure.casts <= 0) run.lure = null;
      const log = fight(run, key, boss ? z.bossScale : catchScale(run.fightInZone), score, lure, inst.has('fiddle'));
      log.boss = boss;
      logs.push(log);
      seconds += 6 + log.turns * 12;
      if (log.result === 'lose') return { won: false, logs, seconds, run, events };
      if (run.zone === ZONES.length - 1) return { won: true, logs, seconds, run, events };
      breather(p);
      pickReward(run, lure === 'stink' ? 4 : 3);
      seconds += 6;
      const ev = run.fightInZone < z.catches - 1 ? rollEvent(run, run.events) : null;
      if (ev) { run.events.push(ev.id); const ok = ev.choices.filter(c => !c.ok || c.ok(run)); pick(ok).result(run); events++; seconds += 8; }
    }
  }
  return { won: true, logs, seconds, run, events };
}

const res = Array.from({ length: RUNS }, (_, i) => simRun(1000 + i));
const won = res.filter(r => r.won);
console.log(`boat=[${UPGRADES.join(',')}] avg events ${(res.reduce((s, r) => s + (r.events ?? 0), 0) / RUNS).toFixed(1)}`);
console.log(`runs=${RUNS} skill=${SKILL}  win rate ${(100 * won.length / RUNS).toFixed(1)}%`);
console.log(`avg run length: all ${(res.reduce((s, r) => s + r.seconds, 0) / RUNS / 60).toFixed(1)} min, wins ${(won.reduce((s, r) => s + r.seconds, 0) / Math.max(1, won.length) / 60).toFixed(1)} min`);
const deaths: Record<string, number> = {};
for (const r of res) if (!r.won) { const l = r.logs[r.logs.length - 1]; const k = `z${l.zone}${l.boss ? '-boss' : ''}:${l.key}`; deaths[k] = (deaths[k] ?? 0) + 1; }
console.log('deaths:', Object.entries(deaths).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
for (let z = 0; z < 4; z++) {
  const fl = res.flatMap(r => r.logs.filter(l => l.zone === z));
  const nb = fl.filter(l => !l.boss), b = fl.filter(l => l.boss);
  const avg = (a: FightLog[], f: (l: FightLog) => number) => a.length ? (a.reduce((s, l) => s + f(l), 0) / a.length).toFixed(1) : '-';
  console.log(`zone ${z}: fights ${nb.length} avg turns ${avg(nb, l => l.turns)} avg hp lost ${avg(nb, l => l.hpIn - l.hpOut)} calm ${nb.filter(l => l.result === 'calm').length} | boss ${b.length} turns ${avg(b, l => l.turns)} hp lost ${avg(b, l => l.hpIn - l.hpOut)} hpIn ${avg(b, l => l.hpIn)}`);
}
const w = won[0];
if (VERBOSE && w) console.log('sample winner:', w.run.player, w.run.instruments, w.run.taken.join(','));
const maxHp = res.reduce((s, r) => s + r.run.player.maxHp, 0) / RUNS;
console.log(`avg final maxHp ${maxHp.toFixed(0)}, weapons: ${Object.entries(res.reduce((m, r) => (m[r.run.player.weapon] = (m[r.run.player.weapon] ?? 0) + 1, m), {} as Record<string, number>)).map(([k, v]) => k + ' ' + v).join(', ')}`);
void WEAPONS;
const bank = res.reduce((s, r) => s + (r.won ? r.run.player.clams : Math.ceil(r.run.player.clams / 2)), 0) / RUNS;
console.log(`avg clams banked per run ${bank.toFixed(0)}`);
