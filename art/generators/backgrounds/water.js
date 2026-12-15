const { R, n, P, sm, smS, blob, cloud, save } = require('./lib.js');
// ================= WATER =================
{
  const N = 'water-';
  let o = `<defs>
<linearGradient id="${N}g" x1="0" y1="186" x2="0" y2="450" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#6aa5a2"/><stop offset=".07" stop-color="#559396"/><stop offset=".3" stop-color="#468187"/>
<stop offset=".65" stop-color="#3a6872"/><stop offset="1" stop-color="#2f4f5c"/>
</linearGradient>
<linearGradient id="${N}refl" x1="0" y1="186" x2="0" y2="214" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#2c3f50" stop-opacity=".6"/><stop offset="1" stop-color="#2c3f50" stop-opacity="0"/>
</linearGradient>
</defs>
<rect x="0" y="186" width="1040" height="264" fill="url(#${N}g)"/>
`;
  // soft reflection of the far shore, with a ragged lower edge
  {
    const r = R(4); const pts = [];
    for (let x = 1050; x >= -40; x -= 34 + r() * 30) pts.push([x, 198 + r() * 13]);
    o += `<path d="M-10,186H1050V200L${smS(pts, 5).slice(1)}Z" fill="url(#${N}refl)"/>\n`;
  }
  o += `<path d="M0,186H1040V188.4C780,189.6 260,189.6 0,188.4Z" fill="#a9d2c4" opacity=".55"/>\n`;
  // big painterly swells
  const sw = (cx, cy, rx, ry, fill, op, seed) => `<path d="${blob(cx, cy, rx, ry, R(seed), 10, .22)}" fill="${fill}" opacity="${op}"/>\n`;
  o += sw(210, 236, 250, 9, '#7fb5ae', .22, 11) + sw(760, 224, 300, 7, '#7fb5ae', .2, 12) + sw(520, 262, 330, 11, '#2f5560', .22, 13);
  o += sw(150, 318, 300, 17, '#2c4a58', .28, 14) + sw(900, 300, 280, 15, '#2c4a58', .25, 15) + sw(540, 348, 380, 17, '#5d9b9c', .16, 16);
  o += sw(260, 420, 380, 26, '#263f4d', .34, 17) + sw(840, 414, 360, 24, '#263f4d', .32, 18) + sw(560, 392, 260, 12, '#6aa5a2', .14, 19);
  // ripples: lens strokes growing toward the viewer
  const r = R(23); let dark = '', lite = '', pale = '';
  let y = 192, row = 0;
  while (y < 452) {
    const s = (y - 186) / 264, w0 = 7 + 78 * Math.pow(s, 1.1), h0 = .8 + 3.6 * s;
    let x = -20 - r() * w0;
    while (x < 1050) {
      const w = w0 * (.6 + r() * .9), h = h0 * (.7 + r() * .6), yy = y + (r() - .5) * (2 + 10 * s);
      const d = `M${P(x, yy)}q${n(w * (.3 + r() * .3))},${n(-h)} ${n(w)},${n((r() - .5) * h * .6)}q${n(-w * (.3 + r() * .3))},${n(h * .9)} ${n(-w)},0z`;
      const k = r();
      if (k < .36) dark += d; else if (k < .64) lite += d; else if (k < .72 && s < .45) pale += d;
      x += w + w0 * (.8 + r() * 2.2) + 6;
    }
    y += 4.6 + 27 * s; row++;
  }
  o += `<path d="${dark}" fill="#2a4d5a" opacity=".5"/>\n<path d="${lite}" fill="#8cc2b8" opacity=".42"/>\n<path d="${pale}" fill="#d3eadb" opacity=".6"/>\n`;

  // lily pads
  function pad(x, y, rx, ry, notch, seed, flower) {
    const rr = R(seed), pts = [];
    const a0 = notch + .28, a1 = notch + Math.PI * 2 - .28, steps = 9;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps, m = 1 + (rr() - .5) * .14;
      pts.push([x + Math.cos(a) * rx * m, y + Math.sin(a) * ry * m]);
    }
    const body = `M${P(x + rx * .1 * Math.cos(notch), y + ry * .1 * Math.sin(notch))}L${smS(pts, 5).slice(1)}Z`;
    let s = `<path d="${blob(x + rx * .08, y + ry * .55, rx * 1.02, ry * .9, rr, 8, .08)}" fill="#22404c" opacity=".45"/>`;
    s += `<path d="${body}" fill="#5f8f5e" stroke="#2c4a48" stroke-width="${n(1.2 + rx * .03)}" stroke-linejoin="round"/>`;
    s += `<path d="${blob(x - rx * .28, y - ry * .3, rx * .5, ry * .42, rr, 7, .18)}" fill="#8fbf5a" opacity=".75"/>`;
    s += `<path d="${blob(x + rx * .4, y + ry * .4, rx * .42, ry * .34, rr, 7, .18)}" fill="#3f6d5a" opacity=".6"/>`;
    s += `<path d="M${P(x, y)}L${P(x - rx * .7, y - ry * .3)}M${P(x, y)}L${P(x - rx * .2, y + ry * .75)}M${P(x, y)}L${P(x + rx * .55, y - ry * .55)}" stroke="#3f6d5a" stroke-width="${n(.8 + rx * .02)}" stroke-linecap="round" fill="none" opacity=".8"/>`;
    if (flower) {
      const fx = x + rx * .3, fy = y - ry * .5, k = rx / 26;
      s += `<path d="M${P(fx - 8 * k, fy)}C${P(fx - 9 * k, fy - 7 * k)} ${P(fx - 4 * k, fy - 9 * k)} ${P(fx - 2.5 * k, fy - 4 * k)}C${P(fx - 2 * k, fy - 11 * k)} ${P(fx + 3 * k, fy - 11 * k)} ${P(fx + 2.5 * k, fy - 4 * k)}C${P(fx + 5 * k, fy - 9 * k)} ${P(fx + 10 * k, fy - 6 * k)} ${P(fx + 8 * k, fy)}C${P(fx + 4 * k, fy + 3.5 * k)} ${P(fx - 4 * k, fy + 3.5 * k)} ${P(fx - 8 * k, fy)}Z" fill="#e79aa0" stroke="#673b3f" stroke-width="${n(1.3 * k)}" stroke-linejoin="round"/>`;
      s += `<path d="${blob(fx, fy - 2.5 * k, 2.6 * k, 2 * k, rr, 6, .1)}" fill="#ffd98a"/>`;
    }
    return s + '\n';
  }
  o += pad(432, 213, 12, 3, .6, 31) + pad(706, 222, 15, 4, 2.6, 32);
  o += pad(296, 260, 20, 6, 3.9, 33) + pad(232, 280, 31, 9.5, .5, 34, true) + pad(180, 304, 23, 7.4, 2.2, 35);
  o += pad(858, 274, 21, 6.3, 1.2, 36) + pad(806, 300, 32, 10.5, 4.6, 37);
  // a lost bobber
  o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M624,256.500q22,-5.500 46,0q-22,5.500 -46,0zM612,258q34,-9 70,-.5" fill="none" stroke="#c7e6d8" stroke-width="1.5" opacity=".7"/>
