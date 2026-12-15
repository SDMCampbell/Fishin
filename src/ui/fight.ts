// FIGHT MODE: first-person, turn-based. Plays back combat events with animations.
import { buzz } from './haptics';
import { sfx } from '../audio/sfx';
import { ITEMS, ItemId, MOVES, TYPE_INFO, WEAPONS } from '../game/data';
import {
  allyTurn, ALLY_INFO, drink, smoke, talk, talkChance, Enemy, Ev, hitChance, newEnemy, Player, playerAttack, playerTurnEnd, playerTurnStart,
  enemyTurn, reelBonus, typeMult, weaponMoves, brace, has, TIER_DMG, Enemy as EnemyT,
} from '../game/combat';
import { pick } from '../game/rng';
import { icon } from '../art';
import { debug } from '../debug';
import { el, ReelResult } from './lure';
import { clearBubble, mutter, say, swearJar } from './speech';
import { tip } from './tips';
import { playMusic, setMusicExtras, stopMusic } from '../audio/music';
import type { Layer } from '../audio/banjo';
import { scene, wait } from './scene';

export type FightResult = 'win' | 'lose' | 'calm';

const WORDS: Record<string, string[]> = {
  blunt: ['WHAM!', 'BONK!', 'THWACK!', 'POW!', 'KLONK!'],
  sharp: ['SHNK!', 'SLICE!', 'STAB!', 'SHHK!'],
  hot: ['FWOOSH!', 'SIZZLE!', 'KA-BOOM!', 'FOOM!'],
  ouch: ['OOF!', 'SPLAT!', 'SMACK!', 'GLORP!', 'BLAM!'],
};
const WORD_COLOR: Record<string, string> = { blunt: '#ffd98a', sharp: '#cfe3f0', hot: '#ff8a5c', ouch: '#ff9a8a' };

const ANIM_MS: Record<string, [number, number]> = { jab: [460, 220], haymaker: [760, 470], swing: [720, 450], shoot: [460, 110], toss: [680, 380] };

class FightUI {
  root!: HTMLDivElement;
  hud!: HTMLDivElement;
  plate!: HTMLDivElement;
  menu!: HTMLDivElement;
  narr!: HTMLDivElement;

  mount(): void {
    this.root = el('div', 'fight', `
      <div class="hud"></div>
      <div class="plate"></div>
      <div class="narr" aria-live="polite"></div>
      <div class="menu"></div>`);
    scene.ui.appendChild(this.root);
    this.hud = this.root.querySelector('.hud')!;
    this.plate = this.root.querySelector('.plate')!;
    this.menu = this.root.querySelector('.menu')!;
    this.narr = this.root.querySelector('.narr')!;
  }

  unmount(): void { this.root.remove(); clearBubble(); delete scene.stage.dataset.low; }

  renderHud(p: Player): void {
    const pct = Math.round((p.hp / p.maxHp) * 100);
    const pips = Array.from({ length: p.maxNerve }, (_, i) => `<i class="${i < p.nerve ? 'on' : ''}"></i>`).join('');
    this.hud.innerHTML = `
      <div class="row">${icon('guts')}<b>GUTS</b><div class="bar hp ${pct < 30 ? 'low' : ''}"><i style="width:${pct}%"></i></div><span>${p.hp}/${p.maxHp}</span></div>
      <div class="row">${icon('beer')}<b>BUZZ</b><div class="bar buzz ${p.buzz >= 100 ? 'max' : ''}"><i style="width:${p.buzz}%"></i></div><span>${p.buzz >= 100 ? 'HAMMERED' : p.buzz >= 50 ? 'Tipsy' : ''}</span></div>
      <div class="row">${icon('cigs')}<b>NERVE</b><div class="pips">${pips}</div></div>`;
    const lvl = Math.min(4, Math.floor(p.buzz / 25));
    scene.stage.dataset.drunk = String(lvl);
    if (pct < 30 && p.hp > 0) scene.stage.dataset.low = '1'; else delete scene.stage.dataset.low;
  }

