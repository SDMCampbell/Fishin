// Churning foam where an enemy breaks the surface. viewBox 0 0 400 120, enemy is drawn BEHIND it.
// Layers (back to front): translucent water sheets/curls, plum outer contour of the foam,
// lumpy foam masses (cool shade below, warm light on top), swirls + holes, dark water band, droplets.
const { R, n, P, save } = require('./lib.js');
const N = 'splash-', OL = '#2c222b';
const rand = R(41);
const U = 24; // canonical lump radius

// four canonical foam heads: cauliflower outlines (round lobes meeting in little cusps), never ovals
const bumpy = (seed, lobes) => {
  const r = R(seed), off = -Math.PI / 2 - .3 + r() * .4;
  const cs = lobes.map((w, i) => w); const tot = cs.reduce((a, b) => a + b, 0);
  let t = off; const pts = [];
  for (const w of cs) { pts.push([t, 18.5 + r() * 2.5]); t += w / tot * Math.PI * 2; }
  const at = (a, rad) => [Math.cos(a) * rad, Math.sin(a) * rad];
  let d = 'M' + P(...at(pts[0][0], pts[0][1]));
  for (let i = 0; i < pts.length; i++) {
    const [t0, r0] = pts[i], [t1raw, r1] = pts[(i + 1) % pts.length], t1 = i === pts.length - 1 ? t1raw + Math.PI * 2 : t1raw;
    const dt = t1 - t0, below = Math.sin((t0 + t1) / 2) > .35; // lower lobes flatter (mostly hidden)
    const k = (below ? .42 : .62) * dt * 20 * (0.9 + r() * .25);
    const c0 = at(t0, r0), c3 = at(t1, r1);
    const c1 = [c0[0] + Math.cos(t0) * k * .9 - Math.sin(t0) * k * .55, c0[1] + Math.sin(t0) * k * .9 + Math.cos(t0) * k * .55];
    const c2 = [c3[0] + Math.cos(t1) * k * .9 + Math.sin(t1) * k * .55, c3[1] + Math.sin(t1) * k * .9 - Math.cos(t1) * k * .55];
    d += 'C' + P(...c1) + ' ' + P(...c2) + ' ' + P(...c3);
  }
  return d + 'Z';
};
const shapes = [bumpy(3, [1.3, 1, 1.7, 2.6, 1.4]), bumpy(7, [1.1, 1.6, 2.8, 1.5]), bumpy(11, [1.7, 1.1, 1.4, 2.6, 1.6]), bumpy(19, [1.3, 2, 2.9, 1.6])];
// shading: base in shade colour, then lighter copies nudged up-left and clipped to the lump,
// so the light hugs the top-left and a cool crescent is left at the bottom-right
const pal = {
  f: ['#9fc2b2', '#d6ebe0', '#f4fbfc', '#fcf6e8'], // front/middle lumps
  b: ['#7fa89c', '#c4ddd2', '#eef6f1', '#f6eddb'], // crown lumps: cooler body, warm cream top
};
let defs = `<path id="${N}d" d="M0,-9C3,-4 6,-1 6,3C6,7 3,9 0,9C-3,9 -6,7 -6,3C-6,-1 -3,-4 0,-9Z"/>`;
shapes.forEach((s, i) => { defs += `<path id="${N}a${i}" d="${s}"/><clipPath id="${N}c${i}"><use href="#${N}a${i}"/></clipPath>`; });
const gloss = ['M-13,-6C-11,-12 -6,-16 0,-17', 'M-9,-13C-5,-16 0,-17 5,-16', '', 'M-15,-2C-15,-8 -12,-13 -7,-16'];
for (const k of ['f', 'b']) shapes.forEach((s, i) => {
  const c = pal[k];
  defs += `<g id="${N}${k}${i}"><use href="#${N}a${i}" fill="${c[0]}"/><g clip-path="url(#${N}c${i})">` +
    `<use href="#${N}a${i}" fill="${c[1]}" transform="translate(-3,-6)"/><use href="#${N}a${i}" fill="${c[2]}" transform="translate(-6,-12)"/>` +
    `<use href="#${N}a${i}" fill="${c[3]}" transform="matrix(.7 0 0 .4 -7 -19)"/></g>` +
    (gloss[i] && k === 'f' ? `<path d="${gloss[i]}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>` : '') + '</g>';
});

