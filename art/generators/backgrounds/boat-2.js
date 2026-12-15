// boat-2: the aluminium jon boat, first person. Painterly repaint to sit with boat-1.
// Riveted, dented, sticker-bombed; bench seat, bait cooler, thermos, red beacon, duct tape on the dent.
const { R, n, P, save } = require('./lib.js');
// lumpy blob written as quadratic curves through edge midpoints (same recipe as boat-1)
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
const N = 'boat-2-', OL = '#2c222b';
const pt = a => P(a[0], a[1]);
const { outerL, outerR, innerL, innerR, chineL, chineR, fwd, rev, sub, at, ext, Q } = G;
const eOL = ext(outerL), eOR = ext(outerR), eIL = ext(innerL), eIR = ext(innerR), eCL = ext(chineL), eCR = ext(chineR);
const lq = (a, b, f) => Q(...['p0', 'p1', 'p2'].map(k => [a[k][0] + (b[k][0] - a[k][0]) * f, a[k][1] + (b[k][1] - a[k][1]) * f]));
const seg = (q, t0, t1) => `M${pt(at(q, t0))}${sub(q, t0, t1)}`;
const strip = (a, b, f1, f2, t0, t1) => { const u = lq(a, b, f1), v = lq(a, b, f2); return `${seg(u, t0, t1)}L${pt(at(v, t1))}${sub(v, t1, t0)}Z`; };
const rag = (a, b, f1, f2, t0, t1, rand, steps = 7, jf = .12) => {
  const p = [];
  for (let i = 0; i <= steps; i++) { const t = t0 + (t1 - t0) * i / steps; p.push(at(lq(a, b, f1 + (rand() - .3) * jf * (i % 2 ? 1.6 : .6)), t)); }
  for (let i = steps; i >= 0; i--) { const t = t0 + (t1 - t0) * i / steps; p.push(at(lq(a, b, f2 + (rand() - .5) * jf), t)); }
  return 'M' + p.map(pt).join('L') + 'Z';
};

// outer silhouette with the dent knocked into the right gunwale (kept from the old boat-2)
const dS = at(outerR, .48), dE = at(outerR, .36), dL = Math.hypot(dE[0] - dS[0], dE[1] - dS[1]), dN = [-(dE[1] - dS[1]) / dL, (dE[0] - dS[0]) / dL];
const dP = (f, k) => P(dS[0] + (dE[0] - dS[0]) * f + dN[0] * k, dS[1] + (dE[1] - dS[1]) * f + dN[1] * k);
const dent = `C${dP(.12, 9)} ${dP(.5, 8)} ${dP(.62, 4)}C${dP(.72, 1)} ${dP(.86, 2.5)} ${pt(dE)}`;
const outline = `M${pt(eOL)}L110,450${fwd(outerL)}${sub(outerR, 1, .48)}${dent}${sub(outerR, .36, 0)}L${pt(eOR)}`;
const hull = outline + 'Z';
const rails = outline + `L${pt(eIR)}L890,450${fwd(innerR)}Q520,346 500,353${rev(innerL)}L${pt(eIL)}Z`;
const inside = `M${pt(eIL)}L150,450${fwd(innerL)}Q520,346 540,353${rev(innerR)}L${pt(eIR)}Z`;
const floor = `M${pt(eCL)}L212,450${fwd(chineL)}${rev(chineR)}L${pt(eCR)}Z`;
const wallL = `M${pt(eIL)}L150,450${fwd(innerL)}L520,372${rev(chineL)}L${pt(eCL)}Z`;
const wallR = `M520,372${rev(chineR)}L${pt(eCR)}L${pt(eIR)}L890,450${fwd(innerR)}Z`;
const S = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`;
const F = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`;
// bow casting deck: plate from the prow back to these points on the rail inner edges
const dkL = at(innerL, .78), dkR = at(innerR, .78);
const deck = `M520,341L${pt(dkL)}Q520,385 ${pt(dkR)}Z`;

