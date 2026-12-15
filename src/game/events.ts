// Little things that happen on the lake between catches.
import { WEAPONS } from './data';
import { pick, rng } from './rng';
import { Run } from './run';
import { debug } from '../debug';

export type EventChoice = { label: string; ok?: (r: Run) => boolean; result: (r: Run) => string };
export type LakeEvent = { id: string; title: string; icon: string; text: string; choices: EventChoice[] };

const heal = (r: Run, n: number) => { r.player.hp = Math.max(1, Math.min(r.player.maxHp, r.player.hp + n)); };

export const EVENTS: LakeEvent[] = [
  {
    id: 'bottle', title: 'Message in a Bottle', icon: 'beer',
    text: 'A bottle bonks against the boat. There is a note inside. There is also a little beer left.',
    choices: [
      { label: 'Read the note', result: r => {
        if (rng() < 0.55) { r.player.clams += 15; return 'A treasure map! It leads to... your boat. Someone taped 15 clams to it anyway. +15 clams'; }
        r.player.nerve = Math.min(r.player.maxNerve, r.player.nerve + 2);
        return '"Dear ######, stay off my ####ing lake. Love, Earl." You are FURIOUS. +2 Nerve';
      } },
      { label: 'Drink the dregs', result: r => { heal(r, 6); r.player.buzz = Math.min(100, r.player.buzz + 30); return 'Warm. Flat. Delicious. +6 Guts, +30 Buzz'; } },
    ],
  },
  {
    id: 'duck', title: 'A Drunk Duck', icon: 'talk',
    text: 'A duck paddles over in a zig-zag. It is clearly hammered. "Quack. ####. Quack," it says.',
    choices: [
      { label: 'Share a beer', ok: r => r.player.items.beer > 0, result: r => { r.player.items.beer--; r.player.maxNerve++; r.player.nerve = r.player.maxNerve; return 'You and the duck have a moment. It teaches you courage. -1 beer, +1 max Nerve'; } },
      { label: 'Shoo it', result: r => { heal(r, -3); r.player.clams += 6; return 'It bites you, then coughs up 6 clams and leaves. -3 Guts, +6 clams'; } },
    ],
  },
  {
    id: 'cooler', title: 'A Floating Cooler', icon: 'cooler',
    text: 'A cooler drifts past, lid taped shut. Could be beer. Could be bait. Could be a head.',
    choices: [
      { label: 'Crack it open', result: r => {
        if (rng() < 0.6) { r.player.items.beer += 2; return 'BEER. Two cold ones. +2 beers'; }
        r.lure = { id: 'stink', casts: 3 }; heal(r, -2);
        return 'It is three-week-old bait. You gag. -2 Guts, but hey: Stink Bait lure (3 casts)';
      } },
      { label: 'Leave it', result: () => 'You let it drift. You will always wonder.' },
    ],
  },
  {
    id: 'canoe', title: 'Guy in a Canoe', icon: 'gift',
    text: 'A guy in a canoe pulls up. "Psst. Genuine performance upgrade. Fifteen clams. No refunds, no ####ing questions."',
    choices: [
      { label: 'Buy it (15 clams)', ok: r => r.player.clams >= 15, result: r => {
        r.player.clams -= 15;
        if (rng() < 0.5) { r.player.power += 2; return 'It is a lucky rabbit foot. A fish foot? Somehow it works. +2 Power'; }
        return 'It is a rock. He is already paddling away very fast. -15 clams';
      } },
      { label: 'Report him to Marge', result: r => { r.player.clams += 5; return 'Marge radios back: "Gary AGAIN?" She sends 5 clams for the tip. +5 clams'; } },
    ],
  },
  {
    id: 'radio', title: 'Marge on the CB Radio', icon: 'radio',
    text: '"Hon, you still alive out there? Over." The radio crackles.',
    choices: [
      { label: '"Never better"', result: r => { r.player.nerve = Math.min(r.player.maxNerve, r.player.nerve + 1); r.player.items.cig++; return '"Liar. There\'s a pack of smokes under the seat. Over." +1 cig, +1 Nerve'; } },
      { label: '"Any tips?"', result: r => { r.player.aim += 0.05; return '"Aim for the eyes, they all have eyes. Most of them. Over." +5% aim'; } },
    ],
  },
  {
    id: 'wreck', title: 'A Sunken Boat', icon: 'anchor',
    text: 'You can see a sunken boat just under the surface. Something glints inside.',
    choices: [
      { label: 'Dive for it', result: r => {
        heal(r, -5);
        const cur = WEAPONS[r.player.weapon].rank;
        const next = Object.values(WEAPONS).filter(w => w.rank === cur + 1 && w.rank <= r.zone * 2 + 2);
        if (next.length) { r.player.weapon = next[0].id; return `Freezing. Worth it: a ${next[0].name}! -5 Guts`; }
        r.player.clams += 20; return 'Freezing. You find 20 clams in a tackle box. -5 Guts, +20 clams';
      } },
      { label: 'Nope', result: () => 'Absolutely not. Things live down there.' },
    ],
  },
];

export function rollEvent(r: Run, seen: string[]): LakeEvent | null {
  if (!debug.events && rng() > 0.28) return null;
  const pool = EVENTS.filter(e => !seen.includes(e.id));
  return pool.length ? pick(pool) : null;
}
