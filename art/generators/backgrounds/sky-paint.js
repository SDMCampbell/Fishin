// painterly sky helpers shared by sky-gold.js and sky-night.js (scratch, not shipped)
const { R, n, P, sm, blob } = require('./lib.js');

// radial gradient for one cloud lump, lit from the side `lx,ly` (bbox units, -1..1)
function lumpGrad(id, lx, ly, stops) {
  const cx = .5 + lx * .16, cy = .5 + ly * .2, fx = .5 + lx * .3, fy = .5 + ly * .34;
  return `<radialGradient id="${id}" cx="${n(cx * 100) / 100}" cy="${n(cy * 100) / 100}" fx="${n(fx * 100) / 100}" fy="${n(fy * 100) / 100}" r=".72">` +
    stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('') + `</radialGradient>\n`;
}
// vertical fade used for the flat shaded cloud bottoms (transparent top -> colour)
function vFade(id, c, a0 = 0, mid = .45, a1 = 1) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${a0}"/><stop offset="${mid}" stop-color="${c}" stop-opacity="${n(a1 * .75 * 100) / 100}"/><stop offset="1" stop-color="${c}" stop-opacity="${a1}"/></linearGradient>\n`;
}

// shade wash over a cloud's bbox: from the light side (clear) to the far/bottom side (shade colour)
function wash(id, c, lx, op = .7) {
  const x1 = lx > 0 ? 1 : 0, x2 = 1 - x1;
  return `<linearGradient id="${id}" x1="${x1}" y1=".1" x2="${n(x2 * .7 + x1 * .3)}" y2="1"><stop offset=".42" stop-color="${c}" stop-opacity="0"/><stop offset=".8" stop-color="${c}" stop-opacity="${n(op * .6 * 100) / 100}"/><stop offset="1" stop-color="${c}" stop-opacity="${op}"/></linearGradient>\n`;
}
// crescent rim-light on the lit side of a lump: angle th (radians, toward light), half-span ph
function rim(cx, cy, r, th, ph, k = 1.3) {
  const a1 = th - ph, a2 = th + ph;
  const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)], p2 = [cx + r * Math.cos(a2), cy + r * Math.sin(a2)];
  const R2 = r * k;
  return `M${P(...p1)}A${n(r)} ${n(r)} 0 0 1 ${P(...p2)}A${n(R2)} ${n(R2)} 0 0 0 ${P(...p1)}Z`;
}

// build the lump list of a cumulus mass: x = left, y = flat base line, w, h = height of tallest tower
function lumps(x, y, w, h, rand, nl = 9, opt = {}) {
  const L = [];
  const peak = opt.peak ?? (.35 + rand() * .3); // where the tallest tower sits (0..1)
  for (let i = 0; i < nl; i++) {
    const t = (i + .5) / nl + (rand() - .5) * .6 / nl;
    const d = Math.abs(t - peak) / Math.max(peak, 1 - peak);
    const prof = Math.max(.14, 1 - Math.pow(d, 1.4)); // 1 at the peak, low at the ends
    const r = h * (.16 + .3 * prof) * (.75 + rand() * .5);
    const top = y - h * prof * (.8 + rand() * .22);
    L.push([x + w * t, Math.min(top + r, y - r * .25), r]);
  }
  // cauliflower towers on the tall middle lumps
  const tw = opt.towers ?? 3;
  for (let i = 0; i < tw; i++) {
    const b = L[Math.max(0, Math.min(nl - 1, Math.round((nl - 1) * (peak + (rand() - .5) * .5))))];
    const r = b[2] * (.42 + rand() * .25);
    L.push([b[0] + (rand() - .5) * b[2] * 1.2, b[1] - b[2] * (.5 + rand() * .3), r]);
  }
  // little knobs on the upper edges so the outline is lumpy, not a row of bubbles
  const kn = opt.knobs ?? Math.round(nl * .3), m = L.length;
  for (let i = 0; i < kn; i++) {
    const b = L[Math.floor(rand() * m)], a = -Math.PI / 2 + (rand() - .5) * 2.4;
    const r = b[2] * (.22 + rand() * .2);
    L.push([b[0] + Math.cos(a) * b[2] * .86, b[1] + Math.sin(a) * b[2] * .86, r]);
  }
  return L;
}

