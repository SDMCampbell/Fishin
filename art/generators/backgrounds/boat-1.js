// boat-1: the player's rowboat bow, first person. Painterly repaint after the cover.
const { R, n, P, save } = require('./lib.js');
// lumpy blob (same recipe as lib.blob) written as quadratic curves through edge midpoints: a third smaller
function blob(cx, cy, rx, ry, rand, pts = 9, j = 0.14, rot = 0) {
  const a = [], off = rand() * 6.28;
  for (let i = 0; i < pts; i++) {
    const t = off + i / pts * Math.PI * 2 + (rand() - .5) * 0.25, m = 1 + (rand() - .5) * 2 * j;
    const x = Math.cos(t) * rx * m, y = Math.sin(t) * ry * m;
    a.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  const mid = i => { const p = a[i % pts], q = a[(i + 1) % pts]; return P((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); };
  let d = 'M' + mid(0);
  for (let i = 1; i <= pts; i++) d += 'Q' + P(a[i % pts][0], a[i % pts][1]) + ' ' + mid(i);
  return d + 'Z';
}
const G = require('./boatgeo.js');
const N = 'boat-1-', OL = '#2c222b';
const pt = a => P(a[0], a[1]);
const { outerL, outerR, innerL, innerR, chineL, chineR, fwd, rev, sub, at, ext, Q } = G;
const eOL = ext(outerL), eOR = ext(outerR), eIL = ext(innerL), eIR = ext(innerR), eCL = ext(chineL), eCR = ext(chineR);
// lerp two curves (control points) -> curve between them
const lq = (a, b, f) => Q(...['p0', 'p1', 'p2'].map(k => [a[k][0] + (b[k][0] - a[k][0]) * f, a[k][1] + (b[k][1] - a[k][1]) * f]));
const seg = (q, t0, t1) => `M${pt(at(q, t0))}${sub(q, t0, t1)}`;
// closed strip between two lerps of curves a/b on [t0,t1]
const strip = (a, b, f1, f2, t0, t1) => { const u = lq(a, b, f1), v = lq(a, b, f2); return `${seg(u, t0, t1)}L${pt(at(v, t1))}${sub(v, t1, t0)}Z`; };
// ragged strip (chipped paint): jittered edges
const rag = (a, b, f1, f2, t0, t1, rand, steps = 7, jf = .12) => {
  const p = [];
  for (let i = 0; i <= steps; i++) { const t = t0 + (t1 - t0) * i / steps; p.push(at(lq(a, b, f1 + (rand() - .3) * jf * (i % 2 ? 1.6 : .6)), t)); }
  for (let i = steps; i >= 0; i--) { const t = t0 + (t1 - t0) * i / steps; p.push(at(lq(a, b, f2 + (rand() - .5) * jf), t)); }
  return 'M' + p.map(pt).join('L') + 'Z';
};

// outer silhouette, with a bite taken out of the right gunwale
const bS = at(outerR, .43), bE = at(outerR, .33);
const bite = `a9,9 0 0 0 ${n(11.5)},${n(11.7)}a8,8 0 0 0 ${n(13.6)},${n(4)}a9,9 0 0 0 ${n(bE[0] - bS[0] - 25.1)},${n(bE[1] - bS[1] - 15.7)}`;
const outline = `M${pt(eOL)}L110,450${fwd(outerL)}${sub(outerR, 1, .43)}${bite}${sub(outerR, .33, 0)}L${pt(eOR)}`;
const hull = outline + 'Z';
const rails = outline + `L${pt(eIR)}L890,450${fwd(innerR)}Q520,346 500,353${rev(innerL)}L${pt(eIL)}Z`;
const floor = `M${pt(eCL)}L212,450${fwd(chineL)}${rev(chineR)}L${pt(eCR)}Z`;
const wallL = `M${pt(eIL)}L150,450${fwd(innerL)}L520,372${rev(chineL)}L${pt(eCL)}Z`;
const wallR = `M520,372${rev(chineR)}L${pt(eCR)}L${pt(eIR)}L890,450${fwd(innerR)}Z`;
const S = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`;
const F = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`;

let defs = '';
let o = `<defs>
<clipPath id="${N}hull"><path d="${hull}"/></clipPath>
<clipPath id="${N}floor"><path d="${floor}"/></clipPath>
<clipPath id="${N}rails"><path d="${rails}"/></clipPath>
<linearGradient id="${N}fl" x1="0" y1="372" x2="0" y2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5a3646"/><stop offset=".4" stop-color="#8a5a48"/><stop offset="1" stop-color="#b07a4c"/></linearGradient>
<linearGradient id="${N}wl" x1="0" y1="350" x2="0" y2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7a4f44"/><stop offset="1" stop-color="#b9824f"/></linearGradient>
<linearGradient id="${N}wr" x1="0" y1="350" x2="0" y2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4c2c39"/><stop offset="1" stop-color="#6b4a5e"/></linearGradient>
<linearGradient id="${N}rl" x1="110" y1="0" x2="930" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c9793a"/><stop offset=".45" stop-color="#d48d4c"/><stop offset=".7" stop-color="#e0a060"/><stop offset="1" stop-color="#c9793a"/></linearGradient>
<linearGradient id="${N}pd" x1="0" y1="426" x2="0" y2="450" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f6d79a"/><stop offset=".45" stop-color="#92b6a4"/><stop offset="1" stop-color="#4a8a90"/></linearGradient>
<linearGradient id="${N}bk" x1="289" y1="0" x2="363" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b3cfc0"/><stop offset=".4" stop-color="#7fa89c"/><stop offset="1" stop-color="#3f6d75"/></linearGradient>
</defs>
`;
// compact path data: absolute -> relative commands, short number format
const fmt = v => { let s = String(Math.round(v * 10) / 10); if (s === '-0') s = '0'; return s.replace(/^0\./, '.').replace(/^-0\./, '-.'); };
const ARGS = { m: 2, l: 2, q: 4, c: 6, a: 7, t: 2, s: 4, h: 1, v: 1, z: 0 };
function rel(d) {
  const toks = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g);
  let i = 0, cx = 0, cy = 0, sx = 0, sy = 0, out = '', cmd = '';
  const num = () => +toks[i++];
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const lc = cmd.toLowerCase(), abs = cmd !== lc, k = ARGS[lc];
    if (lc === 'z') { out += 'z'; cx = sx; cy = sy; continue; }
    const v = []; for (let j = 0; j < k; j++) v.push(num());
    let nx, ny, o = [];
    if (lc === 'a') { nx = abs ? v[5] : cx + v[5]; ny = abs ? v[6] : cy + v[6]; o = [v[0], v[1], v[2], v[3], v[4], nx - cx, ny - cy]; }
    else if (lc === 'h') { nx = abs ? v[0] : cx + v[0]; ny = cy; o = [nx - cx]; }
    else if (lc === 'v') { ny = abs ? v[0] : cy + v[0]; nx = cx; o = [ny - cy]; }
    else { for (let j = 0; j < k; j += 2) o.push(abs ? v[j] - cx : v[j], abs ? v[j + 1] - cy : v[j + 1]); nx = cx + o[k - 2]; ny = cy + o[k - 1]; }
    let c = lc;
    if (lc === 'm') { if (out === '') { c = 'M'; o = [nx, ny]; } sx = nx; sy = ny; }
    let s = '';
    o.forEach((x, j) => { const f = fmt(x); s += (j && f[0] !== '-' ? ',' : '') + f; });
    out += c + s; cx = nx; cy = ny;
    if (lc === 'm') cmd = abs ? 'L' : 'l';
  }
  return out;
}
const relAll = s => s.replace(/ d="([^"]+)"/g, (m, d) => ` d="${rel(d)}"`);

