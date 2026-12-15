// Shared helpers + the forearm/sleeve that every arm file reuses verbatim.
const r = n => { const v = Math.round(n * 10) / 10; return Object.is(v, -0) ? 0 : v; };
const r0 = n => { const v = Math.round(n); return Object.is(v, -0) ? 0 : v; };
const pt = (p, hi = true) => hi ? r(p[0]) + ' ' + r(p[1]) : r0(p[0]) + ' ' + r0(p[1]);
// crisp (1 decimal) for outlined shapes, whole units for soft shading / thin detail lines
const crisp = attrs => /stroke=/.test(attrs) && !/^fill="none"/.test(attrs) || /data-hi/.test(attrs) || /stroke-width="(5|4|3\.[2-9])/.test(attrs);

// Catmull-Rom spline through points -> cubic bezier path. A point [x,y,'c'] is a hard corner.
function sm(pts, closed = true, k = 1, hi = true) {
  const n = pts.length;
  const ptx = p => pt(p, hi);
  if (!closed && n === 2) return 'M' + ptx(pts[0]) + 'L' + ptx(pts[1]);
  const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = 'M' + ptx(pts[0]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = p1[2] === 'c' ? p1 : [p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k];
    const c2 = p2[2] === 'c' ? p2 : [p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k];
    // smooth joins can use the short S form (first control point is the mirror of the previous one)
    d += (i > 0 && p1[2] !== 'c') ? 'S' + ptx(c2) + ' ' + ptx(p2) : 'C' + ptx(c1) + ' ' + ptx(c2) + ' ' + ptx(p2);
  }
  return d + (closed ? 'Z' : '');
}

// transform factory: rotate (deg, clockwise on screen) then translate; optional scale
function mk(rot, at, s = 1) {
  const a = rot * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
  const M = p => { const q = [at[0] + s * (p[0] * c - p[1] * sn), at[1] + s * (p[0] * sn + p[1] * c)]; if (p[2]) q[2] = p[2]; return q; };
  M.inv = p => { const x = (p[0] - at[0]) / s, y = (p[1] - at[1]) / s; return [x * c + y * sn, -x * sn + y * c]; };
  M.rot = rot; M.at = at; M.s = s;
  // compose: local frame inside this frame
  M.sub = (rot2, at2, s2 = 1) => { const o = M(at2); const N = mk(rot + rot2, o, s * s2); return N; };
  return M;
}
const ID = mk(0, [0, 0]);

const O = '#2c222b';
const st = (fill, sw = 5.5, stroke = O) => `fill="${fill}" stroke="${stroke}" stroke-width="${sw}"`;
const fl = (fill, op) => `fill="${fill}"` + (op ? ` opacity="${op}"` : '');
const ln = (stroke, sw, op) => `fill="none" stroke="${stroke}" stroke-width="${sw}"` + (op ? ` opacity="${op}"` : '');
const cl = a => a.replace(' data-hi="1"', '');
const blob = (M, pts, attrs, k) => `<path d="${sm(pts.map(M), true, k, crisp(attrs))}" ${cl(attrs)}/>`;
const line = (M, pts, attrs, k) => `<path d="${sm(pts.map(M), false, k, crisp(attrs))}" ${cl(attrs)}/>`;
const poly = (M, pts, attrs, close = true) => `<path d="M${pts.map(M).map(p => pt(p, crisp(attrs))).join('L')}${close ? 'Z' : ''}" ${cl(attrs)}/>`;
// several open smooth lines merged in one path element
const lines = (M, arr, attrs, k) => `<path d="${arr.map(a => sm(a.map(M), false, k, crisp(attrs))).join('')}" ${cl(attrs)}/>`;
const blobs = (M, arr, attrs, k) => `<path d="${arr.map(a => sm(a.map(M), true, k, crisp(attrs))).join('')}" ${cl(attrs)}/>`;
const circ = (M, c, rad, attrs) => { const q = M(c); return `<circle cx="${r(q[0])}" cy="${r(q[1])}" r="${r(rad * (M.s || 1))}" ${attrs}/>`; };
const dots = (M, arr, attrs) => arr.map(a => circ(M, a, a[2], attrs)).join('');
const ell = (M, c, rx, ry, rot, attrs) => { const q = M(c); const s = M.s || 1; return `<ellipse cx="${r(q[0])}" cy="${r(q[1])}" rx="${r(rx * s)}" ry="${r(ry * s)}" transform="rotate(${r((M.rot || 0) + rot)} ${r(q[0])} ${r(q[1])})" ${attrs}/>`; };