  renderPlate(e: Enemy): void {
    this.syncStatus(e);
    const pct = Math.round((e.hp / e.maxHp) * 100);
    const t = TYPE_INFO[e.type];
    this.plate.innerHTML = `
      <div class="name">${e.def.name}<small>${e.def.title}</small></div>
      <div class="bar ehp"><i style="width:${pct}%"></i></div>
      <div class="type" style="--c:${t.color}">${icon(t.icon)}${t.label}</div>
      ${intentHtml(e)}
      ${e.statuses.length ? `<div class="sts">${e.statuses.map(x => `<span class="st st-${x.kind}">${x.kind} ${x.turns}</span>`).join('')}</div>` : ''}
      ${e.def.swears ? `<div class="jar" title="Swear jar: pays out a clam per 3 bleeps"><svg viewBox="0 0 44 52" aria-hidden="true"><rect x="9" y="2" width="26" height="8" rx="2" fill="#b5893a" stroke="#2c222b" stroke-width="2.5"/><path d="M8 13Q4 13 4 19V44Q4 50 10 50H34Q40 50 40 44V19Q40 13 36 13Z" fill="rgba(190,230,235,.55)" stroke="#2c222b" stroke-width="2.5"/>${Array.from({ length: Math.min(7, swearJar.count) }, (_, i) => `<ellipse cx="${12 + ((i * 7) % 21)}" cy="${45 - Math.floor(i / 3) * 4}" rx="5" ry="2.4" fill="#e9b949" stroke="#7a5418" stroke-width="1.2"/>`).join('')}<path d="M10 17V40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg><span>${swearJar.count}</span><small>swear jar</small></div>` : ''}`;
  }

  // reflect statuses on the enemy art
  syncStatus(e: Enemy): void {
    const en = scene.enemyEl();
    if (!en) return;
    for (const k of ['burn', 'stun', 'bleed', 'guard', 'pumped']) en.classList.toggle(`st-${k}`, e.statuses.some(x => x.kind === k));
  }

  bumpJar(): void {
    const j = this.plate.querySelector('.jar span');
    if (!j) return;
    j.textContent = String(swearJar.count);
    const jar = j.parentElement!;
    jar.classList.remove('bump'); void jar.offsetWidth; jar.classList.add('bump');
  }

  narrate(html: string): void {
    this.narr.innerHTML = `<span>${html}</span>`;
    this.narr.classList.remove('in'); void this.narr.offsetWidth; this.narr.classList.add('in');
  }

