// Gear button + settings sheet: volumes, motion, vibration and rhythm timing calibration.
import { audio, setVolumes, unlockAudio } from '../audio/audio';
import { pluck, warmPlucks } from '../audio/banjo';
import { sfx } from '../audio/sfx';
import { onSettings, saveSettings, settings } from '../settings';
import { el } from './lure';
import { resetTips } from './tips';

export function initSettings(): void {
  onSettings(() => {
    setVolumes(settings.music, settings.sfx);
    document.getElementById('stage')?.classList.toggle('reduce-motion', settings.reduceMotion);
  });
}

let open: HTMLElement | null = null;
/** Where keyboard focus was before the panel opened, so closing hands it back. */
let returnFocus: HTMLElement | null = null;

export function openSettings(stage: HTMLElement): void {
  if (open) { close(); return; }
  returnFocus = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  unlockAudio();
  const canBuzz = typeof navigator.vibrate === 'function';
  const box = el('div', 'settings no-tap', `
    <div class="set-card" role="dialog" aria-label="Settings">
      <h2>Settings</h2>
      <label class="set-row"><span>Music</span><input type="range" min="0" max="1" step="0.05" data-k="music"></label>
      <label class="set-row"><span>Sounds</span><input type="range" min="0" max="1" step="0.05" data-k="sfx"></label>
      <div class="set-row checks"><label><input type="checkbox" data-k="reduceMotion"> Less shaking</label>
      ${canBuzz ? '<label><input type="checkbox" data-k="haptics"> Vibration</label>' : ''}</div>
      <div class="set-row timing"><span>Banjo timing</span>
        <button type="button" class="btn ghost small" data-nudge="-10" aria-label="Earlier">&minus;</button>
        <b data-offset></b>
        <button type="button" class="btn ghost small" data-nudge="10" aria-label="Later">+</button>
        <button type="button" class="btn small teal" data-cal>Tune it</button>
      </div>
      <p class="set-help" data-help>If your taps keep landing late (Bluetooth headphones, slow phones), tap <b>Tune it</b> and tap along with the banjo.</p>
      <div class="set-cal" hidden><button type="button" class="cal-pad" data-pad>TAP<small>along with the banjo</small></button></div>
      <div class="set-row"><button type="button" class="btn ghost small" data-tips>Show Marge's tips again</button></div>
      <button type="button" class="btn" data-close>Back to fishing</button>
    </div>`);
  stage.appendChild(box);
  open = box;
  window.addEventListener('keydown', onKey);
  const offEl = box.querySelector('[data-offset]') as HTMLElement;
  const paintOff = () => { offEl.textContent = `${settings.offsetMs > 0 ? '+' : ''}${Math.round(settings.offsetMs)} ms`; };
  paintOff();
  box.querySelectorAll<HTMLInputElement>('input').forEach(inp => {
    const k = inp.dataset.k as keyof typeof settings;
    const fill = () => inp.style.setProperty('--v', `${Number(inp.value) * 100}%`);
    if (inp.type === 'checkbox') inp.checked = !!settings[k];
    else { inp.value = String(settings[k]); fill(); }
    inp.addEventListener('input', () => {
      if (inp.type === 'range') fill();
      (settings as any)[k] = inp.type === 'checkbox' ? inp.checked : Number(inp.value);
      saveSettings();
      if (k === 'sfx') sfx.tap();
    });
  });
  box.querySelectorAll<HTMLButtonElement>('[data-nudge]').forEach(b => b.addEventListener('click', () => {
    settings.offsetMs = Math.max(-200, Math.min(300, settings.offsetMs + Number(b.dataset.nudge)));
    saveSettings(); paintOff(); sfx.tap();
  }));
  box.querySelector('[data-cal]')!.addEventListener('click', () => calibrate(box, paintOff));
  box.querySelector('[data-tips]')!.addEventListener('click', e => {
    resetTips(); sfx.ding();
    (e.currentTarget as HTMLButtonElement).textContent = 'Tips are back on';
  });
  box.querySelector('[data-close]')!.addEventListener('click', close);
  box.addEventListener('pointerdown', e => { if (e.target === box) close(); });
  (box.querySelector('input') as HTMLInputElement).focus();
}

function close(): void {
  open?.remove(); open = null; window.removeEventListener('keydown', onKey);
  const back = returnFocus?.isConnected ? returnFocus : (document.querySelector('.title-menu .btn, .menu button:not([disabled])') as HTMLElement | null);
  back?.focus(); returnFocus = null;
}
function onKey(e: KeyboardEvent): void { if (e.key === 'Escape') { e.preventDefault(); close(); } }

/** Plays 12 plucks at 100 bpm; the median gap between beat and tap becomes the offset. */
function calibrate(box: HTMLElement, done: () => void): void {
  const c = audio();
  const help = box.querySelector('[data-help]') as HTMLElement;
  const cal = box.querySelector('.set-cal') as HTMLElement;
  const pad = box.querySelector('[data-pad]') as HTMLButtonElement;
  const btn = box.querySelector('[data-cal]') as HTMLButtonElement;
  if (!c) { help.textContent = 'No sound on this device, so there is nothing to tune.'; return; }
  btn.disabled = true;
  cal.hidden = false;
  const beat = 600, count = 12;
  const notes = [55, 59, 62, 67];
  warmPlucks(notes, 'banjo');
  const t0 = performance.now() + 900;
  const beats: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = t0 + i * beat;
    beats.push(t);
    pluck(notes[i % 4], c.currentTime + (t - performance.now()) / 1000, 'banjo', 0.8);
    window.setTimeout(() => { pad.classList.remove('pulse'); void pad.offsetWidth; pad.classList.add('pulse'); }, t - performance.now());
  }
  const diffs: number[] = [];
  const onPad = (e: PointerEvent | KeyboardEvent) => {
    if (e instanceof KeyboardEvent && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    const t = e.timeStamp && e.timeStamp < 1e12 ? e.timeStamp : performance.now();
    const near = beats.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
    if (near >= beats[2] && Math.abs(t - near) < 300) diffs.push(t - near); // ignore the first two beats
    pad.classList.add('hit'); window.setTimeout(() => pad.classList.remove('hit'), 90);
  };
  pad.addEventListener('pointerdown', onPad);
  pad.addEventListener('keydown', onPad);
  pad.focus();
  help.textContent = 'Listen for the banjo and tap the big button on every note.';
  window.setTimeout(() => {
    pad.removeEventListener('pointerdown', onPad);
    pad.removeEventListener('keydown', onPad);
    cal.hidden = true;
    btn.disabled = false;
    if (diffs.length < 5) { help.textContent = 'Not enough taps to tell. Give it another go.'; return; }
    diffs.sort((a, b) => a - b);
    const med = diffs[Math.floor(diffs.length / 2)];
    settings.offsetMs = Math.max(-200, Math.min(300, Math.round(med / 5) * 5));
    saveSettings(); done(); sfx.ding();
    help.textContent = Math.abs(settings.offsetMs) < 25
      ? 'Your timing is right on. No change needed.'
      : `You tap about ${Math.abs(settings.offsetMs)} ms ${settings.offsetMs > 0 ? 'late' : 'early'}, so the banjo duel will now allow for that.`;
  }, t0 - performance.now() + count * beat + 300);
}
