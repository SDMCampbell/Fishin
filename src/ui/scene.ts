// The first-person lake: layered painted SVGs in a scaled "world", plus the
// player's arms and effect layers in screen space.
import { WaterGL } from './water';
import { settings } from '../settings';
import { artEl } from '../art';

export const WORLD_W = 1040;
export const WORLD_H = 450;
export const HORIZON = 190;
/** Camera group: scaled up a little around this origin so rolling never shows an edge. */
const CAM_SCALE = 1.05, CAM_OX = 520, CAM_OY = 250;

export type Zone = 'gold' | 'dusk' | 'toxic';
export type Face = 'idle' | 'talk' | 'hurt';
export type ArmKind = 'fist' | 'rod' | 'open' | 'beer' | 'cig' | 'knuckles' | 'bat' | 'hooksword' | 'flaregun' | 'dynamite' | 'none';

const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;

class Scene {
  stage!: HTMLDivElement;
  world!: HTMLDivElement;
  sky!: HTMLDivElement;
  enemySlot!: HTMLDivElement;
  worldFx!: HTMLDivElement;
  boat!: HTMLDivElement;
  armR!: HTMLDivElement;
  armL!: HTMLDivElement;
  screenFx!: HTMLDivElement;
  /** Above the UI: damage splats, ribbons and comic words must not hide under the enemy's sign. */
  fxTop!: HTMLDivElement;
  ui!: HTMLDivElement;
  lineSvg!: SVGSVGElement;
  water: WaterGL | null = null;
  cam!: HTMLDivElement;
  shoreEl!: HTMLDivElement;
  camRoll = 0;
  camHeave = 0;
  /** Spring impulses on top of the idle swell: [roll deg, heave px] and their velocities. */
  private kick = { r: 0, h: 0, vr: 0, vh: 0 };
  scale = 1;
  offX = 0;
  offY = 0;
  zone: Zone = 'gold';
  armKind: ArmKind = 'none';
  private armToken = 0;
  enemyKey: string | null = null;
  private talkTimer = 0;

  mount(root: HTMLElement): void {
    root.innerHTML = `
      <div id="stage" class="zone-gold">
        <div id="world">
          <div class="cam">
          <div class="layer sky"></div>
          <div class="layer shore"></div>
          <div class="layer haze"></div>
          <div class="layer water"></div>
          <div class="layer sun-glint"></div>
          <div class="layer waves a"></div>
          <div class="layer waves b"></div>
          <div class="layer sunlight"><i class="bloom"></i><i class="rays"></i></div>
          <div class="layer world-fx-back"></div>
          <div class="enemy-slot"></div>
          <div class="layer world-fx"></div>
          </div>
          <div class="layer boat"></div>
        </div>
        <div class="vignette"></div>
        <svg class="line-layer" aria-hidden="true"><path class="fishing-line" d=""/></svg>
        <div class="arm arm-l hidden"></div>
        <div class="arm arm-r hidden"></div>
        <div class="screen-fx"></div>
        <div id="ui"></div>
        <div class="screen-fx fx-top"></div>
      </div>
      <div id="rotate"><div class="phone"></div><p>Turn your phone sideways.<br><small>Fishin' is a landscape game.</small></p></div>`;
    this.stage = $('#stage', root);
    this.world = $('#world', root);
    this.sky = $('.sky', this.world);
    this.enemySlot = $('.enemy-slot', this.world);
    this.worldFx = $('.world-fx', this.world);
    this.boat = $('.boat', this.world);
    this.cam = $('.cam', this.world);
    this.shoreEl = $('.shore', this.world);
    this.armR = $('.arm-r', this.stage);
    this.armL = $('.arm-l', this.stage);
    this.screenFx = $('.screen-fx', this.stage);
    this.fxTop = $('.fx-top', this.stage);
    this.ui = $('#ui', this.stage);
    this.lineSvg = this.stage.querySelector('.line-layer') as SVGSVGElement;

    $('.shore', this.world).appendChild(artEl('bg/shore'));
    $('.water', this.world).appendChild(artEl('bg/water'));
    this.water = WaterGL.create();
    if (this.water) { $('.water', this.world).prepend(this.water.canvas); this.stage.classList.add('gl'); this.water.start(); }
    $('.waves.a', this.world).appendChild(artEl('bg/waves', '', true));
    $('.waves.b', this.world).appendChild(artEl('bg/waves', '', true));
    this.setZone('gold');
    this.setBoat(1);
    window.addEventListener('resize', () => this.layout());
    window.visualViewport?.addEventListener('resize', () => this.layout());
    this.layout();
    this.startCamera();
    this.startBlinking();
  }

