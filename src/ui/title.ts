import cover from '../assets/cover.jpg';
import { unlockAudio } from '../audio/audio';
import { el } from './lure';
import { scene } from './scene';

export function timelineHref(): string {
  return /\/versions\/v\d+\//.test(location.pathname) ? '../../timeline.html' : 'timeline.html';
}

export function showTitle(): Promise<void> {
  return new Promise(res => {
    const t = el('div', 'title', `
      <div class="poster" style="background-image:url(${cover})" role="img" aria-label="Cover art: a grumpy one-eyed anglerfish with fists"></div>
      <div>
        <h1 class="logo">FISH<span>IN'</span></h1>
        <p class="tagline">Reel 'em in to the banjo. Punch 'em in the face. Try not to black out.</p>
        <div class="menu"><button class="btn" data-go>Cast off</button></div>
        <div class="small-links"><a href="${timelineHref()}">Dev timeline</a></div>
      </div>`);
    scene.ui.appendChild(t);
    const btn = t.querySelector('[data-go]') as HTMLButtonElement;
    btn.focus();
    btn.addEventListener('click', () => { unlockAudio(); t.remove(); res(); });
  });
}
