import { artEl } from '../art';
import { sfx } from '../audio/sfx';
import { LakeEvent } from '../game/events';
import { Run } from '../game/run';
import { debug } from '../debug';
import { el } from './lure';
import { scene } from './scene';
import { bleepHtml } from './speech';

export function playEvent(run: Run, ev: LakeEvent): Promise<void> {
  return new Promise(res => {
    const box = el('div', 'event', `<div class="ev-card"><div class="ev-art"></div><div class="ev-body"><small>On the lake</small><h2>${ev.title}</h2><p>${bleepHtml(ev.text)}</p><div class="ev-choices"></div></div></div>`);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Something happens on the lake');
    box.querySelector('.ev-art')!.appendChild(artEl(`icons/${ev.icon}`, '', true));
    const ch = box.querySelector('.ev-choices')!;
    sfx.ding();
    if (/#/.test(ev.text)) sfx.bleep(0.3);
    ev.choices.forEach((c, i) => {
      const b = el('button', `btn ${i ? 'teal' : ''}`, c.label) as unknown as HTMLButtonElement;
      b.type = 'button';
      b.disabled = c.ok ? !c.ok(run) : false;
      b.addEventListener('click', () => {
        const out = c.result(run);
        sfx.coin();
        if (/#/.test(out)) sfx.bleep(0.3);
        ch.innerHTML = `<p class="ev-result">${bleepHtml(out)}</p>`;
        const go = el('button', 'btn', 'Keep fishing') as unknown as HTMLButtonElement;
        go.type = 'button';
        go.addEventListener('click', () => { box.remove(); res(); });
        ch.appendChild(go);
        go.focus();
        if (debug.automove) window.setTimeout(() => go.click(), 300);
      });
      ch.appendChild(b);
    });
    scene.ui.appendChild(box);
    (ch.querySelector('button:not([disabled])') as HTMLButtonElement).focus();
    if (debug.automove) window.setTimeout(() => (ch.querySelector('button:not([disabled])') as HTMLButtonElement)?.click(), 400);
  });
}
