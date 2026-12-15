// LURE MODE: cast, wait for a bite, then win a banjo duel to reel the thing in.
import { buzz } from './haptics';
import { settings } from '../settings';
import { audio, sfxOut, unlockAudio } from '../audio/audio';
import { backingBar, LICKS, Layer, Lick, pluck, setBandOutput, warmPlucks } from '../audio/banjo';
import { sfx } from '../audio/sfx';
import { debug, waitScale } from '../debug';
import { nextTap, onTap } from './input';
import { tip } from './tips';
import { scene, wait } from './scene';
import { icon } from '../art';
import { ENEMIES } from '../game/data';

export type ReelResult = { score: number; perfect: number; good: number; miss: number; total: number; snapped: boolean };
export type LureOpts = {
  tier: number;          // 0..2 lick difficulty
  exchanges?: number;    // call/response pairs
  windowMul?: number;    // timing window multiplier (rod upgrades)
  layers?: Set<Layer>;   // extra instruments
  bpm?: number;
};

type Note = { t: number; midi: number; kind: 'call' | 'resp'; el: HTMLDivElement; judged: boolean; off?: boolean };

const PICK = (fill: string) => `<svg viewBox="-24 -24 48 48"><path d="M0 21C-6 14-19 -2-18-11C-17-19-8-21 0-21C8-21 17-19 18-11C19-2 6 14 0 21Z" fill="${fill}" stroke="#2c222b" stroke-width="4" stroke-linejoin="round"/><path d="M-10-12C-8-16-2-17 3-16" fill="none" stroke="#fff1c9" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>`;
const BOBBER = `<svg viewBox="-16 -22 32 40"><path d="M0-21V-9" stroke="#2c222b" stroke-width="3"/><circle r="12" fill="#f1ead8" stroke="#2c222b" stroke-width="3.5"/><path d="M-12 0A12 12 0 0 1 12 0Z" fill="#c8483c" stroke="#2c222b" stroke-width="3"/><circle cx="-5" cy="-5" r="3" fill="#fff" opacity=".7"/></svg>`;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
/** 0..1: how hard the hooked fish is fighting; the line thrums with it. */
let lineShake = 0;