<path d="${blob(649, 262, 10, 4, R(41), 8, .2)}" fill="#a8483c" opacity=".4"/>
<path d="M650,243L654,231" stroke="#2c222b" stroke-width="3"/>
<path d="M650,243L654,231.500" stroke="#f4c98a" stroke-width="1.2"/>
<path d="M638.500,250C638,243 643,238.500 649.500,239C656,239.500 659.500,245 658.500,251C657.500,256.500 654,259 648.500,258.500C643,258.500 639,255.500 638.500,250Z" fill="#f1ead8" stroke="#2c222b" stroke-width="2.2"/>
<path d="M638.700,249C639,243 643,238.500 649.500,239C656,239.500 659.500,245 658.600,250C652,252 645,251.500 638.700,249Z" fill="#c8483c" stroke="#2c222b" stroke-width="2.200"/>
<path d="M642.500,245.500C643.500,243 645.500,241.500 648,241.500" fill="none" stroke="#f4c98a" stroke-width="1.7"/>
<path d="M652,255.500C654,255 656,253.500 657,252" fill="none" stroke="#bfa878" stroke-width="1.4"/>
</g>
`;
  o = o.replace(/(\d)\.(\d)00\b/g, '$1.$2');
  save('water', o);
}
// ================= WAVES =================
{
  const r = R(57);
  const bands = [{ y0: 200, y1: 232, sw: 1.3, op: .4, d: '' }, { y0: 232, y1: 290, sw: 2, op: .5, d: '' }, { y0: 290, y1: 360, sw: 2.8, op: .46, d: '' }, { y0: 360, y1: 460, sw: 3.8, op: .42, d: '' }];
  let foam = '';
  let y = 203;
  while (y < 448) {
    const s = (y - 190) / 260, L0 = 12 + 110 * Math.pow(s, 1.05), a0 = .9 + 5.2 * s;
    const b = bands.find(b => y < b.y1) || bands[3];
    let x = -40 + r() * L0 * .6;
    while (x < 1080) {
      const L = L0 * (.55 + r() * .9), a = a0 * (.7 + r() * .6), yy = y + (r() - .5) * (2 + 12 * s);
      const xe = Math.min(1080, x + L), LL = xe - x;
      if (LL > L0 * .3) {
        b.d += `M${P(x, yy)}q${n(LL * .25)},${n(-a)} ${n(LL * .5)},${n(-a * .15)}t${n(LL * .5)},${n(a * .1)}`;
        // a few get a filled crest highlight
        if (r() < .22 && s > .12) foam += `M${P(x + LL * .12, yy - a * .5)}q${n(LL * .14)},${n(-a * 1.1)} ${n(LL * .32)},${n(-a * .25)}q${n(-LL * .15)},${n(-a * .1)} ${n(-LL * .32)},${n(a * .25)}z`;
      }
      x += L + L0 * (.7 + r() * 1.7) + 14 * (1 - s);
    }
    y += 7.5 + 28.5 * s;
  }
  let o = '<g fill="none" stroke="#c6e8da" stroke-linecap="round" stroke-linejoin="round">\n';
  for (const b of bands) o += `<path d="${b.d}" stroke-width="${b.sw}" opacity="${b.op}"/>\n`;
  o += `</g>\n<path d="${foam}" fill="#e6f6ea" opacity=".5"/>\n`;
  save('waves', o);
}