// palette
const C = {
  O, sk: '#df8f4b', sh: '#c2703c', sh2: '#8a4f4a', hl: '#f4c98a', hl2: '#ffe2ae', red: '#c8483c', pink: '#d9737a',
  nail: '#f1d3a6', bone: '#f1ead8', bone2: '#dcbe89', bone3: '#bfa878', mar: '#4c2c39', pur: '#6b4a7a', hair: '#3d2530',
  teal: '#3f6d75'
};

// ---------- forearm frame ----------
const W = [186, 285];                 // wrist centre
const ux = 0.2857, uy = 0.9583;       // unit vector DOWN the arm (towards elbow)
const P = (d, w, c) => { const q = [W[0] + ux * d + uy * w, W[1] + uy * d - ux * w]; if (c) q.push(c); return q; };
const ARMROT = -16.6;                 // hand-frame rotation that lines up with the forearm
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const FOREARM_PTS = [
  P(300, -66, 'c'), P(240, -62), P(180, -59), P(130, -55), P(92, -52), P(58, -46), P(30, -43), P(10, -44),
  P(-8, -40), P(-20, -24), P(-24, 0), P(-20, 24), P(-8, 41), P(8, 49), P(24, 47), P(46, 50), P(76, 59), P(106, 66),
  P(140, 68), P(185, 68), P(240, 70), P(300, 72, 'c')];
const arc = (d0, w, bow = 28) => d0 + bow * (w / 76) * (w / 76);
const arcPts = (d0, w0, w1, n, bow) => { const a = []; for (let i = 0; i <= n; i++) { const w = w0 + (w1 - w0) * i / n; a.push(P(arc(d0, w, bow), w)); } return a; };
const ROLL_PTS = [...arcPts(150, -73, 77, 6), P(arc(150, 80) + 8, 86), P(arc(150, 80) + 24, 88), P(arc(150, 80) + 38, 83),
  ...arcPts(193, 76, -72, 6), P(arc(193, -76) - 12, -82), P(arc(193, -76) - 28, -83), P(arc(193, -76) - 39, -79)];
const SLEEVE_PTS = [P(204, -68), P(250, -71), P(310, -75, 'c'), P(310, 84, 'c'), P(250, 80), P(206, 77), P(188, 40), P(182, 0), P(188, -36)];

function forearmDefs(n) {
  return `<clipPath id="${n}-arm"><path d="${sm(FOREARM_PTS)}"/></clipPath>` +
    `<clipPath id="${n}-roll"><path d="${sm(ROLL_PTS)}"/></clipPath>` +
    `<clipPath id="${n}-slv"><path d="${sm(SLEEVE_PTS)}"/></clipPath>`;
}

function hairPath() {
  const R = rng(7741); let d = '';
  let count = 0, guard = 0;
  while (count < 58 && guard++ < 900) {
    const dd = 16 + R() * 128, w = -40 + R() * 96;
    const lim = 40 + dd * 0.12;
    if (w < -lim + 6 || w > lim + 8) continue;
    // keep the tattoo readable: thin the hair there
    if (Math.abs(dd - 92) < 26 && Math.abs(w - 2) < 20 && R() < 0.75) continue;
    const len = 7 + R() * 6, drift = (w / 60) * 0.9 + (R() - 0.5) * 0.7 + 0.25;
    const a = P(dd, w), b = P(dd + len * 0.55, w + len * drift * 0.35 + 1.5), c = P(dd + len, w + len * drift);
    d += `M${pt(a, false)}Q${pt(b, false)} ${pt(c, false)}`;
    count++;
  }
  return d;
}
const HAIR = hairPath();

