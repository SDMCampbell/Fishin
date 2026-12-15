// Ambient life on the lake: sunbeam motes (fireflies at dusk, spores in the
// toxic zone), fish plips and the odd jumper, and a dragonfly that drops by.
// Everything is decorative, cheap (CSS/WAAPI on a handful of nodes) and off
// under reduce-motion or a hidden tab.
import { scene } from './scene';
import { settings } from '../settings';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const SUN_X: Record<string, number> = { gold: 685, dusk: 771, toxic: 289 };

let started = false;

export function startAmbient(): void {
  if (started) return;
  started = true;
  const back = scene.world.querySelector('.world-fx-back') as HTMLDivElement;
  const motes = document.createElement('div');
  motes.className = 'layer motes';
  back.before(motes);
  for (let i = 0; i < 14; i++) {
    const m = document.createElement('i');
    m.style.setProperty('--dx', `${rnd(-40, 40).toFixed(0)}px`);
    m.style.setProperty('--dy', `${rnd(-90, -30).toFixed(0)}px`);
    m.style.animationDuration = `${rnd(5, 9).toFixed(1)}s, ${rnd(1.6, 3.2).toFixed(1)}s`;
    m.style.animationDelay = `${rnd(-9, 0).toFixed(1)}s, ${rnd(-3, 0).toFixed(1)}s`;
    motes.appendChild(m);
  }
  const placeMotes = () => {
    const sx = SUN_X[scene.zone] ?? 600;
    const dusk = scene.zone !== 'gold';
    motes.querySelectorAll('i').forEach((m) => {
      const el = m as HTMLElement;
      // Gold: motes hang in the sun column. Dusk/toxic: fireflies/spores scattered over the near water.
      const x = dusk ? rnd(60, 980) : sx + rnd(-170, 170);
      el.style.left = `${x.toFixed(0)}px`;
      el.style.top = `${rnd(dusk ? 200 : 130, 380).toFixed(0)}px`;
    });
  };
  placeMotes();
  let lastZone = scene.zone;

  const quiet = () => settings.reduceMotion || document.hidden;

  const plip = () => {
    window.setTimeout(plip, rnd(2200, 5200));
    if (lastZone !== scene.zone) { lastZone = scene.zone; placeMotes(); }
    if (quiet()) return;
    const vis = scene.visibleWorld();
    const y = rnd(205, 300);
    const x = rnd(Math.max(vis.x0 + 30, 0), Math.min(vis.x1 - 30, 1040));
    if (Math.abs(x - 520) < 150 && scene.enemyKey) return; // keep clear of the enemy
    const k = 0.35 + (y - 186) / 140; // nearer = bigger
    const p = document.createElement('div');
    p.className = 'plip';
    p.style.left = `${x.toFixed(0)}px`;
    p.style.top = `${y.toFixed(0)}px`;
    p.style.setProperty('--k', k.toFixed(2));
    const jump = Math.random() < 0.3;
    p.innerHTML = '<i></i><i></i>' + (jump ? `<svg class="jumper" viewBox="-12 -6 24 12"><path d="M-10 0 Q-2 -6 7 -1 L11 -5 L10 0 L11 5 L7 1 Q-2 6 -10 0Z"/></svg>` : '');
    if (jump) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      const f = p.querySelector('.jumper') as SVGElement;
      f.style.scale = `${dir} 1`;
      f.animate([
        { transform: `translate(${-26 * dir}px, 0) rotate(${-40 * dir}deg)`, opacity: 1 },
        { transform: `translate(0px, -34px) rotate(0deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${26 * dir}px, 0) rotate(${40 * dir}deg)`, opacity: 1, offset: 0.95 },
        { transform: `translate(${28 * dir}px, 6px) rotate(${50 * dir}deg)`, opacity: 0 },
      ], { duration: 700, easing: 'linear' });
      p.classList.add('late');
    }
    back.appendChild(p);
    window.setTimeout(() => p.remove(), 2600);
  };
  window.setTimeout(plip, 1500);

  const fly = () => {
    window.setTimeout(fly, rnd(9000, 17000));
    if (quiet() || scene.zone === 'toxic') return;
    const vis = scene.visibleWorld();
    const d = document.createElement('div');
    d.className = 'dragonfly';
    d.innerHTML = '<svg viewBox="-20 -14 40 28"><g class="wings"><ellipse cx="-4" cy="-7" rx="3" ry="9" transform="rotate(-60 -4 -7)"/><ellipse cx="3" cy="-7" rx="3" ry="9" transform="rotate(60 3 -7)"/><ellipse cx="-4" cy="7" rx="3" ry="8" transform="rotate(60 -4 7)"/><ellipse cx="3" cy="7" rx="3" ry="8" transform="rotate(-60 3 7)"/></g><path class="body" d="M-16 0 L8 0" /><circle class="body" cx="10" cy="0" r="3.4"/></svg>';
    scene.worldFx.appendChild(d);
    const fromLeft = Math.random() < 0.5;
    const x0 = fromLeft ? vis.x0 - 40 : vis.x1 + 40;
    const x3 = fromLeft ? vis.x1 + 40 : vis.x0 - 40;
    const pts = [x0, rnd(300, 700), rnd(300, 700), x3];
    const ys = [rnd(150, 300), rnd(140, 260), rnd(160, 280), rnd(120, 260)];
    const face = fromLeft ? 1 : -1;
    const frames = pts.map((x, i) => ({ transform: `translate(${x.toFixed(0)}px, ${ys[i].toFixed(0)}px) scale(${face}, 1) rotate(${rnd(-12, 12).toFixed(0)}deg)` }));
    // hover: repeat the middle points so it pauses mid-air
    const k = [frames[0], frames[1], frames[1], frames[2], frames[2], frames[3]];
    const a = d.animate(k.map((f, i) => ({ ...f, offset: [0, 0.25, 0.42, 0.58, 0.75, 1][i] })), { duration: rnd(4200, 6000), easing: 'ease-in-out' });
    a.onfinish = () => d.remove();
  };
  window.setTimeout(fly, 5000);
}
