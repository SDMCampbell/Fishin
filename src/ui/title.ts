import cover from '../assets/cover.webp';
import { audio, unlockAudio } from '../audio/audio';
import { pluck, strum } from '../audio/banjo';

/** A little banjo hello when you cast off. */
function flourish(): void {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.05;
  [67, 71, 74].forEach((m, i) => pluck(m, t + i * 0.09, 'banjo', 0.7));
  strum([55, 59, 62, 67, 71], t + 0.3, 'banjo', 0.5, true);
}
import { el } from './lure';
import { scene } from './scene';

export function timelineHref(): string {
  return /\/versions\/v\d+\//.test(location.pathname) ? '../../timeline.html' : 'timeline.html';
}

/** Resolves 'continue' when the player picks up a saved run. */
export function showTitle(saved: string | null = null): Promise<'new' | 'continue'> {
  return new Promise(res => {
    const t = el('div', 'title', `
      <div class="poster" style="background-image:url(${cover})" role="img" aria-label="Cover art: a grumpy one-eyed anglerfish with fists"><i class="lure-glow"></i><span class="plaque" aria-hidden="true">One-Eyed Earl &middot; King of the Lake</span></div>
      <div>
        <h1 class="logo" aria-label="FISHIN'">${[...'FISH'].map((c, i) => `<b style="--i:${i}">${c}</b>`).join('')}<span>${[..."IN'"].map((c, i) => `<b style="--i:${i + 4}">${c}</b>`).join('')}</span><i class="logo-line" aria-hidden="true"><svg viewBox="0 0 30 60"><path d="M15 0V30Q15 50 6 50Q-1 50 0 41L4 44" fill="none" stroke="#2c222b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 0V30Q15 50 6 50Q-1 50 0 41L4 44" fill="none" stroke="#c9ccd1" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="3" r="3.5" fill="#c9ccd1" stroke="#2c222b" stroke-width="2"/></svg></i></h1>
        <p class="tagline">Reel 'em in to the banjo. Punch 'em in the face. Try not to black out.</p>
        <div class="title-menu">${saved ? `<button class="btn" data-cont>Keep fishing<small>${saved}</small></button><button class="btn ghost" data-go>New run</button>` : '<button class="btn" data-go>Cast off</button>'}</div>
      </div>`);
    scene.ui.appendChild(t);
    const btn = t.querySelector('[data-go]') as HTMLButtonElement;
    const cont = t.querySelector('[data-cont]') as HTMLButtonElement | null;
    (cont ?? btn).focus();
    btn.addEventListener('click', () => {
      if (cont && !btn.classList.contains('armed')) { btn.classList.add('armed'); btn.textContent = 'Tap again: current run is lost'; return; }
      unlockAudio(); flourish(); t.remove(); res('new');
    });
    cont?.addEventListener('click', () => { unlockAudio(); flourish(); t.remove(); res('continue'); });
  });
}