export async function runLure(opts: LureOpts): Promise<ReelResult> {
  const ui = scene.ui;
  await scene.setArm('rod');
  const fx = scene.worldFx;
  let raf = 0;
  let lineTarget: (() => [number, number]) | null = null;
  let slack = 1;
  const drawLine = () => {
    if (lineTarget) {
      const [x0, y0] = scene.armPoint(40, 14);
      const [x1, y1] = lineTarget();
      const mx = (x0 + x1) / 2;
      const my = Math.max(y0, y1) + 40 * slack + Math.sin(performance.now() / 38) * 9 * lineShake;
      scene.setLine(`M${x0},${y0} Q${mx},${my} ${x1},${y1}`);
    } else scene.setLine('');
    raf = requestAnimationFrame(drawLine);
  };
  raf = requestAnimationFrame(drawLine);

  try {
    // 1. Cast ------------------------------------------------------------
    const prompt = el('div', 'prompt', 'TAP TO CAST<small>Tap anywhere, or press Space</small>');
    ui.appendChild(prompt);
    await (debug.autoplay ? wait(waitScale(400)) : nextTap(scene.stage));
    unlockAudio();
    prompt.remove();
    sfx.cast();
    scene.armAnim('cast', 700);
    await wait(250);
    const vis = scene.visibleWorld();
    const tx = rand(Math.max(vis.x0 + 160, 380), Math.min(vis.x1 - 260, 640));
    const ty = rand(232, 262);
    const bob = el('div', 'bobber', BOBBER);
    fx.appendChild(bob);
    // fly the bobber in an arc from the rod tip
    const [sx, sy] = scene.armPoint(40, 14);
    const start = { x: (sx - scene.offX) / scene.scale, y: (sy - scene.offY) / scene.scale };
    const flight = 520;
    const t0 = performance.now();
    lineTarget = () => scene.worldToScreen(parseFloat(bob.style.left), parseFloat(bob.style.top));
    slack = 0.2;
    await new Promise<void>(res => {
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / flight);
        const x = start.x + (tx - start.x) * k;
        const y = start.y + (ty - start.y) * k - Math.sin(k * Math.PI) * 140;
        bob.style.left = `${x}px`; bob.style.top = `${y}px`;
        bob.style.transform = `scale(${1.6 - k * 0.6}) rotate(${(1 - k) * 360}deg)`;
        if (k < 1) requestAnimationFrame(step); else res();
      };
      step();
    });
    bob.style.transform = '';
    bob.classList.add('plop');
    window.setTimeout(() => { bob.classList.remove('plop'); bob.classList.add('bob'); }, 480);
    sfx.plop();
    ripple(tx, ty);
    slack = 1;

    // 2. Wait for a bite -------------------------------------------------
    await tip('bite', 'Wait for a bite', 'Watch the bobber. When it dips and you see <b>TAP!</b>, tap anywhere, quick, to set the hook.');
    const shadow = el('div', 'shadow-fish', '');
    shadow.style.left = `${tx + 140}px`; shadow.style.top = `${ty + 40}px`;
    fx.insertBefore(shadow, bob);
    let hooked = false;
    while (!hooked) {
      const nibbleAt = performance.now() + waitScale(rand(1100, 2400));
      // shadow circles in
      const circle = window.setInterval(() => {
        const a = performance.now() / 600;
        shadow.style.left = `${tx + Math.cos(a) * 70}px`;
        shadow.style.top = `${ty + 22 + Math.sin(a) * 14}px`;
      }, 120);
      let early = false;
      const offEarly = onTap(() => { early = true; }, scene.stage);
      while (performance.now() < nibbleAt) {
        await wait(50);
        if (early) {
          early = false;
          const [px, py] = scene.worldToScreen(tx, ty);
          scene.pop('Easy... wait for it', px, py - 50, 'small');
        }
      }
      offEarly();
      clearInterval(circle);
      shadow.style.left = `${tx + 4}px`; shadow.style.top = `${ty + 16}px`;
      // bite!
      bob.classList.remove('bob'); bob.classList.add('dip');
      const mark = el('div', 'bite-mark', '!');
      mark.style.left = `${tx}px`; mark.style.top = `${ty}px`;
      fx.appendChild(mark);
      sfx.bite();
      buzz('bite');
      ripple(tx, ty);
      const tapPrompt = el('div', 'prompt', 'TAP!');
      ui.appendChild(tapPrompt);
      const got = await Promise.race([
        (debug.autoplay ? wait(waitScale(300)) : nextTap(scene.stage)).then(() => true),
        wait(debug.fast ? 2000 : 1700).then(() => false),
      ]);
      tapPrompt.remove();
      mark.remove();
      bob.classList.remove('dip'); bob.classList.add('bob');
      if (got) hooked = true;
      else {
        const [px, py] = scene.worldToScreen(tx, ty);
        scene.pop('It stole a nibble', px, py - 50, 'small miss');
        await wait(waitScale(500));
      }
    }
    sfx.crank();
    scene.armAnim('crank', 160);
    bob.remove();
    lineTarget = () => scene.worldToScreen(parseFloat(shadow.style.left), parseFloat(shadow.style.top));
    slack = 0;
    const hookedBanner = el('div', 'banner', 'HOOKED!<small>Answer its banjo lick. Tap the picks as they hit the ring.</small>');
    ui.appendChild(hookedBanner);
    await wait(waitScale(1500));
    hookedBanner.remove();
    await tip('duel', 'Banjo duel', 'Fish down here settle things with a banjo. It plays a lick first on the <b class="t-teal">teal picks</b>: just listen. Then you answer: tap when each <b class="t-orange">orange pick</b> hits the ring. Misses raise tension, and if it maxes out the line snaps. Reel it in clean and you start the fight ahead.');

    // 3. The banjo duel --------------------------------------------------
    const result = await duel(opts, shadow, tx, ty);
    lineShake = 0;
    lineTarget = null;
    return result;
  } finally {
    cancelAnimationFrame(raf);
    lineShake = 0;
    scene.armR.classList.remove('strain');
    scene.setLine('');
    fx.innerHTML = '';
  }
}

