// First-run coaching: Marge on the CB radio. Each tip shows once, ever.
import { svgMarkup } from '../art';
import { sfx } from '../audio/sfx';
import { debug, params, TEST } from '../debug';
import { el } from './lure';
import { scene } from './scene';
import { wait } from './scene';

const KEY = 'fishin-tips-v1';
const load = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const store = (s: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };

const enabled = () => !TEST || params.has('tips');

export function resetTips(): void { store([]); }

export function tipsSeen(id: string): boolean { return load().includes(id) || load().includes('*'); }

/** Shows a radio tip once and waits for a tap. Resolves at once if already seen. */
export async function tip(id: string, title: string, html: string): Promise<void> {
  if (!enabled() || tipsSeen(id)) return;
  store([...load(), id]);
  const box = el('div', 'tip', `<div class="tip-card"><div class="tip-icon marge-face">${svgMarkup('chars/marge')}</div><div><small>Marge on the CB</small><h3>${title}</h3><p>${html}</p><div class="tip-foot"><button type="button" class="btn small">Got it</button><button type="button" class="btn ghost small skip">Skip all tips</button></div></div></div>`);
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Tip from Marge');
  scene.ui.appendChild(box);
  sfx.ding();
  await new Promise<void>(res => {
    const close = () => { window.removeEventListener('keydown', key); box.classList.add('out'); res(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); close(); } };
    box.querySelector('.btn:not(.skip)')!.addEventListener('click', close);
    box.querySelector('.skip')!.addEventListener('click', () => { store([...load(), '*']); close(); });
    window.addEventListener('keydown', key);
    (box.querySelector('.btn') as HTMLButtonElement).focus();
    if (debug.automove) window.setTimeout(close, 1400);
  });
  await wait(220);
  box.remove();
}