  /** Root menu -> submenus. Resolves with what the player decided to do. */
  chooseAction(p: Player, e: Enemy): Promise<Action> {
    return new Promise(res => {
      const done = (a: Action) => { stopMutter(); sfx.tap(); this.menu.innerHTML = ''; window.removeEventListener('keydown', esc); res(a); };
      const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape' || ev.key === 'Backspace') root(); };
      window.addEventListener('keydown', esc);
      // fish that swear nonstop keep muttering while you decide
      const mutterTimer = e.def.swears ? window.setInterval(() => { if (Math.random() < 0.7) mutter(pick(MUTTERS), e.def.voice); }, 3800) : 0;
      const stopMutter = () => window.clearInterval(mutterTimer);
      const button = (cls: string, html: string, onClick: () => void, disabled = false) => {
        const b = el('button', `btn ${cls}`, html) as unknown as HTMLButtonElement;
        b.type = 'button'; b.disabled = disabled;
        b.addEventListener('click', onClick);
        return b;
      };
      const focusFirst = () => (this.menu.querySelector('button:not([disabled])') as HTMLButtonElement | null)?.focus();
      const root = () => {
        this.menu.innerHTML = '';
        const grid = el('div', 'root-menu', '');
        grid.append(
          button('big', `${icon('type-blunt')}Fight`, () => { sfx.tap(); fight(); }),
          button('big teal', `${icon('beer')}Stash`, () => { sfx.tap(); stash(); }),
          button('big red', `${icon('talk')}Talk`, () => { sfx.tap(); talkMenu(); }),
        );
        this.menu.appendChild(grid);
        focusFirst();
      };
      const back = () => button('ghost back', '&larr; Back', () => { sfx.tap(); root(); });
      const fight = () => {
        this.menu.innerHTML = `<div class="menu-title">${WEAPONS[p.weapon].name}</div>`;
        const grid = el('div', 'moves', '');
        for (const m of weaponMoves(p)) {
          const t = TYPE_INFO[m.type];
          const mult = typeMult(m, e);
          const afford = p.nerve >= m.nerve && (m.id !== 'flick' || p.items.cig > 0);
          const eff = mult > 1 ? '<em class="eff good">Super effective</em>' : mult < 1 ? '<em class="eff bad">Weak</em>' : '';
          const b = button('move', `
            <span class="mname">${m.name}</span>
            <span class="minfo"><span class="mtype" style="--c:${t.color}">${icon(t.icon)}${t.label}</span>
            <span>${m.power}${m.hits ? '\u00d7' + m.hits : ''} dmg</span><span>${Math.round(hitChance(p, m) * 100)}%</span>
            ${m.nerve ? `<span class="cost">${icon('cigs')}${m.nerve}</span>` : ''}</span>${eff}`, () => done({ kind: 'move', id: m.id }), !afford);
          b.title = m.desc;
          grid.appendChild(b);
        }
        const br = button('move brace', `<span class="mname">Brace</span><span class="minfo"><span>Eat its next hit (60% less) and swing back</span><span class="cost">+1 ${icon('cigs')}</span></span>`, () => done({ kind: 'brace' }));
        br.title = 'Hunker down behind the cooler. Good when it is winding up something big.';
        grid.appendChild(br);
        grid.appendChild(back());
        this.menu.appendChild(grid);
        focusFirst();
      };
      const stash = () => {
        this.menu.innerHTML = `<div class="menu-title">Booze &amp; smokes</div>`;
        const grid = el('div', 'moves', '');
        grid.append(
          button('move', `<span class="mname">${icon('beer')} Crack a cold one <b class="count">\u00d7${p.items.beer}</b></span><span class="minfo">+10 Guts, +25 Buzz (more power, worse aim)</span>`, () => done({ kind: 'drink' }), p.items.beer <= 0),
          button('move', `<span class="mname">${icon('cigs')} Smoke break <b class="count">\u00d7${p.items.cig}</b></span><span class="minfo">+2 Nerve for specials, costs ${p.smokeCost} Guts</span>`, () => done({ kind: 'smoke' }), p.items.cig <= 0 || p.nerve >= p.maxNerve),
          back(),
        );
        this.menu.appendChild(grid);
        focusFirst();
      };
      const talkMenu = () => {
        this.menu.innerHTML = `<div class="menu-title">Talk it down</div>`;
        const grid = el('div', 'moves', '');
        const opt = (gift: ItemId | null, label: string, count: string, disabled: boolean) => {
          const { chance } = talkChance(e, gift);
          const odds = chance < 0.05 ? ['No chance', 'bad'] : chance < 0.2 ? ['Long shot', 'bad'] : chance < 0.45 ? ['Maybe', ''] : chance < 0.7 ? ['Good odds', 'good'] : ['Sure thing', 'good'];
          grid.appendChild(button('move talk-opt', `<span class="mname">${gift ? icon(ITEMS[gift].icon) : icon('talk')} ${label} ${count}</span><em class="eff ${odds[1]}">${odds[0]}</em>`, () => done({ kind: 'talk', gift }), disabled));
        };
        opt(null, 'Just chat', '', false);
        opt('beer', 'Offer a beer', `<b class="count">\u00d7${p.items.beer}</b>`, p.items.beer <= 0);
        opt('cig', 'Offer a cig', `<b class="count">\u00d7${p.items.cig}</b>`, p.items.cig <= 0);
        opt('worm', 'Offer a worm', '', false);
        opt('clams', 'Offer 5 clams', `<b class="count">(${p.clams})</b>`, p.clams < 5);
        grid.appendChild(back());
        this.menu.appendChild(grid);
        this.narrate(`Hurt fish listen better. Gifts it likes work best; gifts it hates make it mad.`);
        focusFirst();
      };
      root();
      if (debug.automove) {
        window.setTimeout(() => {
          if (p.hp < p.maxHp * 0.4 && p.items.beer > 0) return done({ kind: 'drink' });
          const moves = weaponMoves(p).filter(m => p.nerve >= m.nerve);
          if (p.nerve === 0 && p.items.cig > 0 && Math.random() < 0.3) return done({ kind: 'smoke' });
          const best = moves.sort((a, b) => typeMult(b, e) * b.power - typeMult(a, e) * a.power)[0];
          done({ kind: 'move', id: best.id });
        }, 250);
      }
    });
  }
}

export type Action = { kind: 'move'; id: string } | { kind: 'drink' } | { kind: 'smoke' } | { kind: 'brace' } | { kind: 'talk'; gift: ItemId | null };

/** "Next: Belly Flop ~9" line on the enemy plate, so you can plan around it. */
function intentHtml(e: EnemyT): string {
  const m = e.intent;
  if (!m || e.hp <= 0) return '';
  let tag: string, cls = '';
  if (m.sulk) { tag = 'sulking'; cls = 'calm'; }
  else if (m.heal) { tag = `heal ${m.heal}`; cls = 'heal'; }
  else if (m.buff) { tag = m.buff === 'guard' ? 'guard up' : m.buff === 'pumped' ? 'pump up' : m.buff; cls = 'buff'; }
  else {
    const mul = TIER_DMG[e.def.tier] * (has(e.statuses, 'pumped') ? 1.5 : 1) * (e.angry ? 1.2 : 1) * (e.phase === 2 ? 1.15 : 1);
    const per = Math.round((m.power ?? 0) * mul);
    const total = per * (m.hits ?? 1);
    tag = `${m.hits ? `${per}\u00d7${m.hits}` : `~${per}`} dmg${m.debuff ? ` + ${m.debuff}` : ''}`;
    cls = total >= 12 ? 'heavy' : '';
  }
  return `<div class="intent ${cls}" title="What it will do on its next turn">${icon('skull')}<span>Next: <b>${m.name}</b> <em>${tag}</em></span></div>`;
}

