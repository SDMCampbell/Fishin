import { startAmbient } from './ui/ambient';
import './styles.css';
import { knockout, victory } from './ui/ko';
import { initSettings } from './ui/settingsPanel';
import { clearRun, loadRun, saveRun } from './game/runsave';
import { playMusic, stopMusic } from './audio/music';
import { icon, svgMarkup } from './art';
import { ENEMIES } from './game/data';

/** Whoever knocked you out last, for the newspaper photo. */
let lastFoe = 'boot';
import { sfx } from './audio/sfx';
import { pick } from './game/rng';
import { applyUpgrades, newRun, Run } from './game/run';
import { loadSave, Save, writeSave } from './game/save';
import { applyBoat, showShack } from './ui/shack';
import { applySpotBonus, chooseSpot, openShop } from './ui/spots';
import { rollSpots } from './game/spots';
import { EVENTS, rollEvent } from './game/events';
import { playEvent } from './ui/events';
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
  const rm = scene.stage.classList.contains('reduce-motion');
  const iris = rm ? null : el('div', 'iris close', '');
  if (iris) { scene.screenFx.appendChild(iris); await wait(520); }
  else { scene.stage.classList.add('fade'); await wait(450); }
  scene.setZone(z.id);
  scene.stage.classList.remove('fade');
  if (iris) { iris.className = 'iris open'; window.setTimeout(() => iris.remove(), 650); }
  const n = run.zone;
  const b = el('div', `postcard pc-${z.id}`, `<div class="pc-stamp" aria-hidden="true">${icon(['bobber', 'beer', 'skull', 'skull'][n] ?? 'bobber')}<span>${[5, 10, 25, 99][n] ?? 5}&cent;</span></div><i class="pc-mark" aria-hidden="true"><span>${n === 3 ? 'LAST<br>STOP' : `ZONE<br>${n + 1} OF 3`}</span></i><small>${n === 3 ? 'Wish you weren\'t here' : 'Greetings from'}</small><b>${z.name}</b><em>${z.blurb}</em>`);
  b.setAttribute('role', 'status');
  scene.ui.appendChild(b);
  sfx.fanfare();
  await wait(2300);
  b.classList.add('out');
  await wait(380);
  b.remove();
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

async function playRun(save: Save, resumed: Run | null = null): Promise<{ won: boolean; run: Run }> {
  const run = resumed ?? newRun();
  const p = run.player;
  let clock = performance.now();
  const tick = () => { const n = performance.now(); run.ms += n - clock; clock = n; };
  const startZone = resumed ? resumed.zone : debug.zone;
  let startFight = resumed ? resumed.fightInZone : 0;
  if (!resumed) applyUpgrades(run, save);
  const dl = new URLSearchParams(location.search).get('lure');
  const di = new URLSearchParams(location.search).get('band');
  const da = new URLSearchParams(location.search).get('allies');
  if (da) run.player.allies = da.split(',');
  if (di) run.instruments = di.split(',') as Run['instruments'];
  if (debug.zone >= 0 && dl && LURES[dl]) run.lure = { id: dl, casts: LURES[dl].casts };
  for (run.zone = startZone; run.zone < ZONES.length; run.zone++) {
    const z = debug.short ? { ...ZONES[run.zone], catches: Math.min(1, ZONES[run.zone].catches) } : ZONES[run.zone];
    playMusic('dock');
    await zoneIntro(run);
    const from = startFight; startFight = 0;
    for (run.fightInZone = from; run.fightInZone <= z.catches; run.fightInZone++) {
      tick();
      saveRun(run);
      const boss = run.fightInZone === z.catches;
      let key = boss ? z.boss : pick(z.pool);
      if (run.fightInZone === 0) run.shopUsed = false;
      if (!boss) {
        let spot = await chooseSpot(run, rollSpots(run, z.pool, !run.shopUsed && run.fightInZone > 0));
        if (spot.kind === 'shop') {
          run.shopUsed = true;
          await openShop(run);
          spot = await chooseSpot(run, rollSpots(run, z.pool, false));
        }
        if (spot.kind === 'fish') {
          key = spot.key;
          const got = applySpotBonus(run, spot);
          if (got) { scene.pop(got, scene.stage.clientWidth / 2, scene.stage.clientHeight * 0.3, 'small heal'); sfx.coin(); }
        }
      }
      stopMusic(0.6);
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
        sfx.bad();
        await reveal(key, z.bossName);
      } else await reveal(key);
      const res = await runFight(p, key, r, { scale: boss ? z.bossScale : catchScale(run.fightInZone), boss: boss ? z.bossName : undefined, lure, fiddle: inst.has('fiddle'), band: [...inst] });
      if (res === 'lose') { tick(); lastFoe = key; return { won: false, run }; }
      if (res === 'win') run.caught++; else run.talked++;
      if (run.zone === ZONES.length - 1) { tick(); return { won: true, run }; }
      const h = breather(p);
      if (h > 0) { const [x, y] = [scene.stage.clientWidth / 2, scene.stage.clientHeight * 0.45]; scene.pop(`+${h} GUTS: half a cooler sandwich`, x, y, 'heal small'); sfx.heal(); await wait(900); }
      playMusic('dock', 1.5);
      await chooseReward(run, lure === 'stink' ? 4 : 3);
      const lakeEv = run.fightInZone < z.catches - 1 ? rollEvent(run, run.events) : null;
      if (lakeEv) { run.events.push(lakeEv.id); await playEvent(run, lakeEv); }
      await scene.setArm('rod');
    }
  }
  return { won: true, run };
}