// 1. hull base + inner walls
o += F(hull, '#4c2c39', ` stroke="${OL}" stroke-width="6" stroke-linejoin="round"`) + '\n';
o += F(wallL, `url(#${N}wl)`) + F(wallR, `url(#${N}wr)`) + '\n';
{
  // strakes on the walls: seams, a band of faded red paint on the top strake, ribs, warm light on the left wall
  const r = R(41);
  let s = `<g clip-path="url(#${N}hull)" fill="none" stroke-linecap="round" stroke-linejoin="round">`;
  s += F(rag(innerL, chineL, .02, .36, .08, .9, r, 9), '#a8483f', ' opacity=".75"') + F(rag(innerR, chineR, .02, .36, .08, .9, r, 9), '#7a3443', ' opacity=".8"');
  s += F(rag(innerL, chineL, .05, .2, .3, .55, r, 4, .06), '#d9737a', ' opacity=".55"');
  s += F(strip(innerL, chineL, .4, .95, .05, .7), '#f4c98a', ' opacity=".16"');
  let seams = '', lite = '';
  for (const f of [.38, .7]) { seams += seg(lq(innerL, chineL, f), 0, 1) + seg(lq(innerR, chineR, f), 0, 1); lite += seg(lq(innerL, chineL, f + .07), 0, .96); }
  s += S(seams, OL, 2.4, ' opacity=".7"') + S(lite, '#f4c98a', 1.3, ' opacity=".35"');
  // ribs: from rail down to the chine
  let ribs = '', ribL = '';
  for (const t of [.17, .42, .66, .86]) {
    const a = at(innerL, t), b = at(chineL, t + .05), c = at(innerR, t), d = at(chineR, t + .05);
    ribs += `M${pt(a)}L${pt(b)}M${pt(c)}L${pt(d)}`; ribL += `M${P(a[0] + 3, a[1])}L${P(b[0] + 3, b[1])}`;
  }
  s += S(ribs, OL, 8.5) + S(ribs, '#8a5d4a', 4.4) + S(ribL, '#e0a060', 1.6, ' opacity=".7"');
  // bilge slime + moss where the walls meet the floor
  s += S(seg(chineL, 0, .45) + seg(chineR, 0, .38), '#3f6d5a', 9, ' opacity=".75"');
  s += S(seg(lq(chineL, innerL, .12), .04, .34) + seg(lq(chineR, innerR, .12), .06, .26), '#5f8f5e', 5, ' opacity=".8"');
  s += S('M233,440l1,8M262,432l-1,9M296,424l1,7M808,440l-1,9M772,430l1,9M744,423l-1,6', '#8fbf5a', 3.4, ' opacity=".85"');
  s += S('M246,438l5,-1M790,433l5,0', '#b7e36a', 2, ' opacity=".8"');
  o += s + '</g>\n';
}
// 2. floor planks toward the bow
{
  const xs = [150, 286, 368, 452, 530, 612, 690, 770, 900], top = x => 520 + (x - 520) * .684;
  const tint = ['#a8744c', '#bb8656', '#9c6a48', '#b98454', '#a06e4a', '#c08c5a', '#a3714c', '#ad7a50'];
  let s = `<g clip-path="url(#${N}floor)" fill="none" stroke-linecap="round"><rect x="180" y="366" width="680" height="94" fill="url(#${N}fl)"/>`;
  for (let i = 0; i < xs.length - 1; i++) s += F(`M${n(xs[i])},458L${n(top(xs[i]))},372L${n(top(xs[i + 1]))},372L${n(xs[i + 1])},458Z`, tint[i], ' opacity=".62"');
  // per-plank grain: long wavy lines toward the bow
  const r = R(7);
  let gD = '', gL = '';
  for (let i = 0; i < xs.length - 1; i++) for (let k = 1; k <= 3; k++) {
    const f = k / 4 + (r() - .5) * .1, x0 = xs[i] + (xs[i + 1] - xs[i]) * f, x1 = top(xs[i]) + (top(xs[i + 1]) - top(xs[i])) * f;
    const y0 = 458 - r() * 10, y1 = 380 + r() * 30, xa = x0 + (x1 - x0) * (458 - y0) / 86, xb = x0 + (x1 - x0) * (458 - y1) / 86;
    const d = `M${P(xa, y0)}Q${P((xa + xb) / 2 + (r() - .5) * 6, (y0 + y1) / 2)} ${P(xb, y1)}`;
    if (k === 2) gL += d; else gD += d;
  }
  s += S(gD, '#673b3f', 1.4, ' opacity=".55"') + S(gL, '#f4c98a', 1.3, ' opacity=".3"');
  // knots with grain bending round them
  for (const [x, y, rx, sd] of [[600, 425, 6, 51], [524, 420, 4.5, 52], [700, 447, 5.5, 53], [492, 401, 4, 54]]) {
    s += F(blob(x, y, rx * 1.5, rx, R(sd), 7, .15), '#673b3f', ' opacity=".85"') + F(blob(x - 1, y - 1, rx * .6, rx * .4, R(sd + 9), 6, .1), '#4c2c39');
    s += S(`M${P(x - rx * 2.6, y - rx * 1.6)}Q${P(x, y - rx * 2.4)} ${P(x + rx * 2.6, y - rx * 1.4)}M${P(x - rx * 2.6, y + rx * 1.8)}Q${P(x, y + rx * 2.6)} ${P(x + rx * 2.6, y + rx * 1.6)}`, '#673b3f', 1.2, ' opacity=".6"');
  }
  // flecks of the old red paint stuck in the seams
  s += F(blob(452, 452, 10, 3.5, R(61), 7, .3, -1.1) + blob(612, 446, 8, 3, R(62), 7, .3, -1.6) + blob(690, 430, 6, 2.6, R(63), 7, .3, -1.9) + blob(368, 418, 7, 2.6, R(64), 7, .3, -.7), '#c8483c', ' opacity=".7"');
  // light: warm sun patch on the left/centre, purple shade under the bow and along the right wall
  s += F(blob(470, 440, 110, 16, R(5), 10, .2), '#ffd98a', ' opacity=".2"') + F(blob(380, 452, 60, 9, R(6), 8, .2), '#ffd98a', ' opacity=".18"');
  s += F(blob(520, 380, 140, 17, R(3), 9, .15), '#4c2c39', ' opacity=".5"');
  s += F(`M860,458L828,450${fwd(chineR)}L516,384Q640,404 700,458Z`, '#6b4a7a', ' opacity=".42"');
  // seams, butt joints, nail heads
  let seams = '';
  for (let i = 1; i < xs.length - 1; i++) seams += `M${n(xs[i])},458L${n(top(xs[i]))},372`;
  s += S(seams, '#3a2430', 2.8) + S(seams, '#e0a060', 1, ' opacity=".5" transform="translate(2.6,0)"');
  s += S('M528,404L594,404M681,442L757,442M467,397L528,397M377,446L455,446M612,420L676,420', '#3a2430', 2.4);
  s += S('M530,406L592,406M683,444L755,444M469,399L526,399M614,422L674,422', '#e0a060', 1, ' opacity=".5"');
  s += S('M536,399.5l.1,0M586,399.5l.1,0M538,409l.1,0M584,409l.1,0M690,437l.1,0M746,437l.1,0M476,393l.1,0M520,393l.1,0M476,401.5l.1,0M388,441l.1,0M620,416l.1,0M668,425l.1,0', OL, 3.6);
  s += S('M535.4,398.7l.1,0M585.4,398.7l.1,0M689.4,436.2l.1,0M475.4,392.2l.1,0M619.4,415.2l.1,0', '#dcbe89', 1.3);
  // dry-brush: short strokes of light and shade following the planks
  const rb = R(99);
  let dl = '', dd = '';
  for (let i = 0; i < 70; i++) {
    const x0 = 230 + rb() * 600, y0 = 380 + rb() * 78, x1 = 520 + (x0 - 520) * (1 - (458 - y0) / 86 * .316), dx = (x0 - 520) * .37 / 86;
    const L = 6 + rb() * 14, d = `M${P(x0, y0)}l${P(-dx * L, -L)}`;
    if (x0 < 560 + rb() * 120 && y0 > 400) dl += d; else dd += d;
  }
  s += S(dl, '#ffd98a', 2.2, ' opacity=".28"') + S(dd, '#4c2c39', 2, ' opacity=".3"');
  // patched plank: a newer scrap board nailed over a split, one nail never went in properly
  s += `<path d="M364,437L438,430L448,461L358,463Z" fill="#d9b277" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`;
  s += F('M424,431.5L438,430L448,461L433,461.6Z', '#986951', ' opacity=".55"') + F('M366,439L420,434L421,438L367,443Z', '#fff1c9', ' opacity=".45"');
  s += S('M372,447Q398,441 428,441M376,455Q402,451 436,450', '#986951', 1.3) + F(blob(400, 448, 7, 3, R(65), 6, .2), '#4a8a90', ' opacity=".75"');
  s += S('M372,442l.1,0M428,436l.1,0M376,457l.1,0', OL, 3.8) + S('M371.4,441.3l.1,0M427.4,435.3l.1,0', '#fff1c9', 1.3);
  s += `<g transform="translate(436,456) rotate(14)" fill="none" stroke-linecap="round"><path d="M0,0L1,-8Q2,-13.5 9,-11.5" stroke="${OL}" stroke-width="5.4"/><path d="M0,0L1,-8Q2,-13.5 9,-11.5" stroke="#a9b9b6" stroke-width="2.2"/></g>`;
  o += s + `</g>\n`;
}
// stem post down into the bilge
o += F('M512,355L528,355L526,376L514,376Z', '#794b46', ` stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"`) + S('M516.5,359L517,373', '#d48d4c', 1.6, ' stroke-linecap="round"') + '\n';