let o = `<defs>
<clipPath id="${N}hull"><path d="${hull}"/></clipPath>
<clipPath id="${N}in"><path d="${inside}"/></clipPath>
<clipPath id="${N}floor"><path d="${floor}"/></clipPath>
<clipPath id="${N}rails"><path d="${rails}"/></clipPath>
<clipPath id="${N}deck"><path d="${deck}"/></clipPath>
<linearGradient id="${N}fl" x1="0" y1="372" x2="0" y2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3a3f55"/><stop offset=".45" stop-color="#6a6f78"/><stop offset="1" stop-color="#b3a68a"/></linearGradient>
<linearGradient id="${N}wl" x1="0" y1="350" x2="0" y2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6f7470"/><stop offset="1" stop-color="#c9b994"/></linearGradient>
<linearGradient id="${N}wr" x1="0" y1="350" x2="0" y2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3a3a52"/><stop offset="1" stop-color="#5d5f74"/></linearGradient>
<linearGradient id="${N}rl" x1="110" y1="0" x2="930" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d8d4bd"/><stop offset=".45" stop-color="#c2c8b8"/><stop offset=".7" stop-color="#e6dcbf"/><stop offset="1" stop-color="#9aa9a4"/></linearGradient>
<linearGradient id="${N}dk" x1="430" y1="340" x2="610" y2="384" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e2dcc4"/><stop offset=".5" stop-color="#a7b4ac"/><stop offset="1" stop-color="#6f7f84"/></linearGradient>
<linearGradient id="${N}bn" x1="0" y1="418" x2="0" y2="440" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9a9c90"/><stop offset=".5" stop-color="#d9caa4"/><stop offset="1" stop-color="#f2dcaa"/></linearGradient>
<linearGradient id="${N}bf" x1="140" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a39478"/><stop offset=".45" stop-color="#7f8584"/><stop offset="1" stop-color="#4c4a62"/></linearGradient>
<linearGradient id="${N}pd" x1="0" y1="396" x2="0" y2="416" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f6d79a"/><stop offset=".45" stop-color="#92b6a4"/><stop offset="1" stop-color="#4a8a90"/></linearGradient>
<linearGradient id="${N}th" x1="672" y1="0" x2="708" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a9d07a"/><stop offset=".35" stop-color="#6f9e5e"/><stop offset="1" stop-color="#33515a"/></linearGradient>
<linearGradient id="${N}ck" x1="300" y1="0" x2="398" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e0634c"/><stop offset=".55" stop-color="#c8483c"/><stop offset="1" stop-color="#7d2f36"/></linearGradient>
<radialGradient id="${N}gl"><stop offset="0" stop-color="#ff8a6a" stop-opacity=".7"/><stop offset=".45" stop-color="#d9373a" stop-opacity=".25"/><stop offset="1" stop-color="#c8483c" stop-opacity="0"/></radialGradient>
</defs>
`;
// compact path data: absolute -> relative commands, short number format (from boat-1)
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
// a hammered dent: dark scoop below, sunny crescent on its upper-left lip
const dimple = (x, y, rx, ry, sd, rot = 0) => F(blob(x + rx * .12, y + ry * .2, rx, ry, R(sd), 8, .2, rot), '#3a3a52', ' opacity=".45"') +
  S(`M${P(x - rx * .9, y + ry * .1)}Q${P(x - rx * .4, y - ry * 1.2)} ${P(x + rx * .7, y - ry * .7)}`, '#fff1c9', 1.6, ' opacity=".75"') +
  S(`M${P(x - rx * .5, y + ry * .9)}Q${P(x + rx * .3, y + ry * 1.3)} ${P(x + rx * .95, y + ry * .2)}`, '#e6dcbf', 1.2, ' opacity=".45"');