function fmtTime(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function runLabel(r: Run): string {
  const z = ZONES[Math.min(r.zone, ZONES.length - 1)];
  const where = r.fightInZone >= z.catches ? 'the boss' : `catch ${r.fightInZone + 1} of ${z.catches}`;
  return `${z.name}, ${where}${r.ms ? ` \u00b7 ${fmtTime(r.ms)}` : ""}`;
}

async function main(): Promise<void> {
  const app = document.getElementById('app')!;
  scene.mount(app);
  startAmbient();
  mountCorner(scene.stage);
  initSettings();
  const save = loadSave();
  applyBoat(save);
  let first = true;
  let opening: string | null = null;
  let resumed: Run | null = null;
  for (;;) {
    scene.setZone('gold');
    if (first) {
      const saved = loadRun();
      const choice = await showTitle(saved ? runLabel(saved) : null);
      first = false;
      if (choice === 'continue' && saved) resumed = saved; else clearRun();
    }
    if (!resumed && save.runs > 0) { playMusic('dock'); await showShack(save, opening); }
    const { won, run } = await playRun(save, resumed);
    if (!won) await knockout(); else await victory();
    resumed = null;
    clearRun();
    const banked = won ? run.player.clams : Math.ceil(run.player.clams / 2);
    save.bank += banked; save.runs++; if (won) save.wins++;
    save.bestZone = Math.max(save.bestZone, run.zone);
    const newBest = won && (!save.bestMs || run.ms < save.bestMs);
    if (newBest) save.bestMs = run.ms;
    writeSave(save);
    opening = won ? 'Well I\'ll be. King of the lake. Drinks are NOT on the house.' : `Half your clams went on the tab. ${banked} made it to the bank.`;
    const stats = `${fmtTime(run.ms)} on the water${newBest ? ' (new record!)' : ''}. Beat up ${run.caught}, talked down ${run.talked}, finished with ${run.player.clams} clams.`;
    // The end of a run is reported by the local rag, the Bait Shack Gazette.
    const KO_HEADS = ['LOCAL ANGLER FOUND FACE-DOWN IN ROWBOAT', 'MAN LOSES FIST FIGHT TO LAKE', 'FISH 1, GUY 0', 'BAIT SHACK REGULAR NAPS IN BILGE WATER'];
    const foe = ENEMIES[lastFoe]?.name ?? 'A local fish';
    const KO_PICS = [`PICTURED: ${foe}, WHO SAYS IT WAS \u201cHONESTLY KIND OF EASY.\u201d`, `${foe} POSES WITH THE EVIDENCE.`, `${foe} DECLINED TO COMMENT, THEN COMMENTED AT LENGTH.`].map(t => t.toUpperCase());
    const photo = (key: string, face: string, cls = '') => `<div class="ph-art ${cls}" data-face="${face}" aria-hidden="true">${svgMarkup('enemies/' + key, true)}</div>`;
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    const masthead = `<div class="mast"><span>Vol. ${save.runs}</span><b>The Bait Shack Gazette</b><span>Still 25&cent;</span></div>`;
    const screen = won
      ? el('div', 'blackout win', `<div class="confetti">${'<i></i>'.repeat(40)}</div><div class="gazette">${masthead}<h2>KING OF THE LAKE</h2><div class="cols"><div class="pic win-pic">${photo('earl', 'hurt', 'belly-up')}<span>EARL, MOMENTS AFTER. HE DID NOT WISH TO COMMENT.</span></div><div><p>One-Eyed Earl floats belly-up, muttering. The lake is yours. ${stats} ${icon('clam')} ${banked} banked.</p></div></div><button class="btn">Back to the dock</button></div>`)
      : el('div', 'blackout', `<div class="gazette">${masthead}<h2>${pick(KO_HEADS)}</h2><div class="cols"><div class="pic">${photo(lastFoe, 'talk')}<span>${pick(KO_PICS)}</span></div><div><p class="lede"><b>YOU BLACKED OUT.</b> Marge from the bait shack fished you out of the lake again. She kept your rod, your weapons and your tricks to cover the bar tab. The boat's in your name, though. She can't touch the boat.</p><p class="small">${stats} Marge took half your clams for the tab: ${icon('clam')} ${banked} banked for boat upgrades.</p></div></div><button class="btn">Back to the dock</button></div>`);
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
expose('ko', knockout);
expose('victory', victory);
expose('event', (id: string) => { const r = newRun(); r.player.clams = 30; return playEvent(r, EVENTS.find(e => e.id === id)!); });
expose('reveal', reveal);
expose('shop', () => { const r = newRun(); r.player.clams = 30; r.player.hp = 20; return openShop(r); });
main();
