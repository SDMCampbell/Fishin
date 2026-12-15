// Choose a fishing spot (or the bait shop) between catches.
import { icon } from '../art';
import { sfx } from '../audio/sfx';
import { ENEMIES, LURES, TYPE_INFO } from '../game/data';
import { Run } from '../game/run';
import { SHOP, Spot } from '../game/spots';
export { applySpotBonus } from '../game/spots';
import { debug } from '../debug';
import { el } from './lure';
import { scene } from './scene';
import { tip } from './tips';

const BONUS: Record<string, string> = { clams: '+8 clams floating here', lure: 'A lure snagged on a branch', beer: 'A beer bobbing in the reeds' };

export async function chooseSpot(run: Run, spots: Spot[]): Promise<Spot> {
  await tip('spots', 'Pick a spot', 'Every spot says what kind of thing bites there. Right now just pick one. Later, pick spots your weapon is good against: <b>Blunt</b> cracks Crunchy, <b>Sharp</b> cuts Squishy, <b>Hot</b> cooks Slimy. Some spots have a little bonus floating in the water, too.');
  return new Promise(res => {
    const box = el('div', 'spots', `<h2>Where to?</h2><div class="spot-row"></div>`);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Choose where to fish');
    const row = box.querySelector('.spot-row')!;
    for (const s of spots) {
      const b = el('button', `spot ${s.kind}`, '') as unknown as HTMLButtonElement;
      b.type = 'button';
      if (s.kind === 'fish') {
        const t = TYPE_INFO[s.type];
        b.innerHTML = `<span class="sicon" style="--c:${t.color}">${icon(t.icon)}</span><b>${s.name}</b><span class="desc">${s.blurb}</span>
          ${run.finder ? `<span class="finder-tag">${icon('finder')} ${ENEMIES[s.key].name}</span>` : ''}
          ${s.bonus ? `<span class="bonus">${BONUS[s.bonus]}</span>` : ''}`;
      } else {
        b.innerHTML = `<span class="sicon" style="--c:#f4c98a">${icon('clam')}</span><b>${s.name}</b><span class="desc">${s.blurb}</span><span class="bonus">No fish. You have ${run.player.clams} clams.</span>`;
      }
      b.addEventListener('click', () => { sfx.tap(); box.remove(); res(s); });
      row.appendChild(b);
    }
    scene.ui.appendChild(box);
    (row.firstElementChild as HTMLButtonElement).focus();
    if (debug.automove) window.setTimeout(() => { box.remove(); res(spots[0]); }, 400);
  });
}

export function openShop(run: Run): Promise<void> {
  return new Promise(res => {
    const box = el('div', 'spots shop', '');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Bait shop');
    const render = () => {
      box.innerHTML = `<h2>Bait Shop Dock</h2><p class="hint">${icon('clam')} ${run.player.clams} clams &middot; Guts ${run.player.hp}/${run.player.maxHp} &middot; ${run.player.items.beer} beers &middot; ${run.player.items.cig} cigs${run.lure ? ` &middot; ${LURES[run.lure.id].name}` : ''}</p><div class="spot-row"></div><button class="btn teal" data-leave type="button">Back on the water</button>`;
      const row = box.querySelector('.spot-row')!;
      for (const it of SHOP) {
        const b = el('button', 'spot ware-s', `<span class="sicon" style="--c:#f4c98a">${icon(it.icon)}</span><b>${it.name}</b><span class="desc">${it.desc}</span><span class="price">${icon('clam')} ${it.cost}</span>`) as unknown as HTMLButtonElement;
        b.type = 'button';
        b.disabled = run.player.clams < it.cost || (it.ok ? !it.ok(run) : false);
        b.addEventListener('click', () => { run.player.clams -= it.cost; it.buy(run); sfx.coin(); render(); (box.querySelector('.spot:not([disabled])') as HTMLButtonElement | null ?? box.querySelector('[data-leave]') as HTMLButtonElement).focus(); });
        row.appendChild(b);
      }
      box.querySelector('[data-leave]')!.addEventListener('click', () => { sfx.tap(); box.remove(); res(); });
    };
    render();
    scene.ui.appendChild(box);
    (box.querySelector('.spot:not([disabled])') as HTMLButtonElement | null ?? box.querySelector('[data-leave]') as HTMLButtonElement).focus();
  });
}
