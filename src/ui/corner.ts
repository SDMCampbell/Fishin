import { isMuted, setMuted, unlockAudio } from '../audio/audio';
import { el } from './lure';
import { openSettings } from './settingsPanel';

export function mountCorner(stage: HTMLElement): void {
  const box = el('div', 'corner-btns no-tap', `
    <button type="button" data-set aria-label="Settings">&#x2699;</button>
    <button type="button" data-mute aria-label="Sound on or off"></button>
    <button type="button" data-fs aria-label="Full screen">&#x26F6;</button>`);
  stage.appendChild(box);
  const mute = box.querySelector('[data-mute]') as HTMLButtonElement;
  const paint = () => { mute.textContent = isMuted() ? '\u{1F507}' : '\u{1F50A}'; mute.setAttribute('aria-pressed', String(isMuted())); };
  paint();
  mute.addEventListener('click', () => { unlockAudio(); setMuted(!isMuted()); paint(); mute.blur(); });
  const gear = box.querySelector('[data-set]') as HTMLButtonElement;
  gear.addEventListener('click', () => { gear.blur(); openSettings(stage); });
  const fs = box.querySelector('[data-fs]') as HTMLButtonElement;
  const canFs = !!document.documentElement.requestFullscreen;
  if (!canFs) fs.remove();
  fs.addEventListener('click', async () => {
    fs.blur();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
        try { await (screen.orientation as any).lock?.('landscape'); } catch { /* not supported */ }
      }
    } catch { /* refused (e.g. inside a sandboxed frame) */ }
  });
}