  /** Shove the boat camera: roll in degrees, heave in world px. It springs back on its own. */
  camKick(roll: number, heave: number): void {
    if (settings.reduceMotion) return;
    this.kick.vr += roll * 14;
    this.kick.vh += heave * 14;
  }

  /** Blink every few seconds while the enemy is idle (eyes found by markEyes). */
  private startBlinking(): void {
    const loop = () => {
      window.setTimeout(loop, 2200 + Math.random() * 3200);
      const el = this.enemyEl();
      if (!el || el.dataset.face !== 'idle' || settings.reduceMotion || document.hidden) return;
      el.classList.add('blink');
      window.setTimeout(() => el.classList.remove('blink'), 130);
      if (Math.random() < 0.25) window.setTimeout(() => { el.classList.add('blink'); window.setTimeout(() => el.classList.remove('blink'), 110); }, 260);
    };
    window.setTimeout(loop, 2000);
  }

  /** The camera rides the boat: the horizon slowly rolls and heaves, far layers move less. */
  private startCamera(): void {
    const t0 = performance.now();
    let last = t0, lastWrite = 0, lastKey = '';
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = settings.reduceMotion || document.hidden ? 0 : 1;
      // damped spring (about 2.2 Hz, settles in under a second)
      const K = 190, D = 9, q = this.kick;
      q.vr += (-K * q.r - D * q.vr) * dt; q.r += q.vr * dt;
      q.vh += (-K * q.h - D * q.vh) * dt; q.h += q.vh * dt;
      this.camRoll = k * (Math.sin(t * 0.97) * 0.55 + Math.sin(t * 0.41 + 1) * 0.25 + q.r);
      this.camHeave = k * (Math.sin(t * 1.46) * 3.2 + Math.sin(t * 0.63) * 1.6 + q.h);
      // Style writes cost a recalc each time: write at about 30 fps, and only when the camera moved.
      const settled = Math.abs(q.vr) + Math.abs(q.vh) < 0.05;
      if (now - lastWrite > (settled ? 33 : 15)) {
        const key = `${this.camRoll.toFixed(2)}|${this.camHeave.toFixed(1)}`;
        if (key !== lastKey) {
          lastKey = key;
          this.cam.style.transform = `translate(0px, ${this.camHeave.toFixed(1)}px) rotate(${this.camRoll.toFixed(2)}deg) scale(${CAM_SCALE})`;
          this.sky.style.translate = `0 ${(-this.camHeave * 0.55).toFixed(1)}px`;
          this.shoreEl.style.translate = `0 ${(-this.camHeave * 0.35).toFixed(1)}px`;
        }
        lastWrite = now;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** Fit the 1040x450 world to the screen like background-size: cover, anchored at the bottom. */
  layout(): void {
    const W = this.stage.clientWidth;
    const H = this.stage.clientHeight;
    this.scale = Math.max(W / WORLD_W, H / WORLD_H);
    this.offX = (W - WORLD_W * this.scale) / 2;
    this.offY = H - WORLD_H * this.scale;
    this.world.style.transform = `translate(${this.offX}px, ${this.offY}px) scale(${this.scale})`;
    this.lineSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.water?.resize(WORLD_W * this.scale, (WORLD_H - 186) * this.scale);
    this.stage.style.setProperty('--vh', `${H / 100}px`);
  }

  worldToScreen(x: number, y: number): [number, number] {
    // Apply the camera's roll/heave around its origin, then the world fit.
    const a = this.camRoll * Math.PI / 180, c = Math.cos(a) * CAM_SCALE, s = Math.sin(a) * CAM_SCALE;
    const dx = x - CAM_OX, dy = y - CAM_OY;
    const wx = CAM_OX + c * dx - s * dy, wy = CAM_OY + s * dx + c * dy + this.camHeave;
    return [this.offX + wx * this.scale, this.offY + wy * this.scale];
  }

  /** Visible part of the world, in world units. */
  visibleWorld(): { x0: number; x1: number; y0: number } {
    const W = this.stage.clientWidth;
    return { x0: -this.offX / this.scale, x1: (W - this.offX) / this.scale, y0: -this.offY / this.scale };
  }

  setZone(z: Zone): void {
    this.zone = z;
    this.sky.innerHTML = '';
    this.sky.appendChild(artEl(`bg/sky-${z}`));
    this.stage.classList.remove('zone-gold', 'zone-dusk', 'zone-toxic');
    this.stage.classList.add(`zone-${z}`);
    this.water?.setZone(z);
  }

  setBoat(n: 1 | 2 | 3): void {
    this.boat.innerHTML = '';
    this.boat.appendChild(artEl(`bg/boat-${n}`));
  }

  // --- arms -------------------------------------------------------------

  /** Swap what the right hand holds: the arm ducks out of view and comes back. */
  async setArm(kind: ArmKind, instant = false): Promise<void> {
    const token = ++this.armToken;
    if (kind === this.armKind && !instant) return;
    const el = this.armR;
    if (!instant && this.armKind !== 'none') {
      el.classList.add('lowered');
      await wait(220);
      if (token !== this.armToken) return;
    }
    this.armKind = kind;
    el.innerHTML = '';
    el.className = `arm arm-r arm-${kind}`;
    if (kind === 'none') { el.classList.add('hidden'); return; }
    el.appendChild(artEl(`arms/${kind}`));
    el.classList.add('lowered');
    void el.offsetWidth;
    el.classList.remove('lowered');
    if (!instant) await wait(260);
  }

  /** Bring the left (mirrored) arm in holding something, run an animation class, then drop it. */
  async leftArm(kind: ArmKind, anim: string, ms: number): Promise<void> {
    const el = this.armL;
    el.innerHTML = '';
    el.className = `arm arm-l arm-${kind} lowered`;
    el.appendChild(artEl(`arms/${kind}`, '', true));
    void el.offsetWidth;
    el.classList.remove('lowered');
    el.classList.add(anim);
    await wait(ms);
    el.classList.add('lowered');
    await wait(250);
    el.classList.add('hidden');
  }

  /** Play a one-shot CSS animation class on the right arm. */
  async armAnim(cls: string, ms: number): Promise<void> {
    const el = this.armR;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    await wait(ms);
    el.classList.remove(cls);
  }

  /** Screen position of a point inside the right arm's SVG (360x520 viewBox). */
  armPoint(x: number, y: number): [number, number] {
    const svg = this.armR.querySelector('svg');
    if (!svg) return [0, 0];
    const m = (svg as SVGSVGElement).getScreenCTM();
    const stageR = this.stage.getBoundingClientRect();
    if (!m) return [0, 0];
    const p = new DOMPoint(x, y).matrixTransform(m);
    return [p.x - stageR.left, p.y - stageR.top];
  }

  // --- enemy --------------------------------------------------------------

  showEnemy(key: string): HTMLDivElement {
    this.enemySlot.innerHTML = '';
    this.enemyKey = key;
    const wrap = document.createElement('div');
    wrap.className = `enemy enemy-${key}`;
    const art = artEl(`enemies/${key}`, 'enemy-art', true);
    wrap.appendChild(art);
    const splash = artEl('bg/splash', 'enemy-splash', true);
    wrap.appendChild(splash);
    this.enemySlot.appendChild(wrap);
    this.setFace('idle');
    markEyes(art);
    return wrap;
  }

  clearEnemy(): void {
    this.enemySlot.innerHTML = '';
    this.enemyKey = null;
    this.stopTalking();
  }

  enemyEl(): HTMLDivElement | null {
    return this.enemySlot.querySelector('.enemy');
  }

  setFace(face: Face): void {
    const el = this.enemyEl();
    if (!el) return;
    el.dataset.face = face;
  }

  /** Flap the mouth between idle and talk for ms. */
  talk(ms: number): void {
    this.stopTalking();
    const start = performance.now();
    let open = false;
    const tick = () => {
      if (performance.now() - start > ms) { this.setFace('idle'); return; }
      open = !open;
      this.setFace(open ? 'talk' : 'idle');
      this.talkTimer = window.setTimeout(tick, open ? 120 + Math.random() * 60 : 70 + Math.random() * 60);
    };
    tick();
  }

  stopTalking(): void {
    clearTimeout(this.talkTimer);
  }

  async enemyAnim(cls: string, ms: number): Promise<void> {
    const el = this.enemyEl();
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    await wait(ms);
    el.classList.remove(cls);
  }

  // --- allies -------------------------------------------------------------

  showAllies(ids: string[]): void {
    this.world.querySelectorAll('.ally').forEach(a => a.remove());
    ids.forEach((id, i) => {
      const a = artEl(`allies/${id}`, `ally ally-${id} slot-${i}`, true);
      a.dataset.ally = id;
      this.world.insertBefore(a, this.boat);
    });
  }

  async allyAnim(id: string, cls: string, ms: number): Promise<void> {
    const a = this.world.querySelector(`.ally[data-ally="${id}"]`) as HTMLElement | null;
    if (!a) return;
    a.classList.remove(cls); void a.offsetWidth; a.classList.add(cls);
    await wait(ms);
    a.classList.remove(cls);
  }

  allyCenter(id: string): [number, number] {
    const a = this.world.querySelector(`.ally[data-ally="${id}"]`);
    const sr = this.stage.getBoundingClientRect();
    if (!a) return [sr.width * 0.3, sr.height * 0.5];
    const r = a.getBoundingClientRect();
    return [r.left + r.width / 2 - sr.left, r.top + r.height * 0.3 - sr.top];
  }

  // --- effects ---------------------------------------------------------------

  shake(strength: 'small' | 'big' = 'small'): void {
    if (settings.reduceMotion) return;
    this.stage.classList.remove('shake-small', 'shake-big');
    void this.stage.offsetWidth;
    this.stage.classList.add(`shake-${strength}`);
    window.setTimeout(() => this.stage.classList.remove(`shake-${strength}`), 450);
  }

  flash(color: string, ms = 260): void {
    const f = document.createElement('div');
    f.className = 'flash';
    f.style.background = color;
    f.style.animationDuration = `${ms}ms`;
    this.screenFx.appendChild(f);
    window.setTimeout(() => f.remove(), ms + 50);
  }

  /** Red paint slapped into the screen corners when you get hit. */
  hurtEdge(big = false): void {
    const h = document.createElement('div');
    h.className = `hurt-edge ${big ? 'big' : ''}`;
    h.innerHTML = ['tl', 'tr', 'bl', 'br'].map(c => `<span class="he-${c}">${splatSvg()}</span>`).join('');
    this.screenFx.appendChild(h);
    window.setTimeout(() => h.remove(), 760);
  }

  /** Floating text at a screen position (px relative to the stage). */
  pop(text: string, x: number, y: number, cls = ''): void {
    const p = document.createElement('div');
    const c = ` ${cls} `;
    const ribbon = / (weak|resist) /.test(c) && c.includes(' small ');
    const splat = !ribbon && / (dmg|crit|heal) /.test(c) && !c.includes(' small ');
    p.className = `pop ${cls}${ribbon ? ' ribbon' : ''}${splat ? ' splat' : ''}`;
    p.style.setProperty('--r', `${Math.round((Math.random() - 0.5) * (ribbon ? 6 : 16))}deg`);
    if (splat) p.innerHTML = `${splatSvg()}<b>${text}</b>`;
    else if (ribbon) p.innerHTML = `<b>${text}</b>`;
    else p.innerHTML = text;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    (splat || ribbon ? this.fxTop : this.screenFx).appendChild(p);
    window.setTimeout(() => p.remove(), 1300);
  }

  /** Comic-book onomatopoeia over a halftone burst. */
  comic(word: string, x: number, y: number, color: string, big = false): void {
    const c = document.createElement('div');
    c.className = `comic ${big ? 'big' : ''}`;
    c.style.left = `${x}px`; c.style.top = `${y}px`;
    c.style.setProperty('--c', color);
    c.style.setProperty('--r', `${Math.round((Math.random() - 0.5) * 24)}deg`);
    c.innerHTML = `<i></i><span>${word}</span>`;
    this.fxTop.appendChild(c);
    window.setTimeout(() => c.remove(), 700);
  }

  /** Freeze every animation for a beat so hits land. */
  hitstop(ms = 90, zoom = false): void {
    if (settings.reduceMotion) zoom = false;
    this.stage.classList.add('hitstop');
    if (zoom) this.stage.classList.add('punchin');
    window.setTimeout(() => this.stage.classList.remove('hitstop'), ms);
    if (zoom) window.setTimeout(() => this.stage.classList.remove('punchin'), 260);
  }

  /** A comic impact burst at a screen point. */
  impact(x: number, y: number, cls = ''): void {
    const b = document.createElement('div');
    b.className = `impact ${cls}`;
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    b.innerHTML = `<svg viewBox="-50 -50 100 100"><path d="M0-46L10-18L38-30L22-6L48 6L18 14L26 42L2 22L-16 44L-14 16L-44 18L-22 -2L-40-26L-12-18Z" fill="#ffd98a" stroke="#2c222b" stroke-width="5" stroke-linejoin="round"/><path d="M0-26L6-10L20-16L12-2L26 4L10 8L14 24L1 12L-9 25L-8 9L-24 10L-12-1L-22-14L-7-10Z" fill="#fff1c9"/></svg>`;
    this.screenFx.appendChild(b);
    window.setTimeout(() => b.remove(), 500);
  }

  /** Bits that fly off a hit: sparks/slivers/embers by move type, plus debris from what got hit. */
  particles(x: number, y: number, moveType: string, enemyType: string, big = false): void {
    const n = Math.round((big ? 16 : 10) * (settings.reduceMotion ? 0.5 : 1));
    const frag = document.createDocumentFragment();
    const made: HTMLElement[] = [];
    const spawn = (cls: string, i: number, total: number, speed: number, fall: number) => {
      const a = (i / total) * Math.PI * 2 + Math.random() * 0.6;
      const d = speed * (0.6 + Math.random() * 0.6) * (big ? 1.35 : 1);
      const pt = document.createElement('i');
      pt.className = `pt ${cls}`;
      pt.style.left = `${x}px`; pt.style.top = `${y}px`;
      pt.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      pt.style.setProperty('--dy', `${Math.sin(a) * d * 0.8}px`);
      pt.style.setProperty('--fall', `${fall}px`);
      pt.style.setProperty('--r', `${(a * 180) / Math.PI}deg`);
      pt.style.animationDuration = `${420 + Math.random() * 260}ms`;
      frag.appendChild(pt);
      made.push(pt);
    };
    const fw = moveType === 'fw';
    for (let i = 0; i < (fw ? 22 : n); i++) spawn(`pt-${moveType}`, i, fw ? 22 : n, moveType === 'hot' ? 70 : fw ? 130 : 95, moveType === 'hot' ? -50 : fw ? 60 : 30);
    const debris = fw ? 0 : big ? 6 : 3;
    for (let i = 0; i < debris; i++) spawn(`pt-d-${enemyType}`, i, debris, 75, 90);
    this.screenFx.appendChild(frag);
    window.setTimeout(() => made.forEach(el => el.remove()), 800);
  }

  /** Center of the enemy on screen. */
  enemyCenter(): [number, number] {
    const el = this.enemyEl()?.querySelector('.enemy-art');
    const sr = this.stage.getBoundingClientRect();
    if (!el) return [sr.width / 2, sr.height * 0.4];
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2 - sr.left, r.top + r.height * 0.45 - sr.top];
  }

  setLine(d: string): void {
    (this.lineSvg.firstElementChild as SVGPathElement).setAttribute('d', d);
  }
}

export const scene = new Scene();

/** A lumpy paint splat (ink outline, two-tone fill, a few drops) behind a damage number. */
function splatSvg(): string {
  const pts = 11, off = Math.random() * 6.28, a: [number, number][] = [];
  for (let i = 0; i < pts; i++) {
    const t = off + (i / pts) * Math.PI * 2, m = i % 2 ? 0.78 + Math.random() * 0.12 : 0.95 + Math.random() * 0.12;
    a.push([Math.cos(t) * 44 * m, Math.sin(t) * 34 * m]);
  }
  const mid = (i: number) => { const p = a[i % pts], q = a[(i + 1) % pts]; return `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; };
  let d = `M${mid(0)}`;
  for (let i = 1; i <= pts; i++) d += `Q${a[i % pts][0].toFixed(1)} ${a[i % pts][1].toFixed(1)} ${mid(i)}`;
  const drops = [0, 1, 2].map(() => { const t = Math.random() * 6.28, r = 50 + Math.random() * 8; return `<circle cx="${(Math.cos(t) * r).toFixed(1)}" cy="${(Math.sin(t) * r * 0.8).toFixed(1)}" r="${(2.5 + Math.random() * 3).toFixed(1)}"/>`; }).join('');
  return `<svg class="splat-bg" viewBox="-60 -50 120 100" aria-hidden="true"><g class="sp-drop">${drops}</g><path class="sp-out" d="${d}"/><path class="sp-in" d="${d}" transform="translate(-5 -5) scale(.8)"/></svg>`;
}

export function wait(ms: number): Promise<void> {
  return new Promise(r => window.setTimeout(r, ms));
}

/** Find the eyes in an enemy's idle face: light, roundish shapes with a darker
 *  pupil centred inside. Tag them (and what sits inside them) so CSS can squash
 *  them shut for a blink. Elements that carry their own transform are skipped. */
function markEyes(art: HTMLElement): void {
  const face = art.querySelector('.face-idle') as SVGGElement | null;
  if (!face) return;
  const shapes = Array.from(face.querySelectorAll('circle, ellipse, path')) as SVGGraphicsElement[];
  const lum = (el: Element) => {
    const f = getComputedStyle(el).fill || '';
    if (/url\(.*eye/i.test(f)) return 0.95; // eyeball gradients are named *-eye
    const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(f);
    if (!m) return -1;
    return (0.3 * +m[1] + 0.59 * +m[2] + 0.11 * +m[3]) / 255;
  };
  const box = (el: SVGGraphicsElement) => { try { return el.getBBox(); } catch { return null; } };
  const tagged = new Set<Element>();
  for (const s of shapes) {
    if (lum(s) < 0.82) continue;
    const b = box(s);
    if (!b || b.width < 6 || b.height < 6) continue;
    const ar = b.width / b.height;
    if (ar < 0.55 || ar > 1.8) continue;
    const inside = shapes.filter(o => {
      if (o === s) return false;
      const ob = box(o);
      if (!ob) return false;
      const cx = ob.x + ob.width / 2, cy = ob.y + ob.height / 2;
      return cx > b.x && cx < b.x + b.width && cy > b.y && cy < b.y + b.height && ob.width < b.width * 0.95;
    });
    if (!inside.some(o => lum(o) >= 0 && lum(o) < 0.35)) continue; // needs a dark pupil
    for (const el of [s, ...inside]) if (!el.getAttribute('transform')) tagged.add(el);
  }
  tagged.forEach(el => el.classList.add('eye-part'));
}