const ui = new FightUI();

const MUTTERS = ['####.', '#### ####ing ####.', 'Come ON, ######.', 'Any ####ing day now.', '...######.', 'Oh for ####\'s sake.', 'Tick tock, ####face.', 'I got ####ing places to be.', '#### this lake.'];

export async function runFight(p: Player, key: string, reel: ReelResult, opts: { scale?: number; boss?: string; lure?: string | null; fiddle?: boolean; band?: Layer[] } = {}): Promise<FightResult> {
  const e = newEnemy(key, (opts.scale ?? 1) * (opts.lure === 'stink' ? 1.2 : 1));
  if (opts.lure === 'glow') e.statuses.push({ kind: 'stun', turns: 1 });
  if (opts.lure === 'hot') e.statuses.push({ kind: 'burn', turns: 3 });
  if (opts.boss) e.def = { ...e.def, name: opts.boss.split(',')[0], title: opts.boss.split(',')[1]?.trim() ?? e.def.title };
  const def = e.def;
  ui.mount();
  swearJar.count = 0;
  swearJar.onBleep = () => ui.bumpJar();
  ui.renderHud(p);
  scene.showAllies(p.allies);
  let turn = 0;
  const bonus = reelBonus(e, reel.score, reel.snapped, opts.fiddle);
  ui.renderPlate(e);
  await scene.setArm(WEAPONS[p.weapon].arm);
  setMusicExtras(opts.band ?? []);
  playMusic(key === 'earl' ? 'earl' : opts.boss ? 'boss' : 'fight');
  await say(pick(def.lines.intro), def.voice);
  if (opts.lure === 'glow') { ui.narrate(`The <b>Glow Worm</b> left it dizzy.`); await wait(1000); }
  if (opts.lure === 'hot') { ui.narrate(`The <b>Ghost Pepper Jig</b> set its mouth on fire!`); scene.pop('BURNING', ...scene.enemyCenter(), 'small bad'); await wait(1000); }
  if (bonus === 'perfect') { ui.narrate(`<b>Perfect reel!</b> ${def.name} is dizzy and bruised from the boat.`); await wait(1300); }
  else if (bonus === 'good') { ui.narrate(`Nice reeling. ${def.name} took a few knocks on the way up.`); await wait(1100); }
  let enemyFirst = bonus === 'sloppy';
  if (enemyFirst) { ui.narrate(`<b>Sloppy reel!</b> ${def.name} gets the first swing.`); await wait(1100); }

  let result: FightResult | null = null;
  while (!result) {
    if (!enemyFirst) {
      // --- player turn
      const start = playerTurnStart(p);
      for (const ev of start.evs) await play(ev, p, e);
      if (p.hp <= 0) { result = 'lose'; break; }
      if (!start.skip) {
        ui.narrate(`What will you do?`);
        await tip('fight', 'Throwin\' hands', '<b>Fight</b> picks a move. Match the types: Blunt cracks Crunchy, Sharp cuts Squishy, Hot cooks Slimy. <b>Stash</b>: a beer heals and hits harder but your aim gets sloppy, and a smoke gives Nerve for specials but costs a little Guts. <b>Talk</b>: hand it a gift and it might just leave. Tired fish listen better. Its <b>next move</b> shows under its name: if it is winding up something big, <b>Brace</b> and hit it back.');
        const a = await ui.chooseAction(p, e);
        const evs = a.kind === 'move' ? playerAttack(p, e, a.id) : a.kind === 'drink' ? drink(p) : a.kind === 'smoke' ? smoke(p) : a.kind === 'brace' ? brace(p) : talk(p, e, a.gift);
        for (const ev of evs) await play(ev, p, e);
        if (evs.some(ev => ev.k === 'talk' && ev.success)) { result = 'calm'; break; }
      }
      playerTurnEnd(p);
      ui.renderHud(p);
      if (e.hp <= 0) { result = 'win'; break; }
      for (const ev of allyTurn(p, e, turn)) await play(ev, p, e);
      turn++;
      ui.renderHud(p); ui.renderPlate(e);
      if (e.hp <= 0) { result = 'win'; break; }
    }
    enemyFirst = false;
    // --- enemy turn
    await wait(250);
    const evs = enemyTurn(p, e);
    for (const ev of evs) await play(ev, p, e);
    ui.renderHud(p);
    if (e.hp <= 0) { result = 'win'; break; }
    if (p.hp <= 0) { result = 'lose'; break; }
  }

  stopMusic(result === 'win' ? 0.25 : 1.2);
  if (result === 'win') {
    scene.setFace('hurt');
    await say(pick(def.lines.lose), def.voice, { hold: 700 });
    clearBubble();
    scene.enemyEl()?.classList.add('sink');
    sfx.splash(false);
    const clams = Math.round((def.clams[0] + Math.random() * (def.clams[1] - def.clams[0])) * (opts.lure === 'spoon' ? 1.6 : 1));
    p.clams += clams;
    const jar = Math.floor(swearJar.count / 3);
    p.clams += jar;
    buzz('ko');
    const b = el('div', 'banner', `K.O.!<small>${icon('clam')} +${clams} clams${jar ? ` &middot; swear jar +${jar}` : ''}</small>`);
    scene.ui.appendChild(b);
    sfx.fanfare();
    await wait(1700);
    b.remove();
    scene.clearEnemy();
  } else if (result === 'calm') {
    scene.enemyEl()?.classList.add('leave');
    sfx.splash(false);
    const clams = Math.round(def.clams[0] * 0.6);
    p.clams += clams;
    const b = el('div', 'banner peace', `TALKED DOWN<small>${def.name} swims off. ${icon('clam')} +${clams} clams for your trouble</small>`);
    scene.ui.appendChild(b);
    sfx.heal();
    await wait(1900);
    b.remove();
    scene.clearEnemy();
  } else if (result === 'lose') {
    await say(pick(def.lines.win), def.voice, { hold: 600 });
  }
  swearJar.onBleep = null;
  scene.showAllies([]);
  ui.unmount();
  return result;
}

