import cover from '../assets/cover.jpg';
import { unlockAudio } from '../audio/audio';
import { el } from './lure';
import { scene } from './scene';

export function timelineHref(): string {
  return /\/versions\/v\d+\//.test(location.pathname) ? '../../timeline.html' : 'timeline.html';
}

/** Resolves 'continue' when the player picks up a saved run. */
export function showTitle(saved: string | null = null): Promise<'new' | 'continue'> {
  return new Promise(res => {
    const t = el('div', 'title', `
      <div class="poster" style="background-image:url(${cover})" role="img" aria-label="Cover art: a grumpy one-eyed anglerfish with fists"></div>
      <div>
        <h1 class="logo">FISH<span>IN'</span></h1>
        <p class="tagline">Reel 'em in to the banjo. Punch 'em in the face. Try not to black out.</p>
        <div class="title-menu">${saved ? `<button class="btn" data-cont>Keep fishing<small>${saved}</small></button><button class="btn ghost" data-go>New run</button>` : '<button class="btn" data-go>Cast off</button>'}</div>
        <div class="small-links"><a href="${timelineHref()}">Dev timeline</a></div>
      </div>`);
    scene.ui.appendChild(t);
    const btn = t.querySelector('[data-go]') as HTMLButtonElement;
    const cont = t.querySelector('[data-cont]') as HTMLButtonElement | null;
    (cont ?? btn).focus();
    btn.addEventListener('click', () => {
      if (cont && !btn.classList.contains('armed')) { btn.classList.add('armed'); btn.textContent = 'Tap again: current run is lost'; return; }
      unlockAudio(); t.remove(); res('new');
    });
    cont?.addEventListener('click', () => { unlockAudio(); t.remove(); res('continue'); });
  });
}