// lumps: [cx, cy, rx, ry, rot]
const L = [];
const add = (arr, row) => arr.forEach(([x, y, rx, ry, r]) => L.push([x + (rand() - .5) * 3, y + (rand() - .5) * 3, rx, ry, r || 0, row]));
// crown: uneven heads with small bumps riding on them, plumes at both ends (left one taller)
add([[30, 56, 15, 24, -14], [72, 62, 20, 17, 10], [112, 54, 23, 20, -8], [160, 47, 27, 22, 4], [206, 56, 19, 16, 24],
  [242, 50, 23, 20, -12], [288, 55, 25, 21, 8], [330, 64, 18, 15, -10], [366, 60, 15, 21, 14]], 'b');
// middle row, sizes all over the place
add([[20, 88, 14, 13, 10], [58, 82, 26, 20, -8], [112, 79, 25, 20, 14], [160, 80, 18, 15, -6], [200, 76, 28, 21, 4],
  [248, 81, 21, 17, 18], [292, 78, 27, 20, -10], [340, 82, 24, 18, 6], [376, 90, 15, 12, 8]], 'f');
// front row: low, wide, half sunk in the lake
add([[40, 101, 26, 12, 4], [112, 102, 32, 13, -6], [190, 103, 30, 12, 6], [262, 102, 33, 13, -4], [338, 101, 28, 12, 8]], 'f');

const tr = ([x, y, rx, ry, r]) => {
  const a = r * Math.PI / 180, sx = rx / U, sy = ry / U, q = v => n(v * 100) / 100;
  return `matrix(${q(Math.cos(a) * sx)} ${q(Math.sin(a) * sx)} ${q(-Math.sin(a) * sy)} ${q(Math.cos(a) * sy)} ${n(x)} ${n(y)})`;
};
// within a row draw from the outside in so the middle sits on top
const order = row => L.filter(l => l[5] === row).sort((a, b) => Math.abs(b[0] - 200) - Math.abs(a[0] - 200));
const drawn = [...order('b'), ...order('f').filter(l => l[1] < 92), ...order('f').filter(l => l[1] >= 92)];
const pick = l => L.indexOf(l) % 4;
// body of foam under all the lumps so no lake shows through gaps
const body = 'M22,100C20,86 26,74 40,72C90,67 150,64 200,64C252,64 310,67 360,72C374,74 381,86 378,100C376,108 372,113 362,115C340,118 320,116 300,117C270,119 250,116 220,118C190,120 168,116 140,118C110,119 90,116 66,117C46,118 30,115 26,110C23,107 22,104 22,100Z';
let o = `<defs>${defs}
<radialGradient id="${N}w"><stop offset="0" stop-color="#2c4d57" stop-opacity=".62"/><stop offset=".55" stop-color="#33515a" stop-opacity=".42"/><stop offset="1" stop-color="#3f6d75" stop-opacity="0"/></radialGradient>
<linearGradient id="${N}m" x1="0" y1="64" x2="0" y2="119" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c4ddd2"/><stop offset=".55" stop-color="#9fc2b2"/><stop offset="1" stop-color="#4a8a90" stop-opacity=".5"/></linearGradient>
<linearGradient id="${N}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbfc" stop-opacity=".8"/><stop offset=".45" stop-color="#b9d8cc" stop-opacity=".45"/><stop offset="1" stop-color="#6f9e95" stop-opacity=".35"/></linearGradient>
</defs>
`;
// translucent water sheets rising against the enemy (behind the foam)
const sheets = [
  // big left curl, crest folding over to the left
  'M132,62C122,46 106,32 86,24C73,19 58,19 52,26C47,32 51,39 58,38C62,37 63,32 69,33C58,38 50,46 48,60Z',
  // right sheet leaning out, lip curling right
  'M266,64C276,48 294,36 314,30C327,26 341,28 345,36C348,43 342,48 336,45C332,43 334,38 328,38C338,44 345,54 348,64Z',
  // small centre tongue, tip tipping left
  'M186,58C184,46 190,38 198,34C198,29 202,26 207,28C212,30 211,36 207,39C208,46 210,52 214,58Z',
  // stubby back sheet, left of centre
  ];