async function play(ev: Ev, p: Player, e: Enemy): Promise<void> {
  const def = e.def;
  const [ex, ey] = scene.enemyCenter();
  const sr = scene.stage.getBoundingClientRect();
  switch (ev.k) {
    case 'attack': {
      const m = ev.move;
      const [dur, impactAt] = ANIM_MS[m.anim];
      ui.narrate(`You use <b>${m.name}</b>!`);
      if (m.anim === 'swing' || m.heavy) sfx.whoosh(); else sfx.swing();
      const anim = scene.armAnim(m.anim, dur);
      await wait(impactAt);
      if (m.anim === 'shoot' || m.anim === 'toss') await projectile(m.anim);
      for (const [i, h] of ev.hits.entries()) {
        if (i > 0) await wait(160);
        if (h.hit) {
          sfx.punch(!!m.heavy || h.crit);
          buzz(m.heavy || h.crit ? 'heavy' : 'hit');
          scene.hitstop(m.heavy || h.crit ? 130 : 80, !!(m.heavy || h.crit));
          scene.camKick(m.heavy || h.crit ? -1.6 : -0.6, m.heavy || h.crit ? -5 : -2);
          scene.comic(m.id === 'boom' ? 'KA-BOOM!' : pick(WORDS[m.type]), ex - 70 + Math.random() * 40, ey - 50, WORD_COLOR[m.type], !!(m.heavy || h.crit));
          const ix = ex + (Math.random() - 0.5) * 60, iy = ey + (Math.random() - 0.5) * 50;
          scene.impact(ix, iy, m.type);
          scene.particles(ix, iy, m.type, e.type, !!(m.heavy || h.crit));
          if (h.crit) scene.flash('rgba(255,241,201,.55)', 180);
          scene.setFace('hurt');
          scene.enemyAnim('hit', 450);
          scene.shake(m.heavy || h.crit ? 'big' : 'small');
          scene.pop(`${h.dmg}`, ex + 78, ey - 14, h.crit ? 'crit' : 'dmg');
          if (h.crit) scene.pop('CRIT!', ex - 60, ey - 70, 'crit small');
        } else {
          sfx.whoosh();
          scene.comic('WHIFF!', ex + 60, ey - 60, '#e6e0d0');
          scene.enemyAnim('dodge', 450);
          scene.pop('MISS', ex, ey - 40, 'miss');
        }
      }
      ui.renderPlate(e);
      await anim;
      if (ev.total > 0) {
        if (ev.mult > 1) { scene.pop('Super effective!', ex, ey + 92, 'weak small'); ui.narrate(`<b>${TYPE_INFO[m.type].label}</b> vs <b>${TYPE_INFO[e.type].label}</b>: super effective!`); }
        else if (ev.mult < 1) { scene.pop('Not very effective', ex, ey + 92, 'resist small'); ui.narrate(`${TYPE_INFO[e.type].label} things shrug off ${TYPE_INFO[m.type].label.toLowerCase()} hits.`); }
      }
      if (ev.status) scene.pop(ev.status.toUpperCase(), ex - 50, ey + 30, 'small bad');
      await wait(380);
      if (e.hp > 0 && ev.total > 0 && Math.random() < 0.55) await say(pick(def.lines.hurt), def.voice, { hold: 500 });
      else scene.setFace('idle');
      clearBubble();
      break;
    }
    case 'eattack': {
      const m = ev.move;
      await say(m.line ?? pick(def.lines.attack), def.voice, { hold: 250 });
      clearBubble();
      ui.narrate(`${def.name} uses <b>${m.name}</b>!`);
      scene.setFace('talk');
      scene.enemyAnim('lunge', 800);
      window.setTimeout(() => scene.camKick(-0.4, -3), 240); // the boat leans away from the wind-up
      await wait(520);
      scene.camKick(2.2, 9);
      for (const [i, h] of ev.hits.entries()) {
        if (i > 0) await wait(180);
        if (h.hit) {
          sfx.hurt();
          buzz('hurt');
          scene.hitstop(90);
          scene.comic(pick(WORDS.ouch), sr.width * 0.38, sr.height * 0.55, WORD_COLOR.ouch, h.crit);
          scene.flash('rgba(200,72,60,.45)');
          scene.hurtEdge(h.crit);
          scene.shake('big');
          scene.armAnim('recoil', 420);
          scene.pop(`-${h.dmg}`, sr.width * 0.5, sr.height * 0.76, 'dmg bad');
        } else {
          sfx.whoosh();
          scene.pop('DODGED', sr.width * 0.5, sr.height * 0.6, 'miss');
        }
      }
      ui.renderHud(p);
      await wait(450);
      scene.setFace('idle');
      if (ev.debuff) { ui.narrate(`You are <b>${ev.debuff}</b>!`); await wait(700); }
      if (ev.steal) { ui.narrate(`${def.name} pinched <b>${ev.steal} clams</b>!`); await wait(800); }
      if (ev.drain) { ui.narrate(`You lose <b>${ev.drain} Nerve</b>. You need a smoke.`); await wait(800); }
      break;
    }
    case 'eheal':
      await say(ev.move.line ?? '...', def.voice, { hold: 300 }); clearBubble();
      ui.narrate(`${def.name} uses <b>${ev.move.name}</b> and recovers ${ev.amount}.`);
      sfx.heal(); scene.pop(`+${ev.amount}`, ex, ey - 40, 'heal');
      ui.renderPlate(e); await wait(800); break;
    case 'ebuff':
      await say(ev.move.line ?? '...', def.voice, { hold: 300 }); clearBubble();
      ui.narrate(`${def.name} uses <b>${ev.move.name}</b>! (${ev.kind === 'guard' ? 'defense up' : 'attack up'})`);
      scene.enemyAnim('hit', 300); await wait(800); break;
    case 'esulk':
      await say(ev.move.line ?? '...', def.voice, { hold: 300 }); clearBubble();
      ui.narrate(`${def.name} is sulking and does nothing.`); await wait(900); break;
    case 'tick':
      if (ev.who === 'enemy') { scene.pop(`${ev.dmg}`, ex, ey - 20, 'dmg small'); scene.setFace('hurt'); ui.narrate(`${def.name} takes ${ev.dmg} from ${ev.kind}.`); ui.renderPlate(e); }
      else { scene.flash('rgba(183,227,106,.5)'); scene.pop(`-${ev.dmg}`, sr.width * 0.5, sr.height * 0.6, 'dmg bad small'); ui.narrate(`You take ${ev.dmg} from ${ev.kind}.`); ui.renderHud(p); }
      await wait(800); scene.setFace('idle'); break;
    case 'skip':
      ui.narrate(ev.who === 'enemy' ? `${def.name} is ${ev.kind === 'stun' ? 'seeing stars' : ev.kind} and can't move!` : `You're ${ev.kind === 'stun' ? 'stunned' : 'tangled up'} and lose your turn!`);
      if (ev.who === 'enemy') scene.pop('★ DIZZY ★', ex, ey - 60, 'small');
      await wait(1000); break;
    case 'phase':
      scene.shake('big'); sfx.bad(); sfx.thunder();
      scene.enemyEl()?.classList.add('phase2');
      await say("You think I'm ####ing DONE? I'm just getting ####ing SWEATY.", def.voice, { hold: 500 }); clearBubble();
      ui.narrate(`${def.name} is sweating like crazy. Now he's <b>Slimy</b>!`);
      ui.renderPlate(e); await wait(1200); break;
    case 'counter': {
      scene.armAnim('jab', 460);
      await wait(220);
      sfx.punch(true);
      scene.enemyAnim('hit', 400);
      scene.setFace('hurt');
      const [cx, cy] = scene.enemyCenter();
      scene.comic('COUNTER!', cx, cy - 60, '#ffd98a');
      scene.pop(`${ev.dmg}`, cx, cy - 10, 'dmg');
      ui.narrate(`You were ready for that. <b>Counter</b> for ${ev.dmg}!`);
      ui.renderPlate(e);
      await wait(700);
      break;
    }
    case 'brace': {
      ui.narrate(`You hunker down behind the cooler.${ev.nerve ? ' <b>+1 Nerve</b>.' : ''}`);
      scene.armAnim('recoil', 500);
      sfx.whoosh();
      scene.pop('BRACED', sr.width * 0.5, sr.height * 0.55, 'small perfect');
      ui.renderHud(p);
      await wait(800);
      break;
    }
    case 'drink': {
      ui.narrate(`You crack a cold one.`);
      const arm = scene.leftArm('beer', 'drink', 1500);
      await wait(500); sfx.gulp(); await wait(700);
      scene.flash('rgba(255,217,138,.45)', 400);
      if (ev.heal) scene.pop(`+${ev.heal} GUTS`, sr.width * 0.45, sr.height * 0.55, 'heal');
      scene.pop(`+${ev.buzz} BUZZ`, sr.width * 0.58, sr.height * 0.45, 'small perfect');
      ui.renderHud(p);
      await arm;
      ui.narrate(p.buzz >= 100 ? `You are <b>hammered</b>. Huge swings, terrible aim, and you might trip over your own boat.` : p.buzz >= 50 ? `Feeling <b>loose</b>. Hitting harder, aiming worse.` : `Refreshing. <b>Buzz</b> adds power but hurts your aim.`);
      await wait(900);
      break;
    }
    case 'smoke': {
      ui.narrate(`Smoke break.`);
      const arm = scene.leftArm('cig', 'smoke', 1600);
      await wait(300); sfx.lighter(); await wait(500);
      smokePuffs();
      await wait(500);
      scene.pop(`+${ev.nerve} NERVE`, sr.width * 0.5, sr.height * 0.45, 'small perfect');
      if (ev.cost) { scene.pop(`-${ev.cost} GUTS`, sr.width * 0.42, sr.height * 0.6, 'small bad'); sfx.cough(); }
      ui.renderHud(p);
      await arm;
      await wait(400);
      break;
    }
    case 'talk': {
      await scene.setArm('open');
      const anim = scene.armAnim('offer', 900);
      if (ev.gift) {
        ui.narrate(`You hold out ${ev.gift === 'clams' ? 'five clams' : 'a ' + ITEMS[ev.gift].name.toLowerCase()}.`);
        giftFly(ev.gift);
      } else ui.narrate(`"Hey. Buddy. Let's not do this."`);
      await anim;
      await wait(300);
      if (ev.success) {
        await say(pick(def.lines.calm), def.voice);
      } else if (ev.reaction === 'hated') {
        scene.setFace('talk'); scene.shake('small'); sfx.bad();
        await say(pick(def.lines.angry), def.voice);
        ui.narrate(`${def.name} <b>hated</b> that. Now it's angry (hits harder, harder to calm).`);
        await wait(900);
      } else {
        await say(pick(def.lines.talk), def.voice);
        ui.narrate(e.hp / e.maxHp > 0.5 ? `It's not listening. Too much fight left in it.` : `Not quite. It keeps coming.`);
        await wait(700);
      }
      clearBubble();
      await scene.setArm(WEAPONS[p.weapon].arm);
      break;
    }
    case 'ally': {
      const name = ALLY_INFO[ev.who].name;
      const [ax, ay] = scene.allyCenter(ev.who);
      if (ev.action === 'poke' || ev.action === 'slap') {
        ui.narrate(ev.action === 'poke' ? `${name} pokes ${def.name} in the eye!` : `${name} tail-slaps ${def.name}!`);
        await scene.allyAnim(ev.who, 'lunge-ally', 380);
        sfx.punch(ev.action === 'slap');
        scene.impact(ex, ey, 'small');
        scene.setFace('hurt'); scene.enemyAnim('hit', 400);
        scene.pop(`${ev.amount}`, ex - 30, ey - 20, 'dmg small');
        ui.renderPlate(e);
      } else if (ev.action === 'heal') {
        ui.narrate(`${name} sings you back together.`);
        scene.allyAnim(ev.who, 'hop', 500); sfx.heal();
        scene.pop(`+${ev.amount}`, ax, ay - 20, 'heal small');
        ui.renderHud(p);
      } else if (ev.action === 'tangle') {
        ui.narrate(`${name} flings her nets! ${def.name} is <b>tangled</b> and loses a turn.`);
        await scene.allyAnim(ev.who, 'spin', 700);
        sfx.whoosh(); scene.enemyAnim('hit', 400);
        ui.renderPlate(e);
      } else if (ev.action === 'cheer') {
        ui.narrate(`${name} shimmies. You feel unstoppable. <b>+1 Nerve</b>.`);
        await scene.allyAnim(ev.who, 'spin', 700);
        ui.renderHud(p);
      } else {
        ui.narrate(`${name} swings and misses.`);
        await scene.allyAnim(ev.who, 'hop', 400);
      }
      await wait(550);
      scene.setFace('idle');
      break;
    }
    case 'block': {
      await say(ev.move.line ?? pick(def.lines.attack), def.voice, { hold: 250 });
      clearBubble();
      ui.narrate(`${def.name} uses <b>${ev.move.name}</b>... but <b>Backup Fish</b> takes the hit for you!`);
      scene.enemyAnim('lunge', 800);
      await wait(500);
      scene.allyAnim(ev.who, 'hop', 500);
      sfx.punch();
      const [ax, ay] = scene.allyCenter(ev.who);
      scene.impact(ax, ay);
      scene.pop('BLOCKED', ax, ay - 30, 'small good');
      await wait(900);
      break;
    }
    case 'stumble':
      ui.narrate(`You're so hammered you trip over the tackle box. Turn lost.`);
      scene.shake('big'); sfx.bad(); scene.armAnim('recoil', 420);
      await wait(1200); break;
    default: break;
  }
}