// the faded anchor tattoo, in a little local frame on the forearm
function tattoo() {
  const T = mk(ARMROT + 9, P(93, 3), 1);
  const a = ln(C.teal, 3.6, 0.5);
  let s = '';
  s += `<path d="${sm([[0, -26], [5, -21], [0, -16], [-5, -21]].map(T))}" ${a}/>`;
  s += lines(T, [[[0, -16], [0.6, 2], [0, 20]], [[-11, -8], [0, -9], [11, -7.5]],
    [[-18, 4], [-14, 15], [0, 21], [14, 15], [18, 4]], [[-23, 9], [-18, 3], [-13, 8]], [[13, 8], [18, 3], [23, 9]]], a);
  // a wobbly rope round the shank, mostly worn away
  s += line(T, [[5, -13], [-5, -8], [5, -2], [-4, 5]], ln(C.teal, 1.8, 0.38));
  return s;
}

function forearm(n) {
  let s = '';
  s += `<path d="${sm(FOREARM_PTS)}" ${st(C.sk)}/>`;
  s += `<g clip-path="url(#${n}-arm)">`;
  // sunburn on the outer side
  s += blob(ID, [P(14, 0), P(40, 30), P(90, 44), P(150, 40), P(150, -10), P(90, -22), P(40, -20)], fl(C.red, 0.13));
  // shade hugging the right / under side
  s += blob(ID, [P(4, 38), P(40, 36), P(90, 44), P(150, 46), P(200, 44), P(200, 90), P(100, 90), P(40, 70), P(0, 62)], fl(C.sh, 0.85));
  s += blob(ID, [P(10, 47), P(50, 46), P(100, 56), P(150, 58), P(200, 58), P(200, 90), P(100, 90), P(40, 70), P(6, 60)], fl(C.sh2, 0.4));
  // cool bounce light on the very edge
  s += line(ID, [P(40, 47.5), P(76, 56), P(106, 62.5), P(140, 64.5)], ln('#8a5a8f', 3, 0.35));
  // warm highlight down the left
  s += blob(ID, [P(16, -36), P(56, -40), P(104, -46), P(146, -50), P(146, -40), P(100, -31), P(52, -26), P(18, -26)], fl(C.hl, 0.5));
  s += blob(ID, [P(30, -36), P(70, -41), P(100, -44), P(100, -39), P(66, -35), P(32, -32)], fl(C.hl2, 0.5));
  // wristwatch tan line (the watch is long gone)
  s += `<path d="${sm([...arcPts(33, -52, 56, 4, 7), ...arcPts(50, 56, -52, 4, 7)], true, 1, false)}" ${fl(C.hl, 0.4)}/>`;
  s += blob(ID, [P(24, 5), P(29, 20), P(43, 24), P(56, 17), P(59, 3), P(52, -9), P(38, -12), P(27, -6)], fl(C.hl, 0.4));
  // shadow where the arm dives into the cuff
  s += `<path d="${sm([...arcPts(128, -70, 80, 5), ...arcPts(170, 80, -70, 5)], true, 1, false)}" ${fl(C.sh2, 0.32)}/>`;
  // freckles + a mosquito bite
  s += dots(ID, [P(52, -30, 0), P(64, 24, 0), P(120, -34, 0), P(128, 30, 0), P(74, -8, 0)].map((p, i) => [p[0], p[1], [1.8, 2.2, 1.6, 2, 1.5][i]]), fl(C.sh2, 0.55));
  s += circ(ID, P(124, -22), 4.2, fl(C.pink, 0.8)) + circ(ID, P(123.4, -22.6), 1.5, fl(C.red, 0.9));
  s += tattoo();
  // old scar with stitch marks
  s += lines(ID, [[P(56, 30), P(64, 36), P(74, 39)], [P(57, 35), P(61, 30)], [P(63, 39), P(67, 33.5)], [P(70, 41.5), P(73, 36)]], ln('#a8607a', 2, 0.75));
  s += `<path d="${HAIR}" ${ln(C.hair, 1.9, 0.78)}/>`;
  s += '</g>';
  return s;
}