// 3. gunwales: varnished cap on top, teal-painted inwale face below, wear and grain
o += F(rails, `url(#${N}rl)`, ` stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"`) + '\n';
{
  const r = R(17);
  let s = `<g clip-path="url(#${N}rails)" fill="none" stroke-linecap="round" stroke-linejoin="round">`;
  // inwale face (lower half of the band) in shade
  s += F(strip(outerL, innerL, .52, 1.08, 0, 1) + strip(outerR, innerR, .52, 1.08, 0, 1), '#794b46', ' opacity=".8"');
  s += F(strip(outerR, innerR, .52, 1.08, 0, 1), '#6b4a7a', ' opacity=".35"');
  // old teal paint on the inwale, chipped down to the wood
  for (const [a, b, t0, t1, sd] of [[outerL, innerL, .02, .2, 1], [outerL, innerL, .27, .52, 2], [outerL, innerL, .6, .74, 3], [outerL, innerL, .8, .95, 4], [outerR, innerR, .03, .15, 5], [outerR, innerR, .46, .64, 6], [outerR, innerR, .7, .92, 7]]) {
    s += F(rag(a, b, .58, 1.05, t0, t1, R(sd * 13), 7, .3), '#4a8a90', ` stroke="#2c3643" stroke-width="1.4"`);
    s += S(seg(lq(a, b, .64), t0 + .02, t1 - .03), '#92b6a4', 1.8, ' opacity=".8"');
  }
  s += S(seg(lq(outerR, innerR, .8), .47, .62) + seg(lq(outerR, innerR, .82), .72, .9), '#33515a', 2.4, ' opacity=".7"');
  // the cap seam + its sunny top edge, broken into strokes like a brush
  s += S(seg(lq(outerL, innerL, .52), 0, 1) + seg(lq(outerR, innerR, .52), 0, 1), '#4c2c39', 2);
  s += S(seg(lq(outerL, innerL, .12), .02, .3) + seg(lq(outerL, innerL, .1), .36, .7) + seg(lq(outerL, innerL, .13), .76, .97), '#fff1c9', 3, ' opacity=".85"');
  s += S(seg(lq(outerR, innerR, .12), .03, .3) + seg(lq(outerR, innerR, .1), .5, .7) + seg(lq(outerR, innerR, .12), .76, .97), '#fff1c9', 3.2, ' opacity=".95"');
  // low sun glazing the cap tops
  s += F(strip(outerL, innerL, .03, .3, .05, .98) + strip(outerR, innerR, .03, .3, .02, .98), '#ffd98a', ' opacity=".3"');
  // worn bare patches on the cap
  s += F(rag(outerL, innerL, .04, .42, .4, .5, R(70), 4, .08) + rag(outerR, innerR, .05, .4, .55, .62, R(71), 4, .08) + rag(outerR, innerR, .06, .42, .18, .26, R(72), 4, .08), '#ffd98a', ' opacity=".5"');
  // cap grain
  let g = '';
  for (let i = 0; i < 9; i++) { const f = .18 + r() * .28, t0 = r() * .8; const side = i % 2 ? [outerR, innerR] : [outerL, innerL]; g += seg(lq(side[0], side[1], f), t0, Math.min(.98, t0 + .1 + r() * .2)); }
  s += S(g, '#986951', 1.3, ' opacity=".8"');
  // gouges & scratches
  s += S('M292,399l8,12M300,397l7,11M612,361l-5,10M836,424l-9,13M404,377l5,9', OL, 2);
  // moss creeping over the low ends of the rails
  s += S(seg(lq(outerL, innerL, .7), .06, .2) + seg(lq(outerR, innerR, .75), .05, .14), '#5f8f5e', 9, ' opacity=".8"');
  s += S(seg(lq(outerL, innerL, .62), .09, .15) + seg(lq(outerR, innerR, .66), .07, .11), '#8fbf5a', 3.2, ' opacity=".9"');
  o += s + '</g>\n';
}
o += S('M168,438l1,7M186,431l1,5M882,433l-1,7', '#5f8f5e', 3.4, ' stroke-linecap="round"') + '\n';
// tooth marks around the bite and one tooth it left behind
o += S(`M${n(bS[0] + 4)},${n(bS[1] + 13)}l2,4M${n(bS[0] + 17)},${n(bS[1] + 18)}l1,4.5M${n(bS[0] + 31)},${n(bS[1] + 19)}l-1,4`, OL, 1.8, ' stroke-linecap="round"');