o += `<g fill="url(#${N}s)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round" stroke-opacity=".6">${sheets.map(d => `<path d="${d}"/>`).join('')}</g>\n`;
// light running up the sheets' leading edges, and a cool core
o += `<g fill="none" stroke-linecap="round"><path d="M120,54C110,42 98,34 84,29M57,29C59,26 63,25 67,26M278,54C288,44 300,38 314,35M335,33C339,33 341,35 341,38M196,50C196,44 198,40 202,38" stroke="#fff" stroke-width="3" opacity=".9"/>` +
  `<path d="M92,58C82,48 70,42 60,44M302,58C312,50 322,46 332,46" stroke="#6f9e95" stroke-width="3.4" opacity=".55"/></g>\n`;
// outer contour: every lump fat-stroked in plum, then the fills cover the inner parts
o += `<g fill="${OL}" stroke="${OL}" stroke-width="6.6" stroke-linejoin="round">${drawn.map(l => `<use href="#${N}a${pick(l)}" transform="${tr(l)}"/>`).join('')}</g>\n`;
o += `<path d="${body}" fill="url(#${N}m)"/>` + drawn.map(l => `<use href="#${N}${l[5]}${pick(l)}" transform="${tr(l)}"/>`).join('') + '\n';
// swirls and foam holes
o += `<g fill="none" stroke="#6f9e95" stroke-width="2.6" stroke-linecap="round" opacity=".8"><path d="M150,88C156,85 163,86 166,90M282,90C288,87 295,88 298,92M222,64C226,61 231,62 233,65"/></g>
<g fill="#9fc2b2"><ellipse cx="96" cy="90" rx="3" ry="2.2"/><ellipse cx="102" cy="93" rx="1.6" ry="1.3"/><ellipse cx="204" cy="86" rx="3" ry="2.2"/><ellipse cx="270" cy="66" rx="2.4" ry="1.8"/><ellipse cx="340" cy="88" rx="2.8" ry="2"/><ellipse cx="38" cy="66" rx="2.2" ry="1.7"/><ellipse cx="160" cy="62" rx="2" ry="1.5"/></g>\n`;
// dark lake band sinking the foam's base into the water, with ripples and loose foam lace
o += `<ellipse cx="200" cy="112" rx="204" ry="9" fill="url(#${N}w)"/>
<g fill="none" stroke-linecap="round"><path d="M8,112C30,108 52,110 70,113M120,115C150,111 178,112 196,115M250,114C276,110 304,111 326,114M352,111C366,108 380,108 394,111" stroke="#9fc2b2" stroke-width="2.6" opacity=".7"/>` +
  `<path d="M40,105C52,103 62,104 68,106M146,107C160,105 172,106 180,108M262,106C274,104 288,105 296,107M354,104C362,102 372,102 378,104" stroke="#f4fbfc" stroke-width="3" opacity=".75"/></g>\n`;
// droplets flung up, outward from the middle, uneven sizes
const drop = (x, y, rot, k, fill = '#f4fbfc') => `<use href="#${N}d" transform="translate(${x},${y}) rotate(${rot}) scale(${k})" fill="${fill}" stroke-width="${n(2.4 / k)}"/>`;
o += `<g stroke="${OL}" stroke-linejoin="round">` + drop(46, 13, -34, .9) + drop(22, 22, -52, .6, '#d6ebe0') + drop(118, 22, -14, .62) + drop(160, 30, -6, .42, '#d6ebe0') +
  drop(246, 33, 12, .5) + drop(352, 13, 28, .85, '#d6ebe0') + drop(380, 30, 44, .55) + drop(296, 20, 16, .66) + '</g>\n';
o += `<g fill="#f4fbfc" opacity=".85"><circle cx="66" cy="8" r="2"/><circle cx="136" cy="18" r="1.6"/><circle cx="228" cy="26" r="1.8"/><circle cx="322" cy="12" r="1.7"/><circle cx="12" cy="40" r="1.6"/><circle cx="390" cy="46" r="1.5"/></g>
<g fill="#fff"><circle cx="42" cy="6.5" r="1.2"/><circle cx="350" cy="10.5" r="1"/><circle cx="294" cy="17.5" r=".9"/></g>
`;
o = o.replace(/([ ,("-])0\./g, '$1.');
save('splash', o, '0 0 400 120');
