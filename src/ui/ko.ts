// Getting knocked out: the world tips over, your eyelids close, and Marge's
// voice drifts in over the dark before the blackout card.
import { buzz } from './haptics';
import { audio, sfxOut } from '../audio/audio';
import { sfx } from '../audio/sfx';
import { stopMusic, victoryLick } from '../audio/music';
import { debug, waitScale } from '../debug';
import { settings } from '../settings';
import { el } from './lure';
import { scene, wait } from './scene';
import { bleepHtml } from './speech';

function heartbeat(when: number, vol = 0.5): void {
  const c = audio(); const out = sfxOut();
  if (!c || !out) return;
  for (const [dt, f] of [[0, 62], [0.18, 54]] as const) {
    const o = c.createOscillator(); const g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, when + dt); o.frequency.exponentialRampToValueAtTime(f, when + dt + 0.12);
    g.gain.setValueAtTime(0.0001, when + dt); g.gain.exponentialRampToValueAtTime(vol, when + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, when + dt + 0.25);
    o.connect(g).connect(out); o.start(when + dt); o.stop(when + dt + 0.3);
  }
}

const LINES = [
  'Oh, for cryin\' out loud.',
  'Hon? HON. Can you hear me?',
  'Dale, grab their ankles. No, the OTHER ankles.',
  'Somebody get the ####ing cooler off their head.',
];

export async function knockout(): Promise<void> {
  stopMusic(0.6);
  const stage = scene.stage;
  if (!settings.reduceMotion) stage.classList.add('ko-fall');
  const lids = el('div', 'ko-lids', '<i class="top"></i><i class="bot"></i>');
  stage.appendChild(lids);
  const c = audio();
  if (c) for (let i = 0; i < 4; i++) heartbeat(c.currentTime + 0.2 + i * (0.8 + i * 0.25), 0.55 - i * 0.1);
  sfx.splash(true);
  buzz('ko');
  await wait(waitScale(2600));
  const voice = el('div', 'ko-voice', '<small>A voice, far away</small><p></p>');
  stage.appendChild(voice);
  const p = voice.querySelector('p')!;
  const lines = debug.fast ? LINES.slice(0, 1) : LINES.slice(0, 2).concat(LINES[2 + Math.floor(Math.random() * 2)]);
  for (const line of lines) {
    p.innerHTML = bleepHtml(line);
    p.classList.remove('in'); void p.offsetWidth; p.classList.add('in');
    if (/#/.test(line)) sfx.bleep(0.35);
    else sfx.blip(180);
    await wait(waitScale(1700));
  }
  await wait(waitScale(300));
  voice.remove(); lids.remove();
  stage.classList.remove('ko-fall');
}

/** Beating Earl: the sky clears, the band plays a tag, fireworks go up. */
export async function victory(): Promise<void> {
  stopMusic(0.4);
  const stage = scene.stage;
  stage.classList.remove('earl-dark');
  stage.classList.add('dawn');
  await wait(waitScale(700));
  victoryLick();
  buzz('win');
  const W = stage.clientWidth, H = stage.clientHeight;
  const bursts = debug.fast ? 2 : 7;
  for (let i = 0; i < bursts; i++) {
    const x = W * (0.15 + Math.random() * 0.7), y = H * (0.12 + Math.random() * 0.3);
    scene.particles(x, y, 'fw', 'none', true);
    sfx.punch(false);
    await wait(waitScale(260 + Math.random() * 220));
  }
  const card = el('div', 'title-card', 'KING OF THE LAKE<em>One-Eyed Earl floats belly-up, muttering.</em>');
  stage.appendChild(card);
  await wait(waitScale(2200));
  card.remove();
  stage.classList.remove('dawn');
}