function sleeve(n) {
  let s = '';
  const dark = '#6e2530';
  // sleeve body
  s += `<path d="${sm(SLEEVE_PTS)}" ${st('#b03d38')}/>`;
  s += `<g clip-path="url(#${n}-slv)">`;
  s += lines(ID, [arcPts(214, -80, 90, 5), arcPts(246, -80, 90, 5), arcPts(278, -80, 90, 5)], ln(dark, 9, 0.55));
  s += lines(ID, [-58, -24, 10, 44, 78].map(w => [P(180, w * 0.97), P(320, w * 1.05)]), ln(dark, 9, 0.55));
  s += lines(ID, [arcPts(230, -80, 90, 5), arcPts(262, -80, 90, 5)], ln(C.hl, 1.5, 0.4));
  s += blob(ID, [P(190, 40), P(250, 46), P(320, 50), P(320, 100), P(190, 100)], fl(C.mar, 0.4));
  s += '</g>';
  // rolled cuff
  s += `<path d="${sm(ROLL_PTS)}" ${st(C.red)}/>`;
  s += `<g clip-path="url(#${n}-roll)">`;
  s += lines(ID, [arcPts(163, -90, 95, 6), arcPts(181, -90, 95, 6)], ln(dark, 7.5, 0.5));
  s += lines(ID, [-66, -38, -10, 18, 46, 74].map(w => [P(arc(150, w) - 6, w * 0.98), P(arc(193, w) + 6, w * 1.02)]), ln(dark, 7.5, 0.5));
  s += lines(ID, [arcPts(172, -90, 95, 6)], ln(C.hl, 1.6, 0.5));
  s += lines(ID, [-52, -24, 4, 32, 60].map(w => [P(arc(150, w) - 6, w * 0.98), P(arc(193, w) + 6, w * 1.02)]), ln(C.hl, 1.4, 0.35));
  // shade right + bottom, highlight top-left
  s += blob(ID, [P(150, 44), P(170, 52), P(200, 50), P(230, 60), P(230, 100), P(150, 100)], fl(C.mar, 0.36));
  s += `<path d="${sm([...arcPts(186, -90, 95, 5), ...arcPts(206, 95, -90, 5)], true, 1, false)}" ${fl(C.mar, 0.26)}/>`;
  s += `<path d="${sm([...arcPts(151, -66, 10, 4), ...arcPts(159, 10, -66, 4)], true, 1, false)}" ${fl(C.hl, 0.34)}/>`;
  s += '</g>';
  // stitching along the top edge, and a couple of fabric creases
  s += `<path d="${sm(arcPts(156.5, -66, 72, 6), false, 1, false)}" ${ln(C.bone2, 1.6, 0.75)} stroke-dasharray="5 4.5"/>`;
  s += lines(ID, [[P(176, -66), P(186, -60), P(200, -62)], [P(166, 22), P(178, 26), P(188, 22)]], ln(O, 2.6, 0.7));
  // a button hanging on by one thread
  const b = P(183, 52);
  s += line(ID, [P(176, 44), P(181, 46), b], ln(C.bone, 1.4, 0.9));
  s += circ(ID, b, 7, st(C.bone, 2.6)) + circ(ID, [b[0] - 2, b[1] - 1], 1.2, fl(O)) + circ(ID, [b[0] + 2, b[1] + 1.4], 1.2, fl(O));
  s += circ(ID, [b[0] + 1.5, b[1] + 2], 4.6, ln(C.bone3, 1.6, 0.7).replace('fill="none"', 'fill="none" stroke-dasharray="6 30"'));
  return s;
}

function svg(n, defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 520" stroke-linejoin="round" stroke-linecap="round">\n<defs>${forearmDefs(n)}${defs || ''}</defs>\n${body}\n</svg>\n`;
}

module.exports = { r, r0, crisp, pt, sm, mk, ID, O, st, fl, ln, blob, line, poly, lines, blobs, circ, dots, ell, C, W, P, ARMROT, rng, forearm, sleeve, svg, arcPts, arc };
