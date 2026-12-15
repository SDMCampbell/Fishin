// boat-3: the party barge bow, first person. Painterly repaint to sit with boat-1.
// Astroturf deck, chrome rails with string lights, tiki torch, plastic flamingo, beer in a koozie.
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
const N = 'boat-3-', OL = '#2c222b';
const pt = a => P(a[0], a[1]);
const { outerL, outerR, fwd, rev, sub, at, ext, Q, mir } = G;
const eOL = ext(outerL), eOR = ext(outerR);
const lq = (a, b, f) => Q(...['p0', 'p1', 'p2'].map(k => [a[k][0] + (b[k][0] - a[k][0]) * f, a[k][1] + (b[k][1] - a[k][1]) * f]));
const seg = (q, t0, t1) => `M${pt(at(q, t0))}${sub(q, t0, t1)}`;
const strip = (a, b, f1, f2, t0, t1) => { const u = lq(a, b, f1), v = lq(a, b, f2); return `${seg(u, t0, t1)}L${pt(at(v, t1))}${sub(v, t1, t0)}Z`; };
const S = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`;
const F = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`;

const outline = `M${pt(eOL)}L110,450${fwd(outerL)}${rev(outerR)}L${pt(eOR)}`;
const hull = outline + 'Z';
// turf edge: a trim band's width inside the outer edge
const trimL = Q([134, 450], [326, 390], [520, 345]), trimR = mir(trimL);
const eTL = ext(trimL), eTR = ext(trimR);
const turf = `M${pt(eTL)}L134,450${fwd(trimL)}${rev(trimR)}L${pt(eTR)}Z`;
const trimBand = outline + `L${pt(eTR)}${fwd(trimR)}${rev(trimL)}L${pt(eTL)}Z`;
// railing: the deck edge scaled toward the horizon (so its height obeys the perspective)
const up = (p, k) => [p[0], 190 + (p[1] - 190) * k];
const railQ = (q, k) => Q(up(q.p0, k), up(q.p1, k), up(q.p2, k));
const topL = railQ(outerL, .8), topR = mir(topL), midL = railQ(outerL, .9), midR = mir(midL);
const TG = .7;                        // railings stop here: an open gate at the bow
const posts = [.0, .26, .5, TG];

