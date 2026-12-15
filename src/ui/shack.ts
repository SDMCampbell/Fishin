// Marge's Bait & Tackle: spend banked clams on boat upgrades that persist between runs.
import { artEl, icon, svgMarkup } from '../art';
import { sfx } from '../audio/sfx';
import { pick } from '../game/rng';
import { BOAT_UPGRADES, Save, writeSave } from '../game/save';
import { el } from './lure';
import { scene } from './scene';

const MARGE = [
  'You again. Sit down before you fall down.',
  'Your tab is longer than my arm, hon.',
  'I keep your junk, you keep the boat. That is the deal.',
  'Bolt something useful to that tub, would ya?',
  "Earl's been asking about you. Not nicely.",
];

const WINNER = [
  "Look who it is. The King of the Lake. Your tab's still open, Your Majesty.",
  "Earl's eyepatch is on my wall now. Don't touch it, it's still damp.",
  'Earl wants a rematch. He says to bring a bigger banjo.',
];

function trophies(save: Save): string {
  const zones = ['The Golden Shallows', 'The Dusk Reeds', 'The Toxic Deep', "Earl's Hole"];
  const t = [`<span class="tro">${icon('anchor')}Runs: ${save.runs}</span>`, `<span class="tro">${icon('bobber')}Deepest: ${zones[Math.min(3, save.bestZone)]}</span>`];
  if (save.wins) t.push(`<span class="tro gold">${icon('skull')}Earl beaten ${save.wins === 1 ? 'once' : `${save.wins} times`}</span>`);
  if (save.bestMs) { const s = Math.round(save.bestMs / 1000); t.push(`<span class="tro">${icon('rod')}Fastest: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</span>`); }
  return save.runs ? `<div class="trophies">${t.join('')}</div>` : '';
}

export function applyBoat(save: Save): void {
  scene.setBoat(save.upgrades.includes('boat3') ? 3 : save.upgrades.includes('boat2') ? 2 : 1);
}

export function showShack(save: Save, opening: string | null = null): Promise<void> {
  return new Promise(res => {
    const box = el('div', 'shack', '');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', "Marge's Bait and Tackle");
    scene.ui.appendChild(box);
    const render = (line: string) => {
      box.innerHTML = `
        <div class="shack-head">
          <div class="marge-portrait" aria-hidden="true">${svgMarkup('chars/marge')}</div><div class="shack-title"><h2>Marge's Bait &amp; Tackle</h2><p class="marge">&ldquo;${line}&rdquo; <span>&mdash; Marge</span></p></div>
          <div class="bank">${icon('clam')}<b>${save.bank}</b><small>clams in the bank</small></div>
        </div>
        ${trophies(save)}
        <div class="shelf"></div>
        <div class="shack-foot"><span>Boat upgrades stay forever. Everything else, Marge keeps for the tab.</span><button class="btn" data-go type="button">Cast off</button></div>`;
      const shelf = box.querySelector('.shelf')!;
      for (const u of BOAT_UPGRADES) {
        const owned = save.upgrades.includes(u.id);
        const locked = !!u.needs && !save.upgrades.includes(u.needs);
        const afford = save.bank >= u.cost;
        const b = el('button', `ware ${owned ? 'owned' : ''} ${locked ? 'locked' : ''}`, '') as unknown as HTMLButtonElement;
        b.type = 'button';
        b.disabled = owned || locked || !afford;
        b.appendChild(artEl(u.icon, 'ware-art', true));
        b.insertAdjacentHTML('beforeend', `<b>${u.name}</b><span class="desc">${u.desc}</span><span class="price">${owned ? 'Bolted on' : locked ? 'Needs Bass Boat' : `${icon('clam')} ${u.cost}`}</span>`);
        b.addEventListener('click', () => {
          save.bank -= u.cost;
          save.upgrades.push(u.id);
          writeSave(save);
          sfx.coin();
          applyBoat(save);
          render(pick(['Pleasure doing business.', 'Now THAT is a boat.', 'No refunds. Obviously.', 'Look at you, investing.']));
        });
        shelf.appendChild(b);
      }
      const go = box.querySelector('[data-go]') as HTMLButtonElement;
      go.addEventListener('click', () => { sfx.tap(); box.remove(); res(); });
      go.focus();
    };
    render(opening ?? pick(save.wins ? [...MARGE, ...WINNER] : MARGE));
  });
}
