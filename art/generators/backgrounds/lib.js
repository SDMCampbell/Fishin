// scratch helpers for building the bg SVGs (not shipped)
const fs = require('fs');
const OUT = '/home/user/Fishin/src/art/bg/';
const R = seed => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
const n = v => String(Math.round(v * 10) / 10);
const P = (x, y) => n(x) + ',' + n(y);
// smooth path through points (Catmull-Rom -> cubic bezier)
function sm(pts, closed = true, k = 6) {
  const L = pts.length, g = i => closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))];
  let d = 'M' + P(pts[0][0], pts[0][1]);
  const segs = closed ? L : L - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += 'C' + P(p1[0] + (p2[0] - p0[0]) / k, p1[1] + (p2[1] - p0[1]) / k) + ' ' +
      P(p2[0] - (p3[0] - p1[0]) / k, p2[1] - (p3[1] - p1[1]) / k) + ' ' + P(p2[0], p2[1]);
  }
  return d + (closed ? 'Z' : '');
}
// same but with S shorthand (smaller output, slightly rounder)
function smS(pts, k = 5) {
  const L = pts.length, g = i => pts[Math.max(0, Math.min(L - 1, i))];
  let d = 'M' + P(pts[0][0], pts[0][1]);
  for (let i = 0; i < L - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c2 = P(p2[0] - (p3[0] - p1[0]) / k, p2[1] - (p3[1] - p1[1]) / k);
    d += (i ? 'S' : 'C' + P(p1[0] + (p2[0] - p0[0]) / k, p1[1] + (p2[1] - p0[1]) / k) + ' ') + c2 + ' ' + P(p2[0], p2[1]);
  }
  return d;
}
// lumpy blob
function blob(cx, cy, rx, ry, rand, pts = 9, j = 0.14, rot = 0) {
  const a = [];
  const off = rand() * 6.28;
  for (let i = 0; i < pts; i++) {
    const t = off + i / pts * Math.PI * 2 + (rand() - .5) * 0.25;
    const m = 1 + (rand() - .5) * 2 * j;
    const x = Math.cos(t) * rx * m, y = Math.sin(t) * ry * m;
    a.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return sm(a, true);
}
// cartoon cloud: bumpy top with cusps, wobbly flatter bottom
function cloud(x, y, w, h, rand, bumps = 5) {
  // valleys along the top, following an arch
  const v = [];
  for (let i = 0; i <= bumps; i++) {
    let t = i / bumps;
    if (i > 0 && i < bumps) t += (rand() - .5) * 0.5 / bumps;
    const arch = Math.sin(Math.PI * (0.08 + 0.84 * t));
    v.push([x + w * t, y + h * 0.72 - arch * h * 0.42 * (0.8 + rand() * 0.4)]);
  }
  v[0][1] = y + h * 0.74; v[bumps][1] = y + h * 0.78;
  let d = 'M' + P(v[0][0], v[0][1]);
  for (let i = 0; i < bumps; i++) {
    const a = v[i], b = v[i + 1], dx = b[0] - a[0];
    const bh = dx * (0.55 + rand() * 0.35);
    d += 'C' + P(a[0] - dx * 0.08, a[1] - bh) + ' ' + P(b[0] + dx * 0.1, b[1] - bh * (0.8 + rand() * 0.3)) + ' ' + P(b[0], b[1]);
  }
  // bottom, right to left
  const nb = Math.max(2, Math.round(bumps * 0.7));
  let px = x + w, py = v[bumps][1];
  for (let i = nb - 1; i >= 0; i--) {
    const tx = x + w * i / nb + (i ? (rand() - .5) * w * 0.08 : 0), ty = i ? y + h * (0.86 + rand() * 0.1) : v[0][1];
    const dx = px - tx, sag = h * (0.16 + rand() * 0.14);
    d += 'C' + P(px + dx * 0.02, py + sag) + ' ' + P(tx + dx * 0.1, ty + sag) + ' ' + P(tx, ty);
    px = tx; py = ty;
  }
  return d + 'Z';
}
function save(name, body, vb = '0 0 1040 450') {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">\n${body.trim()}\n</svg>\n`;
  fs.writeFileSync(OUT + name + '.svg', s);
  console.log(name, (s.length / 1024).toFixed(1) + ' KB');
}
module.exports = { R, n, P, sm, smS, blob, cloud, save };
