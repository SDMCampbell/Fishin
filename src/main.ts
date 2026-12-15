import './styles.css';
import { icon } from './art';
import { sfx } from './audio/sfx';
import { pick } from './game/rng';
import { newRun, Run } from './game/run';
import { breather } from './game/combat';
import { catchScale, ZONES } from './game/zones';
import { LURES } from './game/data';
import { debug, expose } from './debug';
import { mountCorner } from './ui/corner';
import { runFight } from './ui/fight';
import { el, reveal, runLure } from './ui/lure';
import { chooseReward } from './ui/rewards';
import { scene, wait } from './ui/scene';
import { showTitle } from './ui/title';

function chip(run: Run, boss: boolean): HTMLDivElement {
  const z = ZONES[run.zone];
  const total = z.catches + 1;
  const dots = Array.from({ length: total }, (_, i) => `<i class="${i < run.fightInZone ? 'done' : i === run.fightInZone ? 'now' : ''} ${i === total - 1 ? 'boss' : ''}"></i>`).join('');
  const c = el('div', 'zone-chip', `<b>${z.name}</b><span class="dots">${dots}</span><span>${boss ? 'BOSS' : `Catch ${run.fightInZone + 1}/${z.catches}`}</span><span class="cl">${icon('clam')}${run.player.clams}</span>${run.lure ? `<span class="lure">${icon(LURES[run.lure.id].icon)}${LURES[run.lure.id].name} &times;${run.lure.casts}</span>` : ''}`);
  scene.ui.appendChild(c);
  return c;
}

async function zoneIntro(run: Run): Promise<void> {
  if (run.zone > 0 && debug.zone === run.zone) { run.player.weapon = ['fists', 'knuckles', 'hooksword', 'flaregun'][run.zone]; run.player.maxHp += run.zone * 15; run.player.hp = run.player.maxHp; run.player.power += run.zone * 2; }
  const z = ZONES[run.zone];
  scene.stage.classList.add('fade');
  await wait(450);
  scene.setZone(z.id);
  scene.stage.classList.remove('fade');
  const b = el('div', 'zone-title', `<small>${run.zone === 3 ? 'Final stretch' : `Zone ${run.zone + 1} of 3`}</small>${z.name}<em>${z.blurb}</em>`);
  scene.ui.appendChild(b);
  sfx.fanfare();
  await wait(2400);
  b.remove();
}

async function playRun(): Promise<{ won: boolean; run: Run }> {
  const run = newRun();
  const p = run.player;
  const dl = new URLSearchParams(location.search).get('lure');
  const di = new URLSearchParams(location.search).get('band');
  const da = new URLSearchParams(location.search).get('allies');
  if (da) run.player.allies = da.split(',');
  if (di) run.instruments = di.split(',') as Run['instruments'];
  if (debug.zone >= 0 && dl && LURES[dl]) run.lure = { id: dl, casts: LURES[dl].casts };
  for (run.zone = debug.zone; run.zone < ZONES.length; run.zone++) {
    const z = debug.short ? { ...ZONES[run.zone], catches: Math.min(1, ZONES[run.zone].catches) } : ZONES[run.zone];
    await zoneIntro(run);
    for (run.fightInZone = 0; run.fightInZone <= z.catches; run.fightInZone++) {
      const boss = run.fightInZone === z.catches;
      const key = boss ? z.boss : pick(z.pool);
      const c = chip(run, boss);
      const inst = new Set(run.instruments);
      const r = await runLure({ tier: boss ? Math.min(2, z.tier + 1) : z.tier, windowMul: run.rodWindow * (inst.has('washboard') ? 1.15 : 1), exchanges: boss ? 4 : 3, layers: inst });
      if (inst.has('jug') && r.perfect) p.hp = Math.min(p.maxHp, p.hp + Math.min(8, r.perfect));
      if (inst.has('harmonica')) p.nerve = Math.min(p.maxNerve, p.nerve + Math.floor(r.perfect / 4));
      c.remove();
      const lure = run.lure?.id ?? null;
      if (run.lure && --run.lure.casts <= 0) run.lure = null;
      if (boss) {
        const bb = el('div', 'banner boss', `BOSS FISH!<small>${z.bossName}</small>`);
        scene.ui.appendChild(bb);
        sfx.bad();
        await reveal(key);
        await wait(1200);
        bb.remove();
      } else await reveal(key);
      const res = await runFight(p, key, r, { scale: boss ? z.bossScale : catchScale(run.fightInZone), boss: boss ? z.bossName : undefined, lure, fiddle: inst.has('fiddle') });
      if (res === 'lose') return { won: false, run };
      if (res === 'win') run.caught++; else run.talked++;
      if (run.zone === ZONES.length - 1) return { won: true, run };
      const h = breather(p);
      if (h > 0) { const [x, y] = [scene.stage.clientWidth / 2, scene.stage.clientHeight * 0.45]; scene.pop(`+${h} GUTS: half a cooler sandwich`, x, y, 'heal small'); sfx.heal(); await wait(900); }
      await chooseReward(run, lure === 'stink' ? 4 : 3);
      await scene.setArm('rod');
    }
  }
  return { won: true, run };
}

async function main(): Promise<void> {
  const app = document.getElementById('app')!;
  scene.mount(app);
  mountCorner(scene.stage);
  for (;;) {
    scene.setZone('gold');
    await showTitle();
    const { won, run } = await playRun();
    const stats = `Beat up ${run.caught}, talked down ${run.talked}, finished with ${run.player.clams} clams.`;
    const screen = won
      ? el('div', 'blackout win', `<h2>KING OF THE LAKE</h2><p>One-Eyed Earl floats belly-up, muttering. The lake is yours. ${stats}</p><button class="btn">Fish again</button>`)
      : el('div', 'blackout', `<h2>YOU BLACKED OUT</h2><p>Marge from the bait shack fished you out of the lake again. She kept your rod, your weapons and your tricks to cover the bar tab. The boat's in your name, though. She can't touch the boat.</p><p class="small">${stats}</p><button class="btn">Back to the dock</button>`);
    scene.ui.appendChild(screen);
    (screen.querySelector('button') as HTMLButtonElement).focus();
    await new Promise<void>(res => screen.querySelector('button')!.addEventListener('click', () => res()));
    screen.remove();
    scene.clearEnemy();
    await scene.setArm('none', true);
  }
}

expose('scene', scene);
main();