function giftFly(gift: ItemId): void {
  const sr = scene.stage.getBoundingClientRect();
  const [ex, ey] = scene.enemyCenter();
  const g = el('div', 'gift-fly', icon(ITEMS[gift].icon));
  g.style.left = `${sr.width * 0.72}px`; g.style.top = `${sr.height * 0.6}px`;
  g.style.setProperty('--dx', `${ex - sr.width * 0.72}px`);
  g.style.setProperty('--dy', `${ey - sr.height * 0.6}px`);
  scene.screenFx.appendChild(g);
  window.setTimeout(() => g.remove(), 1000);
}

function smokePuffs(): void {
  const sr = scene.stage.getBoundingClientRect();
  for (let i = 0; i < 7; i++) {
    const puff = el('div', 'puff', '');
    puff.style.left = `${sr.width * (0.42 + Math.random() * 0.16)}px`;
    puff.style.top = `${sr.height * 0.85}px`;
    puff.style.animationDelay = `${i * 110}ms`;
    scene.screenFx.appendChild(puff);
    window.setTimeout(() => puff.remove(), 2600);
  }
}

async function projectile(kind: 'shoot' | 'toss'): Promise<void> {
  const [sx, sy] = scene.armPoint(kind === 'shoot' ? 96 : 150, kind === 'shoot' ? 120 : 40);
  const [ex, ey] = scene.enemyCenter();
  const pEl = el('div', `projectile ${kind}`, '');
  pEl.style.left = `${sx}px`; pEl.style.top = `${sy}px`;
  scene.screenFx.appendChild(pEl);
  const t0 = performance.now();
  const dur = 260;
  await new Promise<void>(res => {
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / dur);
      pEl.style.left = `${sx + (ex - sx) * k}px`;
      pEl.style.top = `${sy + (ey - sy) * k - Math.sin(k * Math.PI) * (kind === 'toss' ? 90 : 20)}px`;
      pEl.style.transform = `scale(${1 - k * 0.5}) rotate(${k * 720}deg)`;
      if (k < 1) requestAnimationFrame(step); else res();
    };
    step();
  });
  pEl.remove();
  const boom = el('div', 'boom', '');
  boom.style.left = `${ex}px`; boom.style.top = `${ey}px`;
  scene.screenFx.appendChild(boom);
  window.setTimeout(() => boom.remove(), 600);
}

export const _test = { MOVES };
