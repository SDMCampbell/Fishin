import './styles.css';
import { icon } from './art';
import { sfx } from './audio/sfx';
import { pick } from './game/rng';
import { applyUpgrades, newRun, Run } from './game/run';
import { loadSave, Save, writeSave } from './game/save';
import { applyBoat, showShack } from './ui/shack';
import { ENEMIES, TYPE_INFO } from './game/data';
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

/** Fish finder: see the catch before casting, and move spots once per zone. */
async function finder(run: Run, key: string, pool: string[]): Promise<string> {
  for (;;) {
    const d = ENEMIES[key]; const t = TYPE_INFO[d.type];
    const box = el('div', 'finder', `<div class="screen">${icon('finder')}<div><small>Fish finder</small><b>${d.name}</b><span class="ft" style="--c:${t.color}">${icon(t.icon)}${t.label}</span></div></div>
      <div class="fb"><button class="btn" data-cast type="button">Fish here</button><button class="btn teal" data-move type="button" ${run.recasts ? '' : 'disabled'}>Move spot (${run.recasts})</button></div>`);
    scene.ui.appendChild(box);
    (box.querySelector('[data-cast]') as HTMLButtonElement).focus();
    const move = await new Promise<boolean>(res => {
      box.querySelector('[data-cast]')!.addEventListener('click', () => res(false));
      box.querySelector('[data-move]')!.addEventListener('click', () => res(true));
      if (debug.automove) window.setTimeout(() => res(false), 300);
    });
    box.remove();
    if (!move) return key;
    run.recasts--;
    sfx.whoosh();
    const others = pool.filter(k => k !== key);
    key = pick(others.length ? others : pool);
  }
}

async function earlIntro(): Promise<void> {
  scene.armAnim('yank', 500);
  scene.stage.classList.add('cinema', 'earl-dark');
  sfx.thunder();
  await wait(700);
  const e = scene.showEnemy('earl');
  e.classList.add('rise');
  sfx.splash(true);
  await wait(400);
  sfx.thunder();
  scene.shake('big');
  await wait(1500);
  const card = el('div', 'title-card', `<small>King of the Lake</small>ONE-EYED EARL<em>30 years undefeated. 1 eye. 2 fists. 0 patience.</em>`);
  scene.ui.appendChild(card);
  sfx.fanfare();
  await wait(2600);
  card.remove();
  e.classList.remove('rise');
  scene.stage.classList.remove('cinema');
}

async function playRun(save: Save): Promise<{ won: boolean; run: Run }> {
  const run = newRun();
  const p = run.player;
  applyUpgrades(run, save);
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
      let key = boss ? z.boss : pick(z.pool);
      if (run.fightInZone === 0) run.recasts = 1;
      if (run.finder && !boss) key = await finder(run, key, z.pool);
      const c = chip(run, boss);
      const inst = new Set(run.instruments);
      const r = await runLure({ tier: boss ? Math.min(2, z.tier + 1) : z.tier, windowMul: run.rodWindow * (inst.has('washboard') ? 1.15 : 1), exchanges: boss ? 4 : 3, layers: inst });
      if (inst.has('jug') && r.perfect) p.hp = Math.min(p.maxHp, p.hp + Math.min(8, r.perfect));
      if (inst.has('harmonica')) p.nerve = Math.min(p.maxNerve, p.nerve + Math.floor(r.perfect / 4));
      c.remove();
      const lure = run.lure?.id ?? null;
      if (run.lure && --run.lure.casts <= 0) run.lure = null;
      if (key === 'earl') await earlIntro();
      else if (boss) {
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
  const save = loadSave();
  applyBoat(save);
  let first = true;
  let opening: string | null = null;
  for (;;) {
    scene.setZone('gold');
    if (first) { await showTitle(); first = false; }
    if (save.runs > 0) await showShack(save, opening);
    const { won, run } = await playRun(save);
    const banked = won ? run.player.clams : Math.ceil(run.player.clams / 2);
    save.bank += banked; save.runs++; if (won) save.wins++;
    save.bestZone = Math.max(save.bestZone, run.zone);
    writeSave(save);
    opening = won ? 'Well I\'ll be. King of the lake. Drinks are NOT on the house.' : `Half your clams went on the tab. ${banked} made it to the bank.`;
    const stats = `Beat up ${run.caught}, talked down ${run.talked}, finished with ${run.player.clams} clams.`;
    const screen = won
      ? el('div', 'blackout win', `<div class="confetti">${'<i></i>'.repeat(40)}</div><h2>KING OF THE LAKE</h2><p>One-Eyed Earl floats belly-up, muttering. The lake is yours. ${stats} ${icon('clam')} ${banked} banked.</p><button class="btn">Back to the dock</button>`)
      : el('div', 'blackout', `<h2>YOU BLACKED OUT</h2><p>Marge from the bait shack fished you out of the lake again. She kept your rod, your weapons and your tricks to cover the bar tab. The boat's in your name, though. She can't touch the boat.</p><p class="small">${stats} Marge took half your clams for the tab: ${icon('clam')} ${banked} banked for boat upgrades.</p><button class="btn">Back to the dock</button>`);
    scene.ui.appendChild(screen);
    (screen.querySelector('button') as HTMLButtonElement).focus();
    await new Promise<void>(res => screen.querySelector('button')!.addEventListener('click', () => res()));
    screen.remove();
    scene.clearEnemy();
    scene.stage.classList.remove('earl-dark');
    await scene.setArm('none', true);
  }
}

expose('scene', scene);
main();