// 4. breasthook with a scratched-in tally of fish
o += `<g stroke-linejoin="round" stroke-linecap="round" fill="none">
${F('M520,340L430,371Q520,354 610,371Z', '#c08a4e', ` stroke="${OL}" stroke-width="3.4"`)}
${F('M520,344L458,365Q500,357 530,356Z', '#ffd98a', ' opacity=".4"')}
${F('M546,353L594,367Q562,360 530,358Z', '#6b4a7a', ' opacity=".35"')}
${S('M436,370Q520,354 604,370', '#fff1c9', 1.6, ' opacity=".7" transform="translate(0,-2.6)"')}
${S('M465,367l3,-10M471,366l3,-10M477,365l3,-10M483,364l3,-10M461,361l27,-3M495,362l3,-10M501,361l3,-10M507,360l3,-10M513,359.5l3,-10M492,357l26,-3M534,357.5l3,-9M540,358l3,-9', '#4c2c39', 2.4)}
${S('M466,366l3,-10M472,365l3,-10M478,364l3,-10M484,363l3,-10M496,361l3,-10M502,360l3,-10M508,359l3,-10M514,358.5l3,-10M535,356.5l3,-9M541,357l3,-9', '#fff1c9', 1, ' opacity=".7"')}
${S('M552,361q8,-7 16,0q-8,6 -16,0M568,361l6,-4M568,361l6,4M556,359l2,2M558,359l-2,2', '#4c2c39', 1.6)}
${S(blob(520, 349, 6, 3.8, R(8), 8, .1), OL, 4.4) + S(blob(520, 349, 6, 3.8, R(8), 8, .1), '#e0934a', 1.8)}
</g>
`;
// outer contour again on top so the silhouette line stays fat
o += S(outline, OL, 5.8, ' stroke-linejoin="round"') + '\n';
o += F(`M${P(bS[0] + 14, bS[1] + 18)}l8,0l-2.6,-6.2Z`, '#f1ead8', ` stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"`) + '\n';