async function duel(opts: LureOpts, shadow: HTMLDivElement, tx: number, ty: number): Promise<ReelResult> {
  const ui = scene.ui;
  const tier = Math.max(0, Math.min(2, opts.tier));
  const exchanges = opts.exchanges ?? 3;
  const bpm = opts.bpm ?? 96 + tier * 14;
  const beat = 60000 / bpm;
  const bar = beat * 4;
  const travel = beat * 2.2; // how long a pick takes to cross the lane
  const winMul = opts.windowMul ?? 1;
  const PERFECT = 60 * winMul;
  const GOOD = 135 * winMul;
  const layers = opts.layers ?? new Set<Layer>();

  // pick licks: ramp up within the duel
  const licks: Lick[] = [];
  for (let i = 0; i < exchanges; i++) {
    const t = Math.min(2, Math.max(0, tier - 1 + Math.round((i / Math.max(1, exchanges - 1)) * 1.5)));
    const pool = LICKS[t];
    licks.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  const midis = licks.flatMap(l => l.notes.map(n => n[1]));
  warmPlucks(midis, 'banjo');
  warmPlucks(midis, 'guitar');

  // DOM
  const lane = el('div', 'lane', '');
  const tag = el('div', 'tag', 'Count in');
  tag.setAttribute('aria-live', 'assertive');
  const zone = el('div', 'zone', '');
  lane.append(tag, zone);
  const hud = el('div', 'reel-hud', `<span>REEL</span><div class="meter prog"><i></i></div><span>TENSION</span><div class="meter tension"><i></i></div>`);
  ui.append(lane, hud);
  if (layers.size) {
    const band = el('div', 'band', [...layers].map(l => `<span class="member" style="animation-duration:${beat}ms">${icon(l)}</span>`).join(''));
    band.title = 'Your band';
    hud.appendChild(band);
  }
  const progBar = hud.querySelector('.prog i') as HTMLElement;
  const tensBar = hud.querySelector('.tension i') as HTMLElement;
  // lane width is cached (ResizeObserver) so the per-frame loop never forces a layout
  let laneWidth = 0;
  const laneW = () => laneWidth || (laneWidth = lane.clientWidth);
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { laneWidth = lane.clientWidth; sizeZone(); }) : null;
  const zoneX = () => Math.max(46, laneW() * 0.12);
  const sizeZone = () => {
    const px = (GOOD / travel) * (laneW() - zoneX()) * 2;
    const d = Math.max(40, Math.min(lane.clientHeight * 1.1, px));
    zone.style.width = zone.style.height = `${d}px`;
    zone.style.left = `${zoneX()}px`;
  };
  sizeZone();
  ro?.observe(lane);

  // audio bus for this duel so a snapped line cuts the band
  const c = audio();
  let bus: GainNode | null = null;
  if (c) { bus = c.createGain(); bus.connect(sfxOut()!); setBandOutput(bus); }

  const T0 = performance.now() + 700;
  const toA = (ms: number) => (c ? c.currentTime + (ms - performance.now()) / 1000 : 0);
  // count-in + 2 bars per exchange
  const totalBars = 1 + exchanges * 2;
  const chords = ['G', ...licks.flatMap(l => [l.chord, l.chord])] as Lick['chord'][];
  for (let b = 0; b < totalBars; b++) backingBar(toA(T0 + b * bar), bpm, chords[b], layers);

  const notes: Note[] = [];
  licks.forEach((lick, i) => {
    const callStart = T0 + (1 + i * 2) * bar;
    const respStart = callStart + bar;
    for (const [off, midi] of lick.notes) {
      const tc = callStart + off * beat;
      const tr = respStart + off * beat;
      const nc = el('div', 'note call', PICK('#6f9e95'));
      const nr = el('div', 'note resp', PICK('#e0934a'));
      lane.append(nc, nr);
      notes.push({ t: tc, midi, kind: 'call', el: nc, judged: false });
      notes.push({ t: tr, midi, kind: 'resp', el: nr, judged: false });
      pluck(midi, toA(tc), 'guitar', 0.8);
    }
    for (const bl of [callStart, respStart]) {
      const line = el('div', 'bar-line', '');
      lane.appendChild(line);
      notes.push({ t: bl, midi: -1, kind: 'call', el: line, judged: true });
    }
  });
  const resp = notes.filter(n => n.kind === 'resp');
  const end = T0 + totalBars * bar + 300;

  let perfect = 0, good = 0, miss = 0, tension = 0, snapped = false;
  const total = resp.length;
  const progress = () => (perfect + good * 0.6) / total;
  const zoneScreen = () => {
    const r = zone.getBoundingClientRect();
    const sr = scene.stage.getBoundingClientRect();
    return [r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top] as [number, number];
  };
  const updateMeters = () => {
    progBar.style.width = `${Math.round(progress() * 100)}%`;
    tensBar.style.width = `${Math.min(100, tension)}%`;
    // fish shadow swims toward the boat as you reel
    const k = progress();
    shadow.style.left = `${tx + (520 - tx) * k}px`;
    shadow.style.top = `${ty + 16 + (330 - ty) * k}px`;
    shadow.style.width = `${90 + k * 80}px`;
    shadow.style.height = `${34 + k * 24}px`;
    lineShake = Math.min(1, tension / 80);
    shadow.classList.toggle('thrash', tension > 30);
    scene.armR.classList.toggle('strain', tension > 55);
  };
  const judge = (n: Note, dt: number) => {
    n.judged = true;
    const [zx, zy] = zoneScreen();
    if (Math.abs(dt) <= PERFECT) { perfect++; n.el.classList.add('hit-perfect'); scene.pop('PERFECT', zx, zy + 46, 'small perfect'); buzz('perfect'); }
    else { good++; n.el.classList.add('hit-good'); scene.pop(dt < 0 ? 'EARLY' : 'LATE', zx, zy + 46, 'small good'); buzz('tap'); }
    pluck(n.midi, c ? c.currentTime : 0, 'banjo', 0.9);
    zone.classList.remove('hit'); void zone.offsetWidth; zone.classList.add('hit');
    scene.armAnim('crank', 160);
    tension = Math.max(0, tension - 4);
    updateMeters();
  };
  const fail = (n: Note | null) => {
    buzz('miss');
    if (n) { n.judged = true; n.el.classList.add('missed'); miss++; }
    tension += n ? 22 : 9;
    sfx.miss();
    const [zx, zy] = zoneScreen();
    scene.pop(n ? 'MISS' : 'CLUNK', zx, zy + 46, 'small bad');
    if (n) ripple(parseFloat(shadow.style.left), parseFloat(shadow.style.top));
    scene.shake('small');
    updateMeters();
    if (tension >= 100) { snapped = true; scene.camKick(-3, 12); }
  };

  const offTap = onTap((tMs) => {
    // players hear the music late on Bluetooth etc.; the calibrated offset shifts taps back
    const t = Math.min(performance.now(), tMs || performance.now()) - settings.offsetMs;
    let best: Note | null = null;
    let bestDt = Infinity;
    for (const n of resp) {
      if (n.judged) continue;
      const dt = t - n.t;
      if (Math.abs(dt) < Math.abs(bestDt)) { best = n; bestDt = dt; }
    }
    if (best && Math.abs(bestDt) <= GOOD) judge(best, bestDt);
    else if (isRespBar(t)) fail(null);
  }, scene.stage);

  const isRespBar = (t: number) => {
    const b = Math.floor((t - T0) / bar);
    return b >= 1 && b % 2 === 0 && t < end;
  };

  // animation loop
  let lastTag = '';
  await new Promise<void>(res => {
    const frame = () => {
      const now = performance.now();
      // read layout once per frame; reading it between style writes forced a relayout per note
      const W = laneW();
      const zx = Math.max(46, W * 0.12);
      const span = W - zx;
      for (const n of notes) {
        const x = zx + ((n.t - now) / travel) * span;
        const off = x > W + 60 || (x < -80 && n.judged);
        if (off !== n.off) { n.off = off; n.el.style.display = off ? 'none' : ''; }
        if (!off) n.el.style.transform = `translateX(${x.toFixed(1)}px)`;
        if (n.midi >= 0 && n.kind === 'call' && !n.judged && now >= n.t) { n.judged = true; n.el.classList.add('done'); }
        if (n.kind === 'resp' && !n.judged) {
          if (debug.autoplay === 'perfect' && now >= n.t) judge(n, 0);
          else if (debug.autoplay === 'sloppy' && now >= n.t + 20) { if (Math.random() < 0.55) judge(n, 100); else fail(n); }
          else if (now - n.t > GOOD) fail(n);
        }
      }
      const b = Math.floor((now - T0) / bar);
      const label = now < T0 ? 'Get ready' : b === 0 ? 'Count in: 1 2 3 4' : b >= totalBars ? '' : b % 2 === 1 ? 'Their lick: listen' : 'Your turn: tap the picks!';
      if (label !== lastTag) {
        lastTag = label;
        tag.textContent = label;
        tag.style.left = '50%'; tag.style.transform = 'translateX(-50%)';
        lane.dataset.phase = b % 2 === 1 ? 'call' : 'resp';
      }
      if (snapped || now > end) { res(); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  offTap();
  ro?.disconnect();

  if (snapped && bus && c) {
    bus.gain.setTargetAtTime(0, c.currentTime, 0.03);
    sfx.snap();
    buzz('snap');
    scene.flash('#c8483c');
    scene.shake('big');
  }
  window.setTimeout(() => { setBandOutput(null); try { bus?.disconnect(); } catch { /* ignore */ } }, snapped ? 300 : 3000);
  lane.remove();
  hud.remove();
  const score = snapped ? Math.min(progress(), 0.25) : progress();
  return { score, perfect, good, miss, total, snapped };
}

function ripple(x: number, y: number): void {
  for (let i = 0; i < 2; i++) {
    window.setTimeout(() => {
      const r = el('div', 'ripple', '');
      r.style.left = `${x}px`; r.style.top = `${y}px`;
      scene.worldFx.appendChild(r);
      window.setTimeout(() => r.remove(), 1300);
    }, i * 250);
  }
}

export function el(tag: string, cls: string, html: string): HTMLDivElement {
  const e = document.createElement(tag) as HTMLDivElement;
  e.className = cls;
  e.innerHTML = html;
  return e;
}

/** The catch bursts out of the water, then a title card slams in while the world holds its breath. */
export async function reveal(enemyKey: string, boss?: string): Promise<void> {
  scene.armAnim('yank', 500);
  sfx.splash(true);
  await wait(200);
  const e = scene.showEnemy(enemyKey);
  e.classList.add('burst');
  splashCrown();
  scene.shake('big');
  scene.camKick(1.2, 7);
  await wait(700);
  e.classList.remove('burst');
  const def = ENEMIES[enemyKey];
  const name = boss ? boss.split(',')[0] : def?.name ?? enemyKey;
  const title = (boss ? boss.split(',')[1]?.trim() : undefined) ?? def?.title ?? '';
  const card = el('div', `intro-card${boss ? ' boss' : ''}`, `<div class="stripe"></div><small>${boss ? 'Boss fish' : 'On the line'}</small><b>${name}</b><em>${title}</em>`);
  card.setAttribute('role', 'status');
  scene.ui.appendChild(card);
  scene.stage.classList.add('freeze');
  sfx.punch(true);
  await wait(waitScale(boss ? 1500 : 1050));
  scene.stage.classList.remove('freeze');
  card.classList.add('out');
  await wait(260);
  card.remove();
}

/** A crown of water and flying droplets where the catch breaks the surface. */
function splashCrown(): void {
  if (settings.reduceMotion) return;
  const fx = scene.worldFx;
  const crown = el('div', 'splash-crown', '');
  fx.appendChild(crown);
  for (let i = 0; i < 16; i++) {
    const d = document.createElement('i');
    const a = Math.PI * (0.1 + 0.8 * (i / 15)) + rand(-0.12, 0.12);
    const dist = rand(90, 190);
    const dx = -Math.cos(a) * dist, top = -Math.sin(a) * dist * 1.25;
    d.style.width = d.style.height = `${rand(9, 20).toFixed(0)}px`;
    crown.appendChild(d);
    d.animate([
      { transform: 'translate(0, 0) scale(.6)', opacity: 1 },
      { transform: `translate(${(dx * 0.7).toFixed(0)}px, ${top.toFixed(0)}px) scale(1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx.toFixed(0)}px, ${(top * 0.2 + 40).toFixed(0)}px) scale(.7, 1.2)`, opacity: 0 },
    ], { duration: rand(700, 1000), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  }
  window.setTimeout(() => crown.remove(), 1200);
}