let o = `<defs>
<clipPath id="${N}turf"><path d="${turf}"/></clipPath>
<clipPath id="${N}trim"><path d="${trimBand}"/></clipPath>
<linearGradient id="${N}tf" x1="0" y1="345" x2="0" y2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2f5a48"/><stop offset=".4" stop-color="#4f8a50"/><stop offset="1" stop-color="#7fae58"/></linearGradient>
<linearGradient id="${N}tr" x1="110" y1="0" x2="930" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e6dcbf"/><stop offset=".4" stop-color="#c2c8b8"/><stop offset=".6" stop-color="#e6d0a8"/><stop offset="1" stop-color="#8d9c98"/></linearGradient>
<radialGradient id="${N}glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/><stop offset=".45" stop-color="#f4a05a" stop-opacity=".28"/><stop offset="1" stop-color="#f4a05a" stop-opacity="0"/></radialGradient>
<radialGradient id="${N}bg"><stop offset="0" stop-color="#fff1c9" stop-opacity=".85"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
<linearGradient id="${N}fb" x1="676" y1="380" x2="736" y2="418" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbb7bd"/><stop offset=".5" stop-color="#e2717f"/><stop offset="1" stop-color="#a8507a"/></linearGradient>
<linearGradient id="${N}kz" x1="386" y1="0" x2="416" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a77ab0"/><stop offset=".4" stop-color="#8a5a8f"/><stop offset="1" stop-color="#4c2c39"/></linearGradient>
<linearGradient id="${N}tk" x1="279" y1="0" x2="305" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e0a060"/><stop offset=".5" stop-color="#b98455"/><stop offset="1" stop-color="#794b46"/></linearGradient>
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

// 1. deck slab + aluminium trim, scuffed and sun-glazed
o += F(hull, `url(#${N}tr)`, ` stroke="${OL}" stroke-width="6" stroke-linejoin="round"`) + '\n';
{
  let s = `<g clip-path="url(#${N}trim)" fill="none" stroke-linecap="round">`;
  s += F(strip(outerR, trimR, .45, 1.2, 0, 1) + strip(outerL, trimL, .55, 1.2, 0, 1), '#5d6a76', ' opacity=".55"');
  s += F(strip(outerR, trimR, 0, 1.2, 0, 1), '#6b4a7a', ' opacity=".28"');
  s += S(seg(lq(outerL, trimL, .22), .02, .3) + seg(lq(outerL, trimL, .2), .36, .7) + seg(lq(outerL, trimL, .24), .76, .98), '#fff8e0', 2.6, ' opacity=".9"');
  s += S(seg(lq(outerR, trimR, .22), .05, .28) + seg(lq(outerR, trimR, .2), .52, .74) + seg(lq(outerR, trimR, .24), .8, .98), '#fff1c9', 2.2, ' opacity=".7"');
  s += S(seg(lq(outerL, trimL, .5), 0, .99) + seg(lq(outerR, trimR, .5), 0, .99), OL, 3.6, ' stroke-dasharray=".1 19"');
  s += S(seg(lq(outerL, trimL, .44), 0, .99) + seg(lq(outerR, trimR, .44), 0, .99), '#fff1c9', 1.2, ' stroke-dasharray=".1 19"');
  s += S('M300,392l10,-4M318,386l6,-2M742,394l12,4M860,430l8,3M188,425l9,-3', OL, 1.6, ' opacity=".7"');
  s += F(blob(250, 410, 22, 3, R(31), 8, .2, -.3) + blob(800, 414, 18, 3, R(32), 8, .2, .3), '#f4c98a', ' opacity=".4"');
  o += s + '</g>\n';
}
// 2. astroturf
o += F(turf, `url(#${N}tf)`, ` stroke="${OL}" stroke-width="3" stroke-linejoin="round"`) + '\n';
{
  let s = `<g clip-path="url(#${N}turf)" fill="none" stroke-linecap="round">`;
  // mowing stripes toward the vanishing point
  const xs = [60, 210, 330, 450, 570, 690, 810, 960], top = x => 520 + (x - 520) * .58;
  let st = '';
  for (let i = 0; i < xs.length - 1; i += 2) st += `M${xs[i]},458L${n(top(xs[i]))},345L${n(top(xs[i + 1]))},345L${xs[i + 1]},458Z`;
  s += F(st, '#b7e36a', ' opacity=".14"');
  // painterly masses: torchlight + sun on the left, plum shade under the bow and down the right
  s += F(blob(330, 420, 150, 30, R(4), 10, .22), '#ffd98a', ' opacity=".22"') + F(blob(250, 430, 70, 14, R(41), 8, .2), '#f4a05a', ' opacity=".2"');
  s += F(blob(520, 356, 130, 12, R(3), 9, .18), '#2c3643', ' opacity=".5"');
  s += F(`M928,458L906,450${fwd(trimR)}L516,356Q640,384 760,458Z`, '#6b4a7a', ' opacity=".35"');
  s += F(blob(600, 432, 100, 12, R(5), 10, .22), '#b7e36a', ' opacity=".16"');
  // mottled clumps of lighter/darker plastic grass
  const rm = R(9); let mk = '', ml = '';
  for (let i = 0; i < 18; i++) {
    const y = 360 + rm() * 92, half = (y - 345) / 105 * 380, x = 520 + (rm() - .5) * 2 * half, k = (y - 340) / 110;
    const b = blob(x, y, (10 + rm() * 16) * k + 3, (2 + rm() * 3) * k + 1, rm, 6, .3);
    if (i % 2) mk += b; else ml += b;
  }
  s += F(mk, '#2f5a48', ' opacity=".35"') + F(ml, '#a9d07a', ' opacity=".3"');
  // blades: tufts get bigger toward the viewer
  const r = R(17); let dk = '', lt = '';
  for (let y = 356; y < 456; y += 7 + (y - 345) * .13) {
    const s2 = (y - 335) / 120, half = (y - 345) / 105 * 390 + 4;
    for (let x = 520 - half + r() * 16; x < 520 + half; x += (14 + 46 * s2) * (.6 + r() * .9)) {
      const h = 2.4 + 6 * s2, w = 1.6 + 3 * s2, yy = y + (r() - .5) * 4;
      const d = `M${P(x, yy)}l${n(-w * .6)},${n(-h)}M${P(x + w * .5, yy)}l${n(w * .5)},${n(-h * .8)}`;
      if (r() < .5) dk += d; else lt += d;
    }
  }
  s += S(dk, '#2f5a48', 1.6, ' opacity=".75"') + S(lt, '#d6eaa0', 1.4, ' opacity=".6"');
  s += S(`M${pt(eTL)}L134,450${fwd(trimL)}${rev(trimR)}L${pt(eTR)}`, '#1f3a34', 9, ' opacity=".35"');
  const rb = R(99); let bl = '', bd = '';
  for (let i = 0; i < 40; i++) {
    const y0 = 372 + rb() * 84, half = (y0 - 345) / 105 * 370, x0 = 520 + (rb() - .5) * 2 * half, L = 8 + rb() * 16, dx = (x0 - 520) / (y0 - 335);
    const d = `M${P(x0, y0)}l${n(-dx * L)},${n(-L)}`;
    if (x0 < 520 && rb() < .75) bl += d; else bd += d;
  }
  s += S(bl, '#fff1c9', 2.2, ' opacity=".22"') + S(bd, '#1f3a34', 2.2, ' opacity=".3"');
  // a bald patch worn down to the backing, and a sticky spilled-drink stain
  s += F(blob(474, 436, 30, 7, R(6), 9, .3), '#986951', ` stroke="#4c3a2a" stroke-width="1.6"`) + F(blob(468, 434, 16, 3, R(7), 8, .3), '#c9a070', ' opacity=".7"');
  s += S('M450,433l2,3M462,440l1,3M480,438l2,3M494,434l1,3', '#5f8f5e', 1.6);
  s += F(blob(612, 398, 34, 5, R(8), 9, .25), '#2f4a3e', ' opacity=".55"') + S('M590,396q16,-4 34,-1', '#d6eaa0', 1.2, ' opacity=".5"');
  // confetti
  const rc = R(23), cc = ['#d9737a', '#ffd98a', '#92d0c8', '#f1ead8', '#b7e36a']; let cf = ['', '', '', '', ''];
  for (let i = 0; i < 30; i++) {
    const y = 360 + rc() * 92, half = (y - 345) / 105 * 380, x = 520 + (rc() - .5) * 2 * half, k = .6 + (y - 345) / 110, a = rc() * 6.28;
    cf[i % 5] += `M${P(x, y)}l${n(Math.cos(a) * 4 * k)},${n(Math.sin(a) * 2 * k)}`;
  }
  cf.forEach((d, i) => { s += S(d, cc[i], 2.2, ' opacity=".9"'); });
  o += s + `</g>\n`;
}
// the turf is peeling up at the nose: bare deck, a curl and a staple
o += `<g stroke-linejoin="round" stroke-linecap="round">${F('M520,345L498,350.5Q512,354 524,351.5L536,349Z', '#a9bcb8', ` stroke="${OL}" stroke-width="2.4"`)}
${F('M498,350.5Q512,354 524,351.5Q528,358 518,360Q506,359 498,350.5Z', '#dcbe89', ` stroke="${OL}" stroke-width="2.4"`)}
${S('M506,354.5q8,3 14,1.5', '#bfa878', 1.4)}${S('M526,347.5l5,-1', OL, 2)}</g>
`;
o += S(outline, OL, 5.6, ' stroke-linejoin="round"') + '\n';

// 3. bottle cap and a cig butt somebody flicked into the turf
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(498, 376, 5, 2.6, R(51), 7, .1), '#c8483c', ` stroke="${OL}" stroke-width="1.6"`)}${S('M495,375l4,-.6', '#ffd98a', 1)}
${F('M340,428l14,-4l1.4,3.6l-13.6,4.2Z', '#f1ead8', ` stroke="${OL}" stroke-width="1.8"`)}${F('M350,425l4,-1l1.4,3.6l-4,1.2Z', '#e0934a')}
</g>
`;
// 4. lost flip-flop, sole up
o += `<g stroke-linejoin="round" stroke-linecap="round" transform="translate(138,4) rotate(-8 455 425)">
${F(blob(458, 429, 26, 6, R(61), 9, .1, -.12), '#2f5a48', ' opacity=".55"')}
${F('M431,426C430,420 440,417 452,416.5C466,416 480,418 480,423.5C480,429 468,432.5 454,433C442,433.5 432,431 431,426Z', '#e0934a', ` stroke="${OL}" stroke-width="2.6"`)}
${F('M452,419C466,418 478,419 479,424C478,429 468,432 455,432.6C464,429 468,423 452,419Z', '#c9793a')}
${S('M436,425C437,421.5 444,419.5 452,419', '#ffd98a', 1.8)}
${S('M447,429C452,422 458,419 467,421M467,421C466,425 462,429 458,431.5', OL, 5) + S('M447,429C452,422 458,419 467,421M467,421C466,425 462,429 458,431.5', '#4a8a90', 2.2)}
${S('M442,428l.1,0M470,426l.1,0M458,424l.1,0', '#c9793a', 2)}
</g>
`;
// 5. beer in a purple koozie, with a cocktail umbrella jammed in the can
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(404, 412, 24, 5, R(71), 8, .12), '#2f4a3e', ' opacity=".6"')}
${F('M388,377C396,375 410,375 418,377C419,388 418,400 419,410C410,415 396,415 387,410C388,400 387,388 388,377Z', `url(#${N}kz)`, ` stroke="${OL}" stroke-width="3.2"`)}
${S('M392,382C392,392 393,400 392,407', '#d3a8d8', 2.4, ' opacity=".8"')}
${S('M388,386q4,1 8,0M397,398q4,1 8,0M406,388q4,1 8,0M390,405q4,1 8,0', '#4c2c39', 1.2, ' opacity=".6"')}
${F(blob(403, 393, 6, 5.4, R(72), 8, .1), '#d9737a') + F(blob(403, 393, 2, 1.8, R(73), 6, .1), '#ffd98a')}
${S('M397,390l3,1M409,390l-3,1M403,387l0,2.4M400,398l1.6,-1.6M406,398l-1.6,-1.6', '#f6a3ac', 1.4)}
${F(blob(403, 377, 15.4, 3.6, R(74), 9, .04), '#c3d2ca', ` stroke="${OL}" stroke-width="2.6"`)}
${F(blob(405, 376.6, 6, 1.6, R(75), 7, .1), '#33414f')}${S('M392,375.6q6,-1.4 12,-1.6', '#fff8e0', 1.4)}
${S('M406,377L416,350', OL, 3.6) + S('M406,377L416,350', '#f1ead8', 1.4)}
${F('M402,354C406,342 424,340 432,348C424,346 418,350 416,350C414,350 408,350 402,354Z', '#4a8a90', ` stroke="${OL}" stroke-width="2.2"`)}
${F('M416,350C418,345 424,343 432,348C424,346 418,350 416,350Z', '#92d0c8')}${S('M416,350L412,343M416,350L422,343', '#2c3643', 1)}
</g>
`;

// 6. chrome railings with an open gate at the bow
function ext2(q) { const t = G.tan(q, 0); const k = (q.p0[0] < 520 ? (-20 - q.p0[0]) : (1060 - q.p0[0])) / t[0]; return [q.p0[0] + t[0] * k, q.p0[1] + t[1] * k]; }
function railing(top, mid, edge, left) {
  const tube = `M${pt(ext2(top))}L${pt(top.p0)}${sub(top, 0, TG)}`;
  const tubeM = `M${pt(ext2(mid))}L${pt(mid.p0)}${sub(mid, 0, TG)}`;
  let ps = '', fit = '', base = '';
  for (const t of posts) {
    const a = at(top, t), b = at(edge, t);
    ps += `M${pt(a)}L${P(b[0], b[1] + 1)}`;
    const m = at(mid, t), k = .6 + (b[1] - 330) / 140;
    fit += `M${P(m[0] - 2.6 * k, m[1])}l${n(5.2 * k)},0M${P(a[0] - 2.4 * k, a[1] + 3 * k)}l${n(4.8 * k)},0`;
    base += blob(b[0], b[1] + 1, 7 * k, 2.4 * k, R(Math.round(t * 100) + (left ? 1 : 2)), 7, .1);
  }
  let s = F(base, '#8d9c98', ` stroke="${OL}" stroke-width="2"`);
  s += S(tubeM, OL, 5) + S(tubeM, '#8d9c98', 2.2) + S(tubeM, '#f4c98a', .9, ' transform="translate(0,-.8)" opacity=".8"');
  s += S(ps, OL, 7) + S(ps, '#8d9c98', 3.4) + S(ps, left ? '#fff8e0' : '#e6dcbf', 1.2, ' transform="translate(-.9,0)"') + S(ps, '#5d6a76', 1, ' transform="translate(1.2,0)" opacity=".8"');
  s += S(fit, OL, 4.2) + S(fit, '#dfe6da', 2);
  s += S(tube, OL, 8.4) + S(tube, '#7f979a', 4.6) + S(tube, '#33515a', 1.4, ' opacity=".8"');
  s += S(tube, '#5d6a76', 1.6, ' transform="translate(0,1.6)" opacity=".7"') + S(tube, '#f4a05a', 1.2, ' transform="translate(0,1.4)" opacity=".8"');
  s += S(tube, '#fff8e0', 1.8, ` transform="translate(0,-1.4)" stroke-dasharray="${left ? '60 14 24 30' : '40 30 18 26'}"`);
  return s;
}
o += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${railing(topL, midL, outerL, 1)}${railing(topR, midR, outerR, 0)}</g>\n`;

// 7. string lights sagging between the posts (one bulb dead, one missing)
{
  const cols = ['#ffd98a', '#d9737a', '#b7e36a', '#f4a05a', '#92d0c8'];
  let wire = '', bulbs = '', glows = '', ci = 0, bi = 0;
  for (const top of [topL, topR]) {
    for (let i = 0; i < posts.length - 1; i++) {
      const a = at(top, posts[i]), b = at(top, posts[i + 1]);
      const sag = 7 + (a[1] - 300) * .09, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2];
      wire += `M${pt(a)}Q${pt(c)} ${pt(b)}`;
      const nb = i === 0 ? 3 : 2;
      for (let j = 1; j <= nb; j++) {
        const t = j / (nb + 1), x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1];
        const k = .75 + (y - 330) / 110, col = cols[ci++ % cols.length], id = bi++;
        bulbs += `<path d="M${P(x - 1.8 * k, y - 1)}l${n(3.6 * k)},0l${n(.2 * k)},${n(3.4 * k)}l${n(-4 * k)},0z" fill="#33414f" stroke="${OL}" stroke-width="${n(1 + .4 * k)}" stroke-linejoin="round"/>`;
        if (id === 6) continue;                // this one fell off; just the socket
        const dead = id === 11;
        if (!dead) glows += `<circle cx="${n(x)}" cy="${n(y + 6 * k)}" r="${n(13 * k)}" fill="url(#${N}bg)"/>`;
        bulbs += `<path d="M${P(x - 1.6 * k, y + 2.4 * k)}c${n(-3.6 * k)},${n(2 * k)} ${n(-3 * k)},${n(8 * k)} ${n(1.6 * k)},${n(8 * k)}c${n(4.6 * k)},0 ${n(5.2 * k)},${n(-6 * k)} ${n(1.6 * k)},${n(-8 * k)}z" fill="${dead ? '#6f7f84' : col}" stroke="${OL}" stroke-width="${n(1.3 + .5 * k)}" stroke-linejoin="round"/>`;
        bulbs += `<path d="M${P(x - 1.6 * k, y + 6.4 * k)}q${n(.2 * k)},${n(-1.8 * k)} ${n(1.6 * k)},${n(-2.4 * k)}" fill="none" stroke="#fff" stroke-width="${n(.9 + .3 * k)}" stroke-linecap="round" opacity="${dead ? .5 : .9}"/>`;
      }
    }
  }
  o += `${S(wire, OL, 1.8, ' stroke-linecap="round"')}\n${glows}\n${bulbs}\n`;
}

