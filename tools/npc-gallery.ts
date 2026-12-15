// Builds dist/npc-gallery.html: a one-page "Who's Who on the Lake" of every character
// in the game, drawn with the game's own SVGs and quoting the game's own lines.
// Reads the live game data, so it stays current. Run: npm run gallery
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { ENEMIES, EnemyDef, ITEMS, ItemId, TYPE_INFO } from '../src/game/data';
import { ZONES } from '../src/game/zones';
import { ALLY_INFO } from '../src/game/combat';
import { EVENTS } from '../src/game/events';

const root = new URL(`file://${process.cwd()}/`); // run from the repo root
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');
let uid = 0;
/** Inline an SVG from src/art with its ids made unique (same art can appear twice). */
function art(key: string): string {
  const sfx = `-g${++uid}`;
  return read(`src/art/${key}.svg`).replace(/<\?xml[^>]*\?>/, '').trim()
    .replace(/\bid="([^"]+)"/g, (_m, id) => `id="${id}${sfx}"`)
    .replace(/url\(#([^)]+)\)/g, (_m, id) => `url(#${id}${sfx})`)
    .replace(/href="#([^"]+)"/g, (_m, id) => `href="#${id}${sfx}"`);
}
const icon = (name: string) => `<span class="ic">${art('icons/' + name)}</span>`;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/** Same rule as the game: a run of # is a bleeped swear, drawn as a censor bar. */
const bleep = (s: string) => esc(s).replace(/#+/g, m => `<span class="censor" aria-label="bleep">${'&#9608;'.repeat(Math.max(2, m.length))}</span>`);
const font = (p: string) => readFileSync(new URL(`node_modules/@fontsource/${p}`, root)).toString('base64');

// Marge's lines live in the shack UI module (which needs a DOM), so lift them from the source text.
const shack = read('src/ui/shack.ts');
const margeLines = [...shack.matchAll(/^\s+(['"])(.+)\1,$/gm)].map(m => m[2].replace(/\\'/g, "'"));

const TIER = ['Junk', 'Fish Folk', 'Mutant', 'Anglerfish'];
const ZONE_OF_TIER = ['gold', 'dusk', 'toxic', 'hole'];
const GIFT_ICON: Record<ItemId, string> = { beer: 'beer', cig: 'cigs', worm: 'lure-glow', clams: 'clam' };
const giftName = (i: ItemId) => ITEMS[i].name.replace('5 ', '');

function enemyCard(e: EnemyDef): string {
  const t = TYPE_INFO[e.type];
  const zoneBoss = ZONES.find(z => z.boss === e.key);
  const bossTag = e.boss ? '<span class="tag boss">Final boss</span>' : zoneBoss ? `<span class="tag boss" title="${esc(zoneBoss.bossName)}">Boss of ${esc(zoneBoss.name.replace('The ', ''))}</span>` : '';
  const lines = [...e.lines.intro, ...e.lines.talk, ...e.lines.hurt, ...e.lines.calm, ...e.lines.angry, ...e.lines.lose];
  const gifts = [
    e.likes.length ? `<span class="gift like">Likes ${e.likes.map(i => icon(GIFT_ICON[i]) + giftName(i)).join(' ')}</span>` : '',
    e.hates.length ? `<span class="gift hate">Hates ${e.hates.map(i => icon(GIFT_ICON[i]) + giftName(i)).join(' ')}</span>` : '<span class="gift hate">Hates nothing. Hates everything.</span>',
  ].join('');
  return `<article class="card z-${ZONE_OF_TIER[e.tier]}${e.boss ? ' big' : ''}" data-lines="${esc(JSON.stringify(lines.map(bleep)))}">
  <div class="portrait">${art('enemies/' + e.key)}</div>
  <div class="info">
    <div class="tags"><span class="tag type" style="--c:${t.color}">${icon(t.icon)}${t.label}</span><span class="tag">${TIER[e.tier]}</span><span class="tag">${e.hp} Guts</span>${e.swears ? '<span class="tag swear">Swears</span>' : ''}${bossTag}</div>
    <h3>${esc(e.name)}</h3><p class="title">${esc(e.title)}</p>
    <p class="quote" aria-live="polite">&ldquo;${bleep(e.lines.intro[0])}&rdquo;</p>
    <p class="moves"><b>Moves:</b> ${e.moves.map(m => esc(m.name)).join(' &middot; ')}</p>
    <p class="gifts">${gifts}</p>
  </div>
</article>`;
}

const ALLY_LINE: Record<string, string> = {
  backupfish: 'Comes free with the third boat. Nobody knows who he is backing up.',
  netdancer: 'Joins from the Dusk Reeds on. Dances in a caster net. Does not take requests.',
  mermaid: 'Joins from the Dusk Reeds on. Heals you, slaps them. Very professional.',
};
function allyCard(id: string): string {
  const a = ALLY_INFO[id];
  return `<article class="card z-crew">
  <div class="portrait tall">${art('allies/' + id)}</div>
  <div class="info">
    <div class="tags"><span class="tag ally">Ally</span><span class="tag">Epic reward</span><span class="tag">Max 2 aboard</span></div>
    <h3>${esc(a.name)}</h3><p class="title">${esc(ALLY_LINE[id] ?? '')}</p>
    <p class="quote plain">${esc(a.desc)}</p>
  </div>
</article>`;
}

const marge = `<article class="card z-dock wide" data-lines="${esc(JSON.stringify(margeLines.map(bleep)))}">
  <div class="portrait">${art('chars/marge')}</div>
  <div class="info">
    <div class="tags"><span class="tag ally">Shopkeeper</span><span class="tag">CB radio</span><span class="tag">Owed money by you</span></div>
    <h3>Marge</h3><p class="title">Bait &amp; Tackle, Lifeguard, Debt Collector</p>
    <p class="quote">&ldquo;${bleep(margeLines[0] ?? '')}&rdquo;</p>
    <p class="moves">Fishes you out every time you black out, keeps your rod and weapons for the bar tab, and sells boat upgrades that stay forever. Gives tips over the CB radio. Mostly about eyes.</p>
  </div>
</article>`;

// Characters you only hear about in lake events (no portrait in the game yet).
const ev = (id: string) => EVENTS.find(e => e.id === id)!;
const voices = [
  { name: 'The Drunk Duck', icon: 'talk', where: ev('duck').title, line: ev('duck').text },
  { name: 'Gary', icon: 'gift', where: ev('canoe').title, line: ev('canoe').text + ' (Marge: "Gary AGAIN?")' },
].map(v => `<article class="voice">${icon(v.icon)}<div><h4>${esc(v.name)} <small>${esc(v.where)}</small></h4><p>${bleep(v.line)}</p></div></article>`).join('');

const byTier = (t: number) => Object.values(ENEMIES).filter(e => e.tier === t);
const section = (id: string, name: string, blurb: string, cards: string) =>
  `<section class="zone s-${id}"><header><h2>${esc(name)}</h2><p>${esc(blurb)}</p></header><div class="grid">${cards}</div></section>`;

const body = [
  section('gold', ZONES[0].name, ZONES[0].blurb, byTier(0).map(enemyCard).join('')),
  section('dusk', ZONES[1].name, ZONES[1].blurb, byTier(1).map(enemyCard).join('')),
  section('toxic', ZONES[2].name, ZONES[2].blurb, byTier(2).map(enemyCard).join('')),
  section('hole', ZONES[3].name, ZONES[3].blurb, byTier(3).map(enemyCard).join('')),
  section('crew', 'Your Crew', 'Allies you can pick up after a fight. Two at most. They work for free, which is suspicious.', Object.keys(ALLY_INFO).map(allyCard).join('')),
  section('dock', 'The Dock', 'The only person on the lake who is on your side. Sort of.', marge),
  section('voices', 'Heard But Not Seen', 'Locals you meet in lake events. No portraits yet.', voices),
].join('\n');

const total = Object.keys(ENEMIES).length + Object.keys(ALLY_INFO).length + 1 + 2;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>FISHIN' — Who's Who on the Lake</title>
<meta name="claude:search" content="A character gallery for a cartoon fishing game, styled like a special edition of a lakeside newspaper on wooden boards. Each card shows a painted portrait of a junk monster, talking fish, mutant or ally with its type, health, moves, favourite gifts and a quote; tapping a card cycles through its lines, with swears shown as bleep bars. Also called a bestiary or character roster.">
<style>
@font-face { font-family: 'Luckiest Guy'; src: url(data:font/woff2;base64,${font('luckiest-guy/files/luckiest-guy-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: 'Fredoka'; font-weight: 500; src: url(data:font/woff2;base64,${font('fredoka/files/fredoka-latin-500-normal.woff2')}) format('woff2'); }
@font-face { font-family: 'Fredoka'; font-weight: 700; src: url(data:font/woff2;base64,${font('fredoka/files/fredoka-latin-700-normal.woff2')}) format('woff2'); }
:root { --ink:#2c222b; --cream:#fff1c9; --sand:#f4c98a; --red:#c8483c;
  --display:'Luckiest Guy','Arial Black',Impact,sans-serif; --body:'Fredoka','Trebuchet MS',system-ui,sans-serif;
  --grain: repeating-linear-gradient(177deg, transparent 0 6px, rgba(40,18,8,.2) 6px 8px, transparent 8px 13px, rgba(255,220,170,.08) 13px 14px);
  --paper: radial-gradient(ellipse at 80% 20%, rgba(180,120,60,.16), transparent 45%), radial-gradient(ellipse at 10% 90%, rgba(180,120,60,.2), transparent 40%), linear-gradient(#fbf0d2, #f1dfb4); }
* { box-sizing: border-box; }
html { background: #613a21; }
body { margin: 0; font: 500 16px/1.35 var(--body); color: var(--ink); background: var(--grain), linear-gradient(#9a643c, #7d4c2c 40%, #613a21); background-attachment: fixed; }
.wrap { max-width: 1180px; margin: 0 auto; padding: 28px 18px 60px; }
.mast { background: var(--paper); border-radius: 4px 10px 6px 12px; padding: 18px 24px 14px; box-shadow: 0 8px 0 rgba(20,10,6,.4); rotate: -.6deg; text-align: center; margin-bottom: 30px; }
.mast small { font: 700 12px var(--body); letter-spacing: .3em; text-transform: uppercase; color: #7d4c2c; }
.mast h1 { font: 400 clamp(36px, 6vw, 64px)/1 var(--display); margin: 6px 0 4px; color: var(--red); text-shadow: 3px 3px 0 var(--ink); letter-spacing: .02em; }
.mast p { margin: 6px 0 0; font-size: 15px; }
.zone { margin: 0 0 34px; }
.zone > header { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; margin: 0 4px 12px; color: var(--cream); }
.zone h2 { font: 400 30px/1 var(--display); margin: 0; text-shadow: 3px 3px 0 var(--ink); letter-spacing: .02em; }
.zone > header p { margin: 0; opacity: .9; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 16px; }
.card { display: flex; gap: 12px; background: var(--paper); border-radius: 6px 10px 5px 12px; padding: 10px; box-shadow: inset 0 0 0 2px rgba(255,255,255,.5), 0 6px 0 rgba(20,10,6,.4); cursor: pointer; transition: transform .15s; }
.card:nth-child(odd) { rotate: .5deg; } .card:nth-child(even) { rotate: -.4deg; }
.card:hover { transform: translateY(-3px) rotate(-.5deg); }
.card.big, .card.wide { grid-column: 1 / -1; }
.portrait { flex: 0 0 140px; height: 150px; border-radius: 6px; border: 3px solid var(--ink); overflow: hidden; position: relative; background: var(--bg); }
.portrait svg { position: absolute; left: -4%; top: 2%; width: 108%; height: 108%; }
.portrait.tall svg { left: 0; top: 2%; width: 100%; height: 100%; }
.big .portrait, .wide .portrait { flex-basis: 220px; height: 220px; }
.z-gold { --bg: radial-gradient(circle at 50% 30%, #ffe6a3, #f0b860 55%, #c9793a); }
.z-dusk { --bg: radial-gradient(circle at 50% 30%, #e8a6b8, #8f5a86 55%, #4c2c50); }
.z-toxic { --bg: radial-gradient(circle at 50% 30%, #d9f59a, #6f9e4a 55%, #24402c); }
.z-hole { --bg: radial-gradient(circle at 50% 35%, #4a6a7a, #22323f 55%, #0f171e); }
.z-crew { --bg: radial-gradient(circle at 50% 30%, #bfe6df, #6f9e95 55%, #2c5a60); }
.z-dock { --bg: radial-gradient(circle at 50% 30%, #ffd9a8, #d98a5a 55%, #7d4c2c); }
.info { min-width: 0; flex: 1; }
.tags { display: flex; flex-wrap: wrap; gap: 4px; }
.tag { display: inline-flex; align-items: center; gap: 3px; font: 700 11px/1 var(--body); text-transform: uppercase; letter-spacing: .06em; padding: 4px 7px 3px; border-radius: 10px; background: rgba(44,34,43,.12); }
.tag.type { background: var(--c); color: var(--ink); }
.tag.boss { background: var(--red); color: var(--cream); }
.tag.swear { background: var(--ink); color: #ff8a7a; }
.tag.ally { background: #4a8a90; color: var(--cream); }
.ic { display: inline-block; width: 16px; height: 16px; vertical-align: -3px; }
.ic svg { width: 100%; height: 100%; }
h3 { font: 400 24px/1 var(--display); margin: 8px 0 0; letter-spacing: .02em; }
.big h3 { font-size: 36px; }
.title { margin: 2px 0 6px; font-weight: 700; color: #7d4c2c; font-size: 14px; }
.quote { margin: 0 0 6px; font-size: 16px; font-style: italic; min-height: 2.6em; }
.quote.plain { font-style: normal; font-size: 15px; min-height: 0; }
.moves, .gifts { margin: 0 0 4px; font-size: 13px; }
.gift { display: inline-flex; align-items: center; gap: 3px; margin-right: 10px; font-weight: 700; }
.gift.like { color: #3f6a2a; } .gift.hate { color: #9a2f28; }
.censor { display: inline-block; position: relative; background: #111; color: #111; border-radius: 3px; padding: 0 2px; font: .9em/1.05 monospace; vertical-align: -0.12em; overflow: hidden; font-style: normal; }
.censor::after { content: 'BLEEP'; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font: 800 9px/1 var(--body); letter-spacing: .08em; color: #ff5a4a; }
.s-voices .grid { grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); }
.voice { display: flex; gap: 12px; align-items: flex-start; background: rgba(44,34,43,.55); color: var(--cream); border-radius: 8px; padding: 12px 14px; }
.voice .ic { width: 34px; height: 34px; flex: 0 0 34px; }
.voice h4 { margin: 0 0 4px; font: 400 20px/1 var(--display); letter-spacing: .02em; }
.voice h4 small { font: 700 11px var(--body); text-transform: uppercase; letter-spacing: .08em; opacity: .75; margin-left: 6px; }
.voice p { margin: 0; font-size: 14px; }
.foot { text-align: center; color: var(--cream); opacity: .8; font-size: 13px; }
@media (max-width: 520px) { .grid, .s-voices .grid { grid-template-columns: 1fr; } .portrait { flex-basis: 110px; height: 120px; } .big .portrait, .wide .portrait { flex-basis: 130px; height: 140px; } .big h3 { font-size: 28px; } }
</style></head>
<body><div class="wrap">
<div class="mast"><small>The Lake Gazette &middot; Special Edition</small><h1>Who's Who on the Lake</h1><p>All ${total} characters in FISHIN', drawn with the game's own art and quoted from the game's own lines. Tap a card to hear another line. Every swear bleeped, as required by Marge.</p></div>
${body}
<p class="foot">Generated from the game data by <code>npm run gallery</code>.</p>
</div>
<script>
document.querySelectorAll('.card[data-lines]').forEach(c => {
  const lines = JSON.parse(c.dataset.lines); let i = 0;
  c.addEventListener('click', () => { i = (i + 1) % lines.length; c.querySelector('.quote').innerHTML = '\\u201c' + lines[i] + '\\u201d'; });
});
</script>
</body></html>`;

mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/npc-gallery.html', root), html);
console.log(`dist/npc-gallery.html: ${total} characters, ${(html.length / 1024).toFixed(0)} KB`);
