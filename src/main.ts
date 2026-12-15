import './styles.css';
import { expose } from './debug';
import { mountCorner } from './ui/corner';
import { el, reveal, runLure } from './ui/lure';
import { scene, wait } from './ui/scene';
import { showTitle } from './ui/title';

const JUNK = ['boot', 'sponge', 'starfish', 'tincan', 'sock'];
const NAMES: Record<string, string> = { boot: 'Old Boot', sponge: 'Scrubs', starfish: 'Five-Point Frank', tincan: 'Rusty', sock: 'Wet Sock' };

async function main(): Promise<void> {
  const app = document.getElementById('app')!;
  scene.mount(app);
  mountCorner(scene.stage);
  await showTitle();
  let i = 0;
  for (;;) {
    const key = JUNK[i++ % JUNK.length];
    const r = await runLure({ tier: 0 });
    await reveal(key);
    const verdict = r.snapped ? 'LINE SNAPPED!' : r.score >= 0.9 ? 'PERFECT REEL!' : r.score >= 0.6 ? 'NICE REELING' : 'SLOPPY REEL';
    const b = el('div', 'banner', `${verdict}<small>You caught ${NAMES[key]} (${r.perfect} perfect, ${r.good} ok, ${r.miss} missed)</small>`);
    scene.ui.appendChild(b);
    scene.talk(1400);
    await scene.setArm('fist');
    await wait(1200);
    const again = el('div', 'menu-again', '<button class="btn">Fish again</button>');
    again.style.cssText = 'position:absolute;left:50%;bottom:8%;transform:translateX(-50%)';
    scene.ui.appendChild(again);
    (again.firstElementChild as HTMLButtonElement).focus();
    await new Promise<void>(res => again.firstElementChild!.addEventListener('click', () => res()));
    again.remove(); b.remove();
    scene.enemyEl()?.classList.add('sink');
    await wait(600);
    scene.clearEnemy();
  }
}

expose('scene', scene);
main();