// 1. hull base + inner walls (bare aluminium, the left one catching the sun)
o += F(hull, '#3a3f55', ` stroke="${OL}" stroke-width="6" stroke-linejoin="round"`) + '\n';
o += F(wallL, `url(#${N}wl)`) + F(wallR, `url(#${N}wr)`) + '\n';
{
  const r = R(41);
  let s = `<g clip-path="url(#${N}hull)" fill="none" stroke-linecap="round" stroke-linejoin="round">`;
  // old marsh-green paint band along the top of the walls, chipped down to bright metal
  s += F(rag(innerL, chineL, .02, .42, .06, .92, r, 9), '#4f7a64', ' opacity=".8"') + F(rag(innerR, chineR, .02, .42, .06, .92, r, 9), '#33515a', ' opacity=".85"');
  s += F(rag(innerL, chineL, .08, .3, .3, .52, r, 4, .06) + rag(innerL, chineL, .1, .26, .62, .74, r, 3, .06), '#dcd6bc', ' opacity=".75"');
  s += F(rag(innerR, chineR, .1, .3, .4, .58, r, 4, .06), '#9aa9a4', ' opacity=".6"');
  s += F(strip(innerL, chineL, .45, .98, .05, .75), '#f4c98a', ' opacity=".18"');
  // pressed strakes: dark groove with a lit lip
  let gr = '', lit = '';
  for (const f of [.46, .74]) { gr += seg(lq(innerL, chineL, f), 0, 1) + seg(lq(innerR, chineR, f), 0, 1); lit += seg(lq(innerL, chineL, f + .07), 0, .96) + seg(lq(innerR, chineR, f + .07), .1, .6); }
  s += S(gr, OL, 2.4, ' opacity=".65"') + S(lit, '#fff1c9', 1.3, ' opacity=".45"');
  // riveted ribs (aluminium channel) from rail down to the chine
  let ribs = '', ribL = '', rv = '';
  for (const t of [.2, .45, .68, .87]) {
    const a = at(innerL, t), b = at(chineL, t + .05), c = at(innerR, t), d = at(chineR, t + .05);
    ribs += `M${pt(a)}L${pt(b)}M${pt(c)}L${pt(d)}`; ribL += `M${P(a[0] + 2.6, a[1])}L${P(b[0] + 2.6, b[1])}`;
    for (const k of [.3, .62, .9]) { const p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], q = [c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * k]; rv += `M${pt(p)}l.1,0M${pt(q)}l.1,0`; }
  }
  s += S(ribs, OL, 8) + S(ribs, '#7f8f8f', 4.2) + S(ribL, '#fff1c9', 1.4, ' opacity=".6"') + S(rv, OL, 3.4);
  // chalky oxidation + grime where the walls meet the floor
  s += F(blob(300, 412, 26, 5, R(42), 8, .3, -.3) + blob(742, 404, 20, 4, R(43), 8, .3, .3), '#e3e6d4', ' opacity=".28"');
  s += S(seg(chineL, 0, .5) + seg(chineR, 0, .42), '#2c3643', 7, ' opacity=".5"');
  s += S(seg(lq(chineL, innerL, .1), .04, .3) + seg(lq(chineR, innerR, .1), .06, .24), '#794b46', 3.4, ' opacity=".5"');
  s += dimple(258, 418, 9, 4, 44, -.3) + dimple(784, 414, 8, 3.6, 45, .3);
  o += s + '</g>\n';
}
// 2. ribbed floor
{
  let s = `<g clip-path="url(#${N}floor)" fill="none" stroke-linecap="round"><rect x="180" y="366" width="680" height="94" fill="url(#${N}fl)"/>`;
  // big painterly light and shade masses
  s += F(blob(430, 430, 140, 20, R(5), 10, .2), '#ffd98a', ' opacity=".26"') + F(blob(360, 446, 70, 9, R(6), 8, .2), '#fff1c9', ' opacity=".16"');
  s += F(blob(520, 380, 150, 14, R(3), 9, .15), '#3a2c45', ' opacity=".55"');
  s += F(`M860,458L828,450${fwd(chineR)}L516,384Q640,404 700,458Z`, '#6b4a7a', ' opacity=".38"');
  // pressed ribs across the floor, closer together toward the bow; each a groove + a lit edge
  const ys = [385, 391.5, 399, 408, 419, 432, 448];
  s += S(ys.map(y => `M190,${n(y + 2.6)}Q520,${n(y + 4.6)} 850,${n(y + 2.6)}`).join(''), OL, 2.2, ' opacity=".6"');
  s += S(ys.map((y, i) => `M${200 + i * 9},${n(y)}Q520,${n(y + 2)} ${700 - i * 12},${n(y + .6)}`).join(''), '#fff1c9', 1.5, ' opacity=".45"');
  // keel seam and its rivets
  s += S('M520,372L520,460', OL, 2.6, ' opacity=".7"') + S('M522.5,380L523.5,460', '#cfd6c8', 1, ' opacity=".5"');
  s += S('M513,388L511,458M527,388L529,458', OL, 3.4, ' stroke-dasharray=".1 9"') + S('M512.4,387.4L510.4,457.4M526.4,387.4L528.4,457.4', '#fff1c9', 1.2, ' stroke-dasharray=".1 9" opacity=".8"');
  // dry-brush scuffs along the ribs
  const rb = R(99); let dl = '', dd = '';
  for (let i = 0; i < 46; i++) {
    const x0 = 230 + rb() * 580, y0 = 384 + rb() * 70, L = 8 + rb() * 18, d = `M${P(x0, y0)}l${n(L)},${n((rb() - .5) * 2)}`;
    if (x0 < 520 + rb() * 120 && y0 > 400) dl += d; else dd += d;
  }
  s += S(dl, '#fff1c9', 2, ' opacity=".3"') + S(dd, '#2c3643', 1.8, ' opacity=".35"');
  // oxidation blooms, a dent, old fish scales stuck to the metal
  s += F(blob(612, 438, 16, 4, R(7), 8, .3) + blob(406, 396, 12, 3, R(8), 8, .3), '#e3e6d4', ' opacity=".3"');
  s += dimple(650, 424, 14, 4.5, 46) + dimple(460, 410, 10, 3.4, 47);
  s += S('M562,446q3,-3 6,0M570,449q3,-3 6,0M432,437q3,-3 6,0', '#e6dcbf', 1.4, ' opacity=".8"');
  o += s + `</g>\n`;
}
// 3. bilge puddle reflecting the sky, a drowned bottle cap
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(600, 408, 52, 7.5, R(12), 11, .18), `url(#${N}pd)`, ` stroke="#33515a" stroke-width="2.2"`)}
${F(blob(612, 404.5, 24, 2.4, R(13), 8, .25), '#fff1c9', ' opacity=".75"')}
${S('M560,410q8,-2 16,0M618,412q10,-2 18,0', '#f1ead8', 1.4)}
${F(blob(578, 407, 4.6, 2.6, R(14), 7, .1), '#c8483c', ` stroke="${OL}" stroke-width="1.6"`)}${S('M576,406l3,-.6', '#ffd98a', 1)}
</g>
`;
// 4. bow casting deck plate
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(`M${pt(dkL)}Q520,385 ${pt(dkR)}l-1,7Q520,392 ${n(dkL[0] + 1)},${n(dkL[1] + 7)}Z`, '#3a3f55', ` stroke="${OL}" stroke-width="2.6"`)}
${S(`M${n(dkL[0] + 8)},${n(dkL[1] + 6)}Q520,388 ${n(dkR[0] - 30)},${n(dkR[1] + 2)}`, '#9aa9a4', 1.4, ' opacity=".7"')}
${F(deck, `url(#${N}dk)`, ` stroke="${OL}" stroke-width="3.2"`)}
<g clip-path="url(#${N}deck)">
${F(blob(468, 360, 50, 8, R(21), 9, .2, -.3), '#fff1c9', ' opacity=".5"')}
${F(blob(588, 372, 60, 8, R(22), 9, .2, .25), '#6b4a7a', ' opacity=".3"')}
${S(`M${pt(dkL)}Q520,385 ${pt(dkR)}`, OL, 3.6, ' stroke-dasharray=".1 13" transform="translate(0,-5)"')}
${S(`M${pt(dkL)}Q520,385 ${pt(dkR)}`, '#fff1c9', 1.3, ' stroke-dasharray=".1 13" transform="translate(-.7,-5.8)"')}
${S('M452,366l30,-2M556,368l26,3M470,358l18,-1', '#fff1c9', 1.8, ' opacity=".55"')}
${dimple(500, 370, 9, 2.6, 23)}
</g>
</g>
`;
// cleat at the prow
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(520, 356, 16, 3, R(41), 8, .1), '#2c3643', ' opacity=".55"')}
${F('M498,350C497,346 502,344 508,345L532,345C538,344 543,346 542,350C541,353.5 537,354 533,352L529,356L511,356L507,352C503,354 499,353.5 498,350Z', '#6f7f84', ` stroke="${OL}" stroke-width="3"`)}
${S('M502,348C508,347 530,347 538,348', '#fff1c9', 1.8)}
</g>
`;
// 5. gunwales: rolled aluminium cap on top, shaded inwale below, dents, rivets and scrapes
o += F(rails, `url(#${N}rl)`, ` stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"`) + '\n';
{
  const r = R(17);
  let s = `<g clip-path="url(#${N}rails)" fill="none" stroke-linecap="round" stroke-linejoin="round">`;
  s += F(strip(outerL, innerL, .55, 1.08, 0, 1) + strip(outerR, innerR, .55, 1.08, 0, 1), '#5d6a76', ' opacity=".8"');
  s += F(strip(outerR, innerR, .4, 1.08, 0, 1), '#6b4a7a', ' opacity=".3"');
  s += S(seg(lq(outerL, innerL, .55), 0, 1) + seg(lq(outerR, innerR, .55), 0, 1), '#2c3643', 2);
  // brush-broken sun on the rolled lip
  s += S(seg(lq(outerL, innerL, .16), .02, .28) + seg(lq(outerL, innerL, .13), .34, .66) + seg(lq(outerL, innerL, .16), .72, .97), '#fff8e0', 3.2, ' opacity=".95"');
  s += S(seg(lq(outerR, innerR, .16), .04, .3) + seg(lq(outerR, innerR, .14), .52, .72) + seg(lq(outerR, innerR, .16), .78, .97), '#fff1c9', 2.8, ' opacity=".8"');
  s += F(strip(outerL, innerL, .04, .34, .05, .98), '#ffd98a', ' opacity=".25"');
  // reflected sky in the inwale: a teal streak
  s += S(seg(lq(outerL, innerL, .72), .05, .5) + seg(lq(outerL, innerL, .74), .58, .9) + seg(lq(outerR, innerR, .74), .1, .3), '#92b6a4', 2.2, ' opacity=".7"');
  // rivet row along the inwale
  s += S(seg(lq(outerL, innerL, .8), 0, .98) + seg(lq(outerR, innerR, .8), 0, .98), OL, 3.8, ' stroke-dasharray=".1 16"');
  s += S(seg(lq(outerL, innerL, .76), 0, .98) + seg(lq(outerR, innerR, .76), 0, .98), '#fff1c9', 1.3, ' stroke-dasharray=".1 16"');
  // scratches and grain of the extrusion
  let g = '';
  for (let i = 0; i < 9; i++) { const f = .2 + r() * .3, t0 = r() * .8, side = i % 2 ? [outerR, innerR] : [outerL, innerL]; g += seg(lq(side[0], side[1], f), t0, Math.min(.98, t0 + .08 + r() * .16)); }
  s += S(g, '#7f8f8f', 1.2, ' opacity=".8"');
  s += S('M292,399l8,11M300,397l6,10M612,361l-5,9M404,377l5,8', OL, 1.8, ' opacity=".8"');
  // dents in the rail
  s += F(blob(338, 386, 20, 6, R(11), 9, .22, -.28), '#56707a') + F(blob(342, 388, 12, 3.2, R(15), 8, .22, -.28), '#3a3f55', ' opacity=".8"');
  s += S('M318,394q18,-14 42,-12', '#fff8e0', 2.2);
  s += S(`M${dP(.1, 11)}Q${dP(.4, 15)} ${dP(.66, 9)}`, '#fff8e0', 2.2);
  o += s + '</g>\n';
}
// outer contour again on top so the silhouette stays fat
o += S(outline, OL, 5.8, ' stroke-linejoin="round"') + '\n';

// duct tape slapped over the big dent, frayed ends, one corner already lifting
{
  const tape = (x, y, w, h, rot, sd) => {
    const r = R(sd), zz = []; for (let i = 0; i <= 4; i++) zz.push(P(w / 2 + (i % 2 ? 2.2 : 0), -h / 2 + h * i / 4));
    const zl = []; for (let i = 4; i >= 0; i--) zl.push(P(-w / 2 - (i % 2 ? 2.2 : 0), -h / 2 + h * i / 4));
    return `<g transform="translate(${n(x)},${n(y)}) rotate(${rot})">${F(`M${P(-w / 2, -h / 2)}Q0,${n(-h / 2 - 2 - r() * 2)} ${P(w / 2, -h / 2)}L${zz.join('L')}Q0,${n(h / 2 + 2)} ${P(-w / 2, h / 2)}L${zl.join('L')}Z`, '#a9b2ad', ` stroke="${OL}" stroke-width="2.4"`)}` +
      S(`M${n(-w / 2 + 3)},${n(-h / 2 + 2.6)}Q0,${n(-h / 2)} ${n(w / 2 - 3)},${n(-h / 2 + 2.6)}`, '#f6f1dc', 1.8) +
      S(`M${n(-w * .3)},${n(-h * .2)}l${n(w * .5)},0M${n(-w * .4)},${n(h * .15)}l${n(w * .6)},0`, '#7f8f8f', 1, ' opacity=".8"') +
      F(`M${n(w * .1)},${n(h / 2 - 1)}L${n(w / 2)},${n(h / 2 - 1)}L${n(w / 2)},${n(h * .1)}Z`, '#5d6a76', ' opacity=".5"') + '</g>';
  };
  const c = [(dS[0] + dE[0]) / 2, (dS[1] + dE[1]) / 2], tg = G.tan(outerR, .42), ang = Math.round(Math.atan2(tg[1], tg[0]) * 180 / Math.PI) + 180;
  o += `<g stroke-linejoin="round" stroke-linecap="round">${tape(c[0] + dN[0] * 9 - 3, c[1] + dN[1] * 9, 46, 12, ang - 3, 3)}${tape(c[0] + dN[0] * 8 + 8, c[1] + dN[1] * 8 + 2, 34, 11, ang + 9, 4)}`;
  o += F(`M${P(c[0] + dN[0] * 8 + 22, c[1] + dN[1] * 8 + 7)}l8,-1l-4,7Z`, '#d3d8cc', ` stroke="${OL}" stroke-width="1.8"`) + '</g>\n';
}
// stickers: each a die-cut white edge, a picture, and often a peeling corner
const stk = (x, y, rot, body, k = 1) => `<g transform="translate(${x},${y}) rotate(${rot})${k !== 1 ? ` scale(${k})` : ''}">${body}</g>`;
const sOL = ` stroke="${OL}" stroke-width="1.8"`;
o += `<g stroke-linejoin="round" stroke-linecap="round">
${stk(474, 370, -7, F('M-17,-5C-12,-10 6,-9 12,-4L18,-9L17,4L12,1C6,7 -12,7 -17,1Z', '#f1ead8', sOL) + F('M-13,-2C-8,-6 4,-6 9,-2L14,-5L13.6,2L9,0C4,4 -8,4 -13,0Z', '#4f7a64') + S('M-9,-1l.1,0', OL, 2.2) + S('M-2,-4l2,5M3,-4l1.6,4.6', '#2c3643', 1), 1.35)}
${stk(272, 405, -20, F('M0,-9L2.6,-3L9,-3L4,1.4L6,8L0,4L-6,8L-4,1.4L-9,-3L-2.6,-3Z', '#f1ead8', ` stroke="${OL}" stroke-width="3.6"`) + F('M0,-6.6L1.8,-2L6.4,-2L2.8,1L4.2,5.6L0,3L-4.2,5.6L-2.8,1L-6.4,-2L-1.8,-2Z', '#8a5a8f') + F('M-1,-3L1,-3L.6,0Z', '#ffd98a'), 1.3)}
${stk(628, 368, 18, F(blob(0, 0, 9, 7, R(25), 8, .08), '#b7e36a', sOL) + F(blob(0, -.6, 5.6, 4, R(26), 7, .1), '#4f7a64') + S('M-3,-1q3,-3 6,0M-2.4,1.6l4.8,0', '#f1ead8', 1.4), 1.2)}
${stk(540, 374, -4, F('M-11,-6L11,-6L11,6L-11,6Z', '#e0934a', sOL) + F('M-7,-1q7,-5 14,0q-7,5 -14,0', '#fff1c9') + S('M-11,6L-7,9L-5,6', OL, 1.4) + F('M7,6L11,6L11,2Z', '#c9c9b4', sOL), 1.25)}
${stk(508, 364, 8, F(blob(0, 0, 7.4, 6.4, R(24), 8, .06), '#f1ead8', sOL) + F('M-3.6,-1.4a1.8,1.8 0 1 0 .1,0ZM3.4,-1.4a1.8,1.8 0 1 0 .1,0Z', OL) + S('M-2.4,3.6l4.8,0M-1,2.6l0,2M1,2.6l0,2', OL, 1), 1.2)}
</g>
`;
// 6. red emergency beacon bolted to the deck, glowing
o += `<g stroke-linejoin="round" stroke-linecap="round">
<circle cx="572" cy="350" r="40" fill="url(#${N}gl)"/>
${F(blob(560, 368, 30, 5, R(52), 8, .2), '#ff8a6a', ' opacity=".35"')}
${F(blob(574, 366, 14, 3, R(51), 8, .1), '#2c3643', ' opacity=".6"')}
${S('M584,363C594,368 600,364 610,372', OL, 3.4) + S('M584,363C594,368 600,364 610,372', '#2c3643', 1.6)}
${F('M561,364L561,358L583,358L583,364C576,367 568,367 561,364Z', '#3a3f55', ` stroke="${OL}" stroke-width="2.6"`)}
${S('M564,361l16,0', '#9aa9a4', 1.2)}
${F('M563,358C562,348 566,340 572,340C578,340 582,348 581,358C576,360 568,360 563,358Z', '#c8483c', ` stroke="${OL}" stroke-width="2.8"`)}
${F('M574,342C579,345 580,352 579,357C576,358 574,358 572,358C575,352 576,347 574,342Z', '#7d2f36', ' opacity=".8"')}
${S('M567,355C566,350 567,346 570,343', '#ffb08a', 2.4)}${S('M566.6,344.5l.1,0', '#fff1c9', 2.4)}
</g>
`;
// 8. bench seat across the boat, riveted, with more stickers on its face
{
  const top = `M150,422Q520,412 890,422L900,434Q520,424 140,434Z`;
  const face = `M140,434Q520,424 900,434L900,451Q520,441 140,451Z`;
  let s = `<g clip-path="url(#${N}in)" stroke-linejoin="round" stroke-linecap="round">`;
  s += F(blob(520, 420, 360, 5, R(70), 10, .1), '#2c222b', ' opacity=".45"') + F('M130,448Q520,438 910,448L910,462L130,462Z', '#2c222b', ' opacity=".55"');
  s += F(top, `url(#${N}bn)`, ` stroke="${OL}" stroke-width="3.2"`) + F(face, `url(#${N}bf)`, ` stroke="${OL}" stroke-width="3.2"`);
  s += F('M560,427Q760,426 900,434L900,451Q760,443 560,444Z', '#3a3a52', ' opacity=".35"') + F('M600,419Q760,419 890,422L900,434Q760,426 610,425Z', '#6b4a7a', ' opacity=".22"');
  s += S('M190,431Q400,424 560,422', '#fff8e0', 2.4, ' opacity=".9"') + S('M150,436Q520,426 900,436', '#fff1c9', 1.4, ' opacity=".55"');
  
  s += S('M240,430l20,-1M300,428l28,-1M640,426l24,0M420,427l30,-1', '#5d6a76', 1.2, ' opacity=".8"');
  s += S('M180,445Q520,435 870,445', OL, 3.6, ' stroke-dasharray=".1 22"') + S('M179.4,444.3Q519.4,434.3 869.4,444.3', '#fff1c9', 1.2, ' stroke-dasharray=".1 22"');
  s += dimple(470, 441, 12, 3.2, 71) + dimple(760, 443, 9, 3, 72);
  o += s + '</g>\n';
  // stickers on the bench face: the anglerfish himself, a heart with a plaster, a fishhook
  o += `<g stroke-linejoin="round" stroke-linecap="round">
${stk(560, 438, -5, F(blob(0, 0, 11, 8, R(73), 9, .1), '#f1ead8', sOL) + F(blob(0, 0, 8.6, 6, R(74), 9, .14), '#e0934a') + F(blob(2, 2.4, 5, 2.6, R(75), 7, .1), '#986951') + F('M-5,-2.4a2.6,2.6 0 1 0 .1,0Z', '#f1ead8', ` stroke="${OL}" stroke-width="1"`) + S('M-5,-2l.1,0', OL, 1.8) + S('M-8,-4.6l5.6,1.4M-1,1.6q3,-1.4 6,0M0,1.8l.8,1.8M3,1.8l-.6,1.6', OL, 1.2) + S('M0,-6Q4,-12 9,-9', OL, 1.2) + F('M9,-9a1.6,1.6 0 1 0 .1,0Z', '#ffd98a'))}
${stk(436, 439, 7, F('M0,6C-10,-1 -9,-8 -4,-8C-2,-8 -1,-7 0,-5C1,-7 2,-8 4,-8C9,-8 10,-1 0,6Z', '#d9737a', ` stroke="#f1ead8" stroke-width="3"`) + S('M0,6C-10,-1 -9,-8 -4,-8C-2,-8 -1,-7 0,-5C1,-7 2,-8 4,-8C9,-8 10,-1 0,6Z', OL, 1) + F('M-6,-2L4,-6L6,-2L-4,2Z', '#dcbe89') + S('M-3,-1.4l.1,0M1,-3l.1,0', '#986951', 1.2))}
${stk(626, 437, -12, F('M-9,-7L9,-7L9,7L-9,7Z', '#4a8a90', sOL) + S('M2,-4l0,7q0,3 -3,3q-3,0 -3,-3', '#f1ead8', 1.8) + S('M-4,3l-1.4,-1.6', '#f1ead8', 1.6))}
</g>
`;
}
// 7. bait cooler on the bench, lid strapped down with duct tape, a tail sticking out
o += `<g stroke-linejoin="round" stroke-linecap="round" transform="translate(14,-9)">
${F(blob(354, 433, 56, 5, R(60), 8, .12), '#2c222b', ' opacity=".5"')}
${F('M305,399C330,396 372,395 398,395C402,406 402,419 399,430C372,433 334,435 307,434C303,422 302,410 305,399Z', `url(#${N}ck)`, ` stroke="${OL}" stroke-width="4"`)}
${F('M382,396L398,395C402,406 402,419 399,430L384,431C386,420 385,406 382,396Z', '#673b3f', ' opacity=".5"')}
${S('M310,402L311,428', '#f4a08a', 2.6, ' opacity=".7"')}
${S('M316,428C340,424 366,426 392,424', '#4c2c39', 1.6, ' opacity=".6"')}
${F(blob(328, 408, 20, 7, R(62), 8, .2), '#ffd98a', ' opacity=".25"')}${S('M318,420l14,-1M364,404l12,0M370,422l10,-1', '#f4a08a', 1.6, ' opacity=".7"')}${S('M395,402l-1,7', '#92b6a4', 2.2)}${F('M393.6,410a1.6,2.2 0 1 0 .1,0Z', '#92b6a4')}
${F('M330,409q12,-3 26,0l-1,9q-12,2 -24,0Z', '#3a2430', ' opacity=".55"')}${S('M332,411q11,-2 22,0', '#e0634c', 1.3)}
${F('M299,394C300,388 305,384 312,383C340,381 380,380 401,380C405,383 406,388 405,392C372,393 334,394 299,394Z', '#f1ead8', ` stroke="${OL}" stroke-width="3.6"`)}
${F('M299,394C334,394 372,393 405,392C405,395 405,397 403,399C372,400 334,400 303,401C301,399 300,397 299,394Z', '#dcbe89', ` stroke="${OL}" stroke-width="2.4"`)}
${S('M314,386L398,383', '#fff8e0', 1.8)}${F('M370,388L403,386L402,392L372,393Z', '#bfa878', ' opacity=".55"')}
${F('M344,381C348,380 354,380 358,381C357,388 360,396 359,401C358,412 359,422 358,432C354,433 349,433 345,433C346,422 344,412 345,401C344,394 346,388 344,381Z', '#a9b2ad', ` stroke="${OL}" stroke-width="2.2"`)}${S('M347,384l1,46', '#f6f1dc', 1.3)}${S('M344,398l14,0', '#5d6a76', 1.1)}
${stk(380, 414, -8, F(blob(0, 0, 7, 5.6, R(61), 8, .06), '#ffd98a', sOL) + F('M-3,0a3,3 0 1 0 6,0a3,3 0 1 0 -6,0', '#f1ead8') + S('M-1,0l.1,0', OL, 2.4) + S('M-5,-3l5,1.6', OL, 1.4))}
<g transform="translate(322,387) rotate(-34) scale(1.5)">${F('M0,-2C-4,-3 -7,-3 -9,-4C-12,-8 -16,-11 -21,-13C-19,-8 -17,-4 -15,-1C-17,2 -19,5 -22,8C-16,7 -12,4 -9,2C-6,2 -3,2 0,3Z', '#e0934a', ` stroke="${OL}" stroke-width="2"`)}${F('M-21,-13C-19,-8 -17,-4 -15,-1C-17,2 -19,5 -22,8C-19,8 -17,6 -16,4C-15,1 -16,-3 -18,-8Z', '#c9793a')}${S('M-9,-2l-9,-8M-9,0l-6,0M-9,1l-9,5', '#986951', 1)}${S('M-2,-2l-6,-1M-11,-7l-6,-4', '#ffd98a', 1.1)}</g>
</g>
`;
// 9. thermos standing on the bench, dented, hammertone green, cup lid jammed on
o += `<g stroke-linejoin="round" stroke-linecap="round" transform="translate(0,-6)">
${F(blob(698, 431, 24, 4, R(80), 8, .1), '#2c222b', ' opacity=".5"')}
<g transform="rotate(7 690 430)">
${F('M674,386L706,386L707,428C700,432 680,432 673,428Z', `url(#${N}th)`, ` stroke="${OL}" stroke-width="3.6"`)}
${F('M689,398C692,402 690,408 686,410C684,406 685,401 689,398Z', '#33515a', ' opacity=".7"')}${S('M687,397q4,1 4,5', '#d6eaa0', 1.2)}
${S('M678,392L678.6,425', '#d6eaa0', 2.4, ' opacity=".8"')}
${S('M682,404l.1,0M694,394l.1,0M698,416l.1,0M686,420l.1,0M700,404l.1,0', '#33515a', 2.2)}
${F('M673,410L707,410L707,418L673,418Z', '#c9c9b4', ` stroke="${OL}" stroke-width="2.4"`)}${S('M676,412.6l10,0', '#fff8e0', 1.4)}
${S('M706,394C716,394 716,414 706,416', OL, 6.4) + S('M706,394C716,394 716,414 706,416', '#5f7479', 2.6)}
${F('M672,386C671,378 673,372 676,370L704,370C707,372 709,378 708,386C700,389 680,389 672,386Z', '#a9b2ad', ` stroke="${OL}" stroke-width="3.2"`)}
${S('M676,377C684,375 698,375 705,377', '#fff8e0', 1.8)}${F('M696,372L704,370C707,372 709,378 708,386L700,387Z', '#5d6a76', ' opacity=".5"')}
${F(blob(690, 370, 14, 3, R(81), 9, .05), '#c9c9b4', ` stroke="${OL}" stroke-width="2.4"`)}
</g>
${S('M684,364q-5,-7 0,-13q4,-6 -1,-12M694,362q4,-6 0,-11', '#f1ead8', 2, ' opacity=".55"')}
</g>
`;
// a couple of rivets that shook loose, rolling around the floor
o += S('M462,428l.1,0M606,430l.1,0M410,446l.1,0', OL, 5, ' stroke-linecap="round"') + S('M461.4,427.4l.1,0M605.4,429.4l.1,0', '#fff1c9', 1.6, ' stroke-linecap="round"') + '\n';
o = relAll(o);
save('boat-2', o);
