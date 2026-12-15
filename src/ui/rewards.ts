// Pick 1 of 3 cards after a fight.
import { artEl } from '../art';
import { sfx } from '../audio/sfx';
import { MOVES, TYPE_INFO, WEAPONS } from '../game/data';
import { Reward, rollRewards } from '../game/rewards';
import { Run } from '../game/run';
import { debug } from '../debug';
import { icon } from '../art';
import { el } from './lure';
import { tip } from './tips';
import { scene, wait } from './scene';

const RANK: Record<string, number> = { common: 0, rare: 1, epic: 2 };

export async function chooseReward(run: Run, n = 3): Promise<Reward> {
  const cards = rollRewards(run, n);
  const box = el('div', 'rewards', `<h2>Pick one</h2><div class="cards"></div><p class="hint">${icon('clam')} ${run.player.clams} clams &middot;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Pick a reward'); Guts ${run.player.hp}/${run.player.maxHp}</p>`);
  const row = box.querySelector('.cards')!;
  scene.ui.appendChild(box);
  sfx.ding();
  await tip('reward', 'Pick your loot', 'After every fish you get to pick one thing. It\'s yours until you black out. Then I keep it all for the bar tab. Boat stuff from my shack, though? That stays yours forever.');
  const buttons: HTMLButtonElement[] = [];
  const chosen = await new Promise<Reward>(res => {
    cards.forEach((c, i) => {
      const b = el('button', `card ${c.rarity} kind-${c.kind} facedown`, '') as unknown as HTMLButtonElement;
      b.type = 'button';
      b.disabled = true;
      b.style.animationDelay = `${i * 90}ms`;
      if (c.rarity !== 'common') b.insertAdjacentHTML('afterbegin', `<span class="ribbon">${c.rarity}</span>`);
      const art = artEl(c.art, 'card-art', true);
      b.appendChild(art);
      const extra = c.kind === 'weapon' ? weaponLine(c.id.slice(2)) : '';
      b.insertAdjacentHTML('beforeend', `<span class="kind">${c.kind === 'weapon' ? 'New weapon' : c.kind === 'rod' ? 'Rod upgrade' : c.kind === 'ally' ? 'New ally (max 2)' : c.kind === 'instrument' ? 'Join the band' : c.kind === 'item' ? 'Supplies' : c.kind === 'lure' ? `Lure &middot; ${c.desc.match(/\d+/)?.[0] ?? ''} casts` : c.kind === 'heal' ? 'Rest' : 'Upgrade'}</span><b>${c.name}</b><span class="desc">${c.desc}</span>${extra}`);
      b.addEventListener('click', () => { buttons.forEach(x => x.classList.toggle('picked', x === b)); buttons.forEach(x => x.classList.toggle('dropped', x !== b)); res(c); });
      row.appendChild(b);
      buttons.push(b);
    });
    // deal face down, then flip one at a time; the rarest card flips last
    const order = buttons.map((b, i) => ({ b, r: RANK[cards[i].rarity] ?? 0, i })).sort((x, y) => x.r - y.r || x.i - y.i);
    order.forEach(({ b, r }, k) => window.setTimeout(() => {
      b.classList.add('flip');
      window.setTimeout(() => { b.classList.remove('facedown'); b.disabled = false; }, 130);
      if (r >= 2) { sfx.heal(); window.setTimeout(() => b.classList.add('shine'), 140); } else sfx.tap();
      if (k === order.length - 1) window.setTimeout(() => (row.querySelector('.card:not([disabled])') as HTMLButtonElement | null)?.focus(), 160);
    }, 420 + k * 230));
    if (debug.automove) window.setTimeout(() => { buttons[0].disabled = false; buttons[0].click(); }, 1700);
  });
  if (chosen.rarity === 'epic') sfx.fanfare(); else sfx.coin();
  chosen.apply(run);
  run.taken.push(chosen.id);
  await wait(550);
  box.classList.add('out');
  await wait(300);
  box.remove();
  if (chosen.kind === 'weapon') await scene.setArm(WEAPONS[run.player.weapon].arm);
  return chosen;
}

function weaponLine(id: string): string {
  return `<span class="wmoves">${WEAPONS[id].moves.map(m => {
    const mv = MOVES[m]; const t = TYPE_INFO[mv.type];
    return `<span class="mtype" style="--c:${t.color}">${icon(t.icon)}${mv.name}</span>`;
  }).join('')}</span>`;
}