/*
 cumulus cloud.
 c = { x, y (flat base), w, h, seed, nl, towers, knobs, peak, op }
 s = { th: light angle, halo, haloOp, haloW, sh: [top, bottom] shade colours, mid, midOp, hi, hiOp, dab, under, underOp }
 Layers are unions of the same lumps, each shifted toward the light and shrunk, so the tones merge into
 big painted masses with shade pockets in the folds. A clip gives the flat cumulus bottom.
*/
let cn = 0;
const i0 = v => String(Math.round(v));
function cumulus(N, c, s) {
  const rand = R(c.seed), id = N + 'k' + (++cn);
  const L = lumps(c.x, c.y, c.w, c.h, rand, c.nl ?? 9, c);
  const ux = Math.cos(s.th), uy = Math.sin(s.th);
  const ci = (x, y, r) => `<circle cx="${i0(x)}" cy="${i0(y)}" r="${i0(Math.max(1, r))}"/>`;
  // one layer = the lumps shifted toward the light by d (units) and scaled by a jittered factor
  const lay = (A, d, sc = 1, jit = 0, add = 0, rel = 0) => A.map(l => ci(l[0] + ux * (d + l[2] * rel), l[1] + uy * (d + l[2] * rel), l[2] * (sc + (rand() - .5) * jit) + add)).join('');
  const top = Math.min(...L.map(l => l[1] - l[2])), y0 = c.y, H = y0 - top;
  const bot = [];
  for (let i = 0; i <= 4; i++) bot.push([c.x - 30 + (c.w + 60) * (1 - i / 4), y0 + (rand() - .5) * c.h * .08]);
  const bx = i0(c.x - 30), byy = i0(top - 6), bw = i0(c.w + 60), bh = i0(H + 12);
  let o = `<defs><clipPath id="${id}b"><path d="M${bx},${byy}h${bw}` + bot.map(p => 'L' + i0(p[0]) + ',' + i0(p[1])).join('') + `Z"/></clipPath>` +
    `<clipPath id="${id}s" clip-path="url(#${id}b)">${lay(L, 0)}</clipPath>` +
    `<linearGradient id="${id}g" x1="0" y1="${i0(top)}" x2="0" y2="${i0(y0)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${s.sh[0]}"/><stop offset="1" stop-color="${s.sh[1]}"/></linearGradient></defs>`;
  o += `<g${c.op && c.op < 1 ? ` opacity="${c.op}"` : ''}>`;
  if (s.glow && !c.noHalo) o += `<g fill="${s.glow}" opacity="${s.glowOp ?? .12}" clip-path="url(#${id}b)">${lay(L.filter(l => l[2] > H * .2), H * .08, 1, 0, s.glowW ?? 7)}</g>`;
  if (s.halo && !c.noHalo) o += `<g fill="${s.halo}" opacity="${s.haloOp ?? .3}" clip-path="url(#${id}b)">${lay(L, H * (s.haloK ?? .05), 1, 0, s.haloW ?? 3)}</g>`;
  o += `<g clip-path="url(#${id}s)"><rect x="${bx}" y="${byy}" width="${bw}" height="${bh}" fill="url(#${id}g)"/>`;
  // two depth passes: every bulge gets a fold-shade crescent on its far side and a lit face toward the light,
  // so the front bulges stand out against the shaded bottoms of the ones behind
  const S = [...L].sort((p, q) => (p[1] + p[2] * .5) - (q[1] + q[2] * .5)), h2 = Math.ceil(S.length * .5);
  const lit = s.litK ?? .16;
  for (const A of [S.slice(0, h2), S.slice(h2)])
    o += `<g fill="${s.fold}">${lay(A, 0)}</g><g fill="${s.mid}">${lay(A, 0, .91, .05, 0, lit)}</g>`;
  // broad light toward the source, a few bright dabs, then a shade wash over the far/bottom side
  o += `<g fill="${s.hi}"${s.hiOp ? ` opacity="${s.hiOp}"` : ''}>${lay(L, H * (s.hiK ?? .4), .9, .2)}</g>`;
  // crisp painted rim on the few top bulges facing the light
  if (s.dab) {
    const edge = l => { const px = l[0] + ux * l[2] * .97, py = l[1] + uy * l[2] * .97; return L.every(m => m === l || Math.hypot(px - m[0], py - m[1]) > m[2]); };
    const T = [...L].filter(l => l[2] > H * .16 && edge(l)).sort((p, q) => (p[1] - p[2]) - (q[1] - q[2])).slice(0, c.rims ?? 3);
    o += `<path fill="${s.dab}" opacity="${s.dabOp ?? .85}" d="${T.map(l => rim(l[0], l[1], l[2], s.th + (rand() - .5) * .5, .75 + rand() * .3, 1.15 + rand() * .1)).join('')}"/>`;
  }
  o += `<rect x="${bx}" y="${byy}" width="${bw}" height="${bh}" fill="url(#${N}${s.wash})"/></g>`;
  if (s.under) o += `<path d="${streakD(c.x + c.w * .06, y0 - 2, c.w * .88, Math.max(2.4, c.h * .07))}" fill="${s.under}" opacity="${s.underOp ?? .85}"/>`;
  return o + `</g>\n`;
}