// 8. tiki torch lashed to the left rail (the one thing allowed above y=325); the tiki is not amused
{
  const b = at(outerL, .5);  // foot on the deck edge by a post
  const pole = `M${n(b[0] + 3)},${n(b[1])}L292,298`;
  o += `<g stroke-linejoin="round" stroke-linecap="round">
<circle cx="292" cy="268" r="46" fill="url(#${N}glow)"/>
${S(pole, OL, 9.6) + S(pole, '#c9963f', 5.4) + S(`M${n(b[0] + 1.4)},${n(b[1] - 4)}L290.6,300`, '#f4dba0', 1.6)}
${S('M300,362l7,1M297.5,338l7,1M295,316l7,1', OL, 2.4) + S('M300.4,360.6l6,.8M297.9,336.6l6,.8M295.4,314.6l6,.8', '#f4dba0', 1)}
${S('M302,371l9,3M302,375l9,-1M299,352l8,3M299,356l8,-1', '#c8483c', 2.6) + S('M302,371l9,3M299,352l8,3', '#f1ead8', 1)}
<g transform="translate(2,8)">
${F('M277,272C275,284 281,296 291,297C301,297 307,285 306,273C298,276 285,275.5 277,272Z', `url(#${N}tk)`, ` stroke="${OL}" stroke-width="3.2"`)}
${S('M281,279.5l7,-2.6l3,3l4,-3l5,2.6l3.4,-1.6', OL, 2.4)}
${F('M283,283.5a2.6,2.2 0 1 0 5,0ZM294,283.5a2.6,2.2 0 1 0 5,0Z', '#ffd98a', ` stroke="${OL}" stroke-width="1.4"`)}${S('M285.6,284.4l.1,0M296.6,284.4l.1,0', OL, 2)}
${F('M284,289.6C288,288 295,288 299,289.6C298,293 286,293.4 284,289.6Z', '#4c2c39', ` stroke="${OL}" stroke-width="1.4"`)}${F('M287,289l1.6,2.4l1.6,-2.4ZM293,289l1.6,2.4l1.6,-2.4Z', '#f1ead8')}
${S('M280,276C281,284 284,292 290,296', '#f4dba0', 1.4, ' opacity=".7"')}
${F(blob(291.5, 272.5, 15, 4, R(76), 10, .05), '#dcbe89', ` stroke="${OL}" stroke-width="3"`)}
${F('M282,271.5C278,263 284,258 285,250C289,253 290,257 290,260C293,254 292,247 289,242C298,248 304,256 302,265C301,270 298,272.5 292,273.5C288,273.8 284,273 282,271.5Z', '#e0634c', ` stroke="#8a2f3a" stroke-width="2.4"`)}
${F('M285,271C283,265 286,261 288,257C290.5,261 291.5,263.5 291.5,266C294,262.5 294.6,259 294,255.6C298.4,260.4 299,266 296.4,269.4C294,272.4 288,272.6 285,271Z', '#f4a05a')}
${F('M288.6,271.2C287.8,267.6 289.8,265.4 291,263.6C293,266 293.6,268.6 292.6,271.2C291.4,272 289.6,272 288.6,271.2Z', '#ffd98a')}
${F('M290,271.4C289.8,269.6 290.6,268.4 291.2,267.6C292,268.8 292.2,270.2 291.8,271.4Z', '#fff8e0')}
${S('M303,248l.1,0M279,254l.1,0M298,238l.1,0', '#ffd98a', 2.6)}
${S('M292,240q-6,-8 0,-14q5,-6 -1,-12', '#f1ead8', 1.8, ' opacity=".35"')}
</g>
</g>
`;
}

// 9. plastic flamingo on wire legs, right side: sun-faded, cracked, and fed up
o += `<g stroke-linejoin="round" stroke-linecap="round">
${F(blob(708, 441, 30, 5, R(81), 9, .12), '#2f4a3e', ' opacity=".6"')}
${S('M698,412L695,426L692,440M712,412L718,426L715,440', OL, 4.6) + S('M698,412L695,426L692,440M712,412L718,426L715,440', '#93a9a8', 1.8)}
${S('M688,441l8,0M711,441l8,0', OL, 3)}
${S('M682,392C672,385 668,372 674,362C679,354 690,352 695,358', OL, 13)}
${F('M676,400C680,388 694,381 710,382C726,383 738,390 744,400C737,402 733,407 729,412C718,418 696,418 686,412C680,409 676,405 676,400Z', `url(#${N}fb)`, ` stroke="${OL}" stroke-width="3.6"`)}
${F('M700,415C716,416 726,412 730,404C734,406 734,410 729,412C718,418 704,418 700,415Z', '#8a5a8f', ' opacity=".55"')}
${F(blob(692, 394, 9, 4, R(83), 8, .2, -.4), '#f6d0cc', ' opacity=".75"')}
${S('M682,392C672,385 668,372 674,362C679,354 690,352 695,358', '#ec8794', 7.4)}
${S('M678,388C671,381 670,372 674,365', '#fbc0c4', 2.2)}${S('M684,394C680,390 678,386 677,380', '#a8507a', 1.8, ' opacity=".6"')}
${S('M686,396C694,388 708,386 720,389', '#fbc0c4', 2.6)}
${F('M700,400C710,396 724,398 734,404C728,410 716,412 706,409Z', '#c9596f', ` stroke="${OL}" stroke-width="2.2"`)}
${S('M708,403.5C714,402 720,402.5 726,405M712,407.5q6,-1 12,0', '#a8507a', 1.6)}
${S('M716,392l-6,7l6,4', OL, 1.4)}${F('M712,394l6,-4l2,4l-6,4Z', '#dcbe89', ` stroke="${OL}" stroke-width="1.2"`)}
${F('M686,354C690,348 700,348 703,354C705,359 701,364 695,364C690,364 685,360 686,354Z', '#ec8794', ` stroke="${OL}" stroke-width="3.2"`)}
${S('M689,353q3,-3 7,-3', '#fbc0c4', 1.6)}
${F('M701,353C708,353 713,357 713,364C713,368 711,370 709,371C709,366 706,362 700,361Z', '#fff1c9', ` stroke="${OL}" stroke-width="2.6"`)}
${F('M710,362C712,364 713,367 709,371C709,368 708,365 706,363Z', OL)}
${F(blob(694.4, 355, 3.4, 3, R(82), 7, .1), '#fff1c9', ` stroke="${OL}" stroke-width="1.6"`)}
${F('M691,353.6C693,352.4 697,352.4 698,354L698,355C696,354.4 693,354.6 691,355Z', '#c9596f')}
${S('M695,355.8l.1,0', OL, 2.2)}
${S('M689,351l9,-.6', OL, 2.4)}
</g>
`;
o = relAll(o);
save('boat-3', o);
