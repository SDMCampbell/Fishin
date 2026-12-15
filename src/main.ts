import './styles.css';
import { newRun } from './game/run';
import { chooseReward } from './ui/rewards';
import { JUNK } from './game/data';
import { pick } from './game/rng';
import { expose } from './debug';
import { mountCorner } from './ui/corner';
import { runFight } from './ui/fight';
import { el, reveal, runLure } from './ui/lure';
import { scene, wait } from './ui/scene';
import { showTitle } from './ui/title';

async function main(): Promise<void> {
  const app = document.getElementById('app')!;
  scene.mount(app);
  mountCorner(scene.stage);
  for (;;) {
    await showTitle();
    const run = newRun();
    const p = run.player;
    let caught = 0;
    for (;;) {
      const key = pick(JUNK);
      const r = await runLure({ tier: 0, windowMul: run.rodWindow });
      await reveal(key);
      const res = await runFight(p, key, r);
      if (res === 'lose') break;
      caught++;
      await chooseReward(run);
      await scene.setArm('rod');
    }
    const bo = el('div', 'blackout', `<h2>YOU BLACKED OUT</h2><p>You beat ${caught} things out of the lake before one beat you back.</p><button class="btn">Back to the dock</button>`);
    scene.ui.appendChild(bo);
    (bo.querySelector('button') as HTMLButtonElement).focus();
    await new Promise<void>(res => bo.querySelector('button')!.addEventListener('click', () => res()));
    bo.remove();
    scene.clearEnemy();
    await wait(100);
  }
}

expose('scene', scene);
main();