// 5. bent nails sticking up
const nail = (x, y, rot, k = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})"><path d="M0,0L1,-8Q2,-13.5 9,-11.5" stroke="${OL}" stroke-width="5.4"/><path d="M0,0L1,-8Q2,-13.5 9,-11.5" stroke="#a9b9b6" stroke-width="2.2"/><path d="M-.5,-6L.2,-9.5" stroke="#fff1c9" stroke-width="1.2"/></g>`;
o += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${nail(356, 380, -8)}${nail(704, 386, 24, .95)}${nail(486, 416, -24, .85)}</g>\n`;

// 6. bilge puddle reflecting the sky, with a cig butt floating in it
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(572, 439, 62, 10.5, R(12), 11, .18), `url(#${N}pd)`, ` stroke="#33515a" stroke-width="2.4"`)}
${F(blob(588, 434.5, 30, 3.4, R(13), 8, .25), '#fff1c9', ' opacity=".75"')}
${S('M526,442q8,-2 16,0M592,445q10,-2.5 20,0M546,437q6,-1 10,0', '#f1ead8', 1.6)}
<g transform="translate(36,1)">${F('M519,438.5l16,-4.5l1.6,4.4l-15.6,4.6Z', '#f1ead8', ` stroke="${OL}" stroke-width="2"`)}${F('M531,435.2l4,-1.2l1.6,4.4l-4,1.2Z', '#e0934a')}
${S('M536.5,433.6l.6,1.6M520,439l.6,2', '#4c2c39', 2.4)}${S('M520,447q8,2 16,-.6', '#33515a', 1.4)}</g>
</g>
`;
// 7. gaff: a pole with a mean steel hook, lying across the floor
{
  const pole = 'M440,474L604,400', hk = 'M600,401C614,396 624,388 622,376C620,366 606,364 602,372';
  o += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
${S(pole, OL, 12) + S(pole, '#b9824f', 7) + S('M442,470L602,397.8', '#f4c98a', 2.2, ' opacity=".85"') + S('M444,478L606,404', '#794b46', 1.8, ' opacity=".8"')}
${S('M454,467l28,-12.6', OL, 11.5) + S('M454,467l28,-12.6', '#c8483c', 7.5) + S('M455,464.4l26,-11.7', '#d9737a', 1.6) + S('M462,468l-3,-8M470,464.4l-3,-8M478,461l-3,-8', '#8a2f3a', 1.4)}
${S(hk, OL, 9) + S(hk, '#a9b9b6', 4.4) + S('M615,392C621,386 620,374 614,370', '#fff1c9', 1.6)}
${F('M602,372l-6,-2l5,8Z', '#a9b9b6', ` stroke="${OL}" stroke-width="2.2"`)}
</g>\n`;
}
// 8. crushed beer can near the bow
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(456, 397, 26, 6, R(80), 8, .15), '#3a2430', ' opacity=".5"')}
${F('M436,382C446,378 458,383 468,379L476,381C478,387 478,393 475,398C464,402 452,396 440,401C434,396 433,388 436,382Z', '#c8483c', ` stroke="${OL}" stroke-width="3"`)}
${F('M450,381.5L456,384L452,391L458,398L451,399L447,391Z', '#8a2f3a')}
${S('M440,385C448,382 458,386 468,383', '#ffd98a', 1.8, ' opacity=".85"')}
${F('M441,392l10,-1.5l1,4l-10,2Z', '#f1ead8')}${F('M458,388l10,-1.6l1.2,5l-9.6,1.8Z', '#f1ead8')}
${F(blob(474, 389.5, 4.2, 8.6, R(81), 7, .06), '#a9b9b6', ` stroke="${OL}" stroke-width="2.4"`)}${F('M473,387l3,-.4l.4,3l-3,.4Z', '#4c2c39')}
${F(blob(437.5, 391.5, 3.6, 8.4, R(82), 7, .06), '#dcbe89', ` stroke="${OL}" stroke-width="2.4"`)}
</g>
`;
// 9. coil of rope
{
  const rings = [[654, 432, 47, 14, 21], [652, 425, 40, 11.5, 22], [655, 418.5, 32, 9, 23]];
  let s = F(blob(660, 442, 60, 9, R(20), 9, .12), '#3a2430', ' opacity=".55"');
  s += S('M694,436C712,446 716,426 736,433', OL, 12, ' stroke-linecap="round"') + S('M694,436C712,446 716,426 736,433', '#d9b070', 7.4, ' stroke-linecap="round"');
  s += S('M704,437l4,5M716,430l4,5M727,428l3,5', '#986951', 1.5, ' stroke-linecap="round"') + S('M739,429l7,-4M740,433l8,1M738,437l5,5', OL, 1.8, ' stroke-linecap="round"') + S('M740,429l6,-3M741,433l6,1', '#f1ead8', .9, ' stroke-linecap="round"');
  for (const [cx, cy, rx, ry, sd] of rings) {
    const id = `${N}r${sd}`;
    defs += `<path id="${id}" d="${blob(cx, cy, rx, ry, R(sd), 12, .035)}"/>`;
    s += `<use href="#${id}" fill="none" stroke="${OL}" stroke-width="12.4"/><use href="#${id}" fill="none" stroke="#cfa868" stroke-width="7.6"/>`;
    let ticks = '';
    for (let a = .1; a < 3.1; a += .34) { const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; ticks += `M${P(x - 2.2, y - 3)}l4.4,6`; }
    for (let a = 3.5; a < 5.9; a += .5) { const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; ticks += `M${P(x - 2, y - 2)}l4,4`; }
    s += S(`M${P(cx - rx * .4, cy - ry * .95)}A${n(rx)},${n(ry)} 0 0 1 ${P(cx + rx * .97, cy + ry * .1)}`, '#fff1c9', 2.4, ' stroke-linecap="round" transform="translate(1,-1.5)"');
    s += S(`M${P(cx + rx * .3, cy + ry * .95)}A${n(rx)},${n(ry)} 0 0 1 ${P(cx - rx * .98, cy - ry * .1)}`, '#8a5a8f', 2.6, ' stroke-linecap="round" opacity=".7" transform="translate(-.5,1.8)"');
    s += S(ticks, '#986951', 1.5, ' stroke-linecap="round"');
  }
  s += F(blob(655, 418.5, 25, 5, R(24), 8, .06), '#3a2430');
  o += `<g>${s}</g>\n`;
}
// 10. bait bucket; one worm peeks over the rim and does not like what it sees
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(330, 458, 48, 7, R(30), 8, .1), '#2c222b', ' opacity=".45"')}
${F('M289,417L296,462L357,462L364,417Z', `url(#${N}bk)`, ` stroke="${OL}" stroke-width="4.6"`)}
${S('M300,424L304,456', '#e3f1e2', 3.4, ' opacity=".7"')}
${F('M342,424C338,434 344,440 340,458L357,458L361,424Z', '#33515a', ' opacity=".5"')}
${S('M291,431C312,438 342,438 362,431M293,447C314,453 340,453 359,447', OL, 2.2, ' opacity=".7"')}
${F(blob(322, 446, 10, 5, R(31), 7, .2), '#8a5a48', ' opacity=".7"')}${F(blob(318, 443.5, 4, 2, R(35), 6, .2), '#c9793a', ' opacity=".8"')}
${F('M316,438l3,-3l3,4l-3,2Z', '#33515a', ' opacity=".6"')}
${F(blob(326.5, 416.5, 38.5, 11, R(32), 12, .03), '#b3cfc0', ` stroke="${OL}" stroke-width="4.2"`)}
${F(blob(326.5, 417, 31.5, 7.4, R(33), 12, .04), '#3a2430', ` stroke="${OL}" stroke-width="2.2"`)}
${F(blob(318, 419, 18, 3.6, R(34), 8, .2), '#673b3f')}
${S('M296,411.5q14,-5 30,-5.5', '#fff1c9', 2, ' opacity=".85"')}
${S('M291,422Q326,458 362,422', OL, 5) + S('M291,422Q326,458 362,422', '#c9d6cf', 1.8)}
<g fill="none">${S('M312,417C306,425 316,431 309,440M330,419C336,426 330,430 334,436', OL, 8.6) + S('M312,417C306,425 316,431 309,440M330,419C336,426 330,430 334,436', '#d98a8f', 4.8) + S('M310,426l3,2.5M332,428l2,1.5', '#a8607a', 2.6)}
${S('M343,418C346,408 336,402 344,390', OL, 13) + S('M343,418C346,408 336,402 344,390', '#e09a94', 9) + S('M344,413l-5,-1M340,405l-5,0', '#a8607a', 2.2) + S('M340,412C341,406 337,401 341,394', '#fff1c9', 1.8, ' opacity=".8"')}</g>
${F(blob(339.5, 391, 3.6, 4, R(36), 7, .05), '#f1ead8', ` stroke="${OL}" stroke-width="1.6"`) + F(blob(347.5, 391.5, 2.6, 3, R(37), 7, .05), '#f1ead8', ` stroke="${OL}" stroke-width="1.6"`)}
${S('M340.5,392.2l.1,0', OL, 2.8) + S('M347,392.6l.1,0', OL, 2.4)}
${S('M335,386.5l7,2.4M350,388.5l-4.6,1.4', OL, 2.4)}
</g>
`;
o = relAll(o.replace('</defs>', defs + '</defs>')).replace(/(\d)\.(\d)00\b/g, '$1.$2');
save('boat-1', o);