// tapered horizontal streak (lens shape) path data
function streakD(x, y, w, h) {
  return `M${P(x, y)}C${P(x + w * .25, y - h)} ${P(x + w * .7, y - h * 1.2)} ${P(x + w, y - h * .2)}C${P(x + w * .7, y + h * .7)} ${P(x + w * .3, y + h)} ${P(x, y)}Z`;
}
// wavy tapered wisp through a few points
function wisp(x, y, w, h, rand, sag = 0) {
  const k = 6, top = [], bot = [];
  for (let i = 0; i <= k; i++) {
    const t = i / k, th = Math.sin(Math.PI * t) ** .8 * h * (.7 + rand() * .6);
    const yy = y + Math.sin(t * Math.PI * 1.3 + rand()) * sag;
    top.push([x + w * t, yy - th * .5]); bot.unshift([x + w * t, yy + th * .5]);
  }
  return sm(top.concat(bot.slice(1, -1)), true);
}
// painterly sky bands
const band = (cx, cy, rx, ry, fill, op, seed, j = .2) => `<path d="${blob(cx, cy, rx, ry, R(seed), 8, j)}" fill="${fill}" opacity="${op}"/>\n`;

function stars(seed, count, ymax, cols, big, avoid) {
  const r = R(seed); const g = cols.map(() => '');
  for (let i = 0; i < count; i++) {
    const x = r() * 1040, y = 4 + Math.pow(r(), 1.4) * ymax, rad = 0.7 + r() * r() * 1.4;
    if (avoid && avoid(x, y)) continue;
    const op = (0.45 + r() * 0.55) * (1 - y / (ymax * 1.3));
    g[i % cols.length] += `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${n(rad)}" opacity="${n(op)}"/>`;
  }
  let s = cols.map((c, i) => `<g fill="${c}">${g[i]}</g>`).join('\n') + `\n<g fill="${cols[0]}">`;
  for (const [x, y, k] of big) s += `<path d="M${P(x, y - 7 * k)}Q${P(x + .9 * k, y - .9 * k)} ${P(x + 5 * k, y)}Q${P(x + .9 * k, y + .9 * k)} ${P(x, y + 7 * k)}Q${P(x - .9 * k, y + .9 * k)} ${P(x - 5 * k, y)}Q${P(x - .9 * k, y - .9 * k)} ${P(x, y - 7 * k)}Z"/>`;
  return s + '</g>\n';
}

// write the svg; long path data (big soft shapes) is rounded to whole units to stay small
function saveSky(name, body) {
  body = body.replace(/ d="([^"]{150,})"/g, (m, d) => ' d="' + d.replace(/-?\d*\.\d+/g, v => String(Math.round(+v))) + '"');
  require('./lib.js').save(name, body);
}
module.exports = { saveSky, wash, lumpGrad, vFade, rim, lumps, cumulus, streakD, wisp, band, stars };
