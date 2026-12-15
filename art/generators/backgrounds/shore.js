// FISHIN' far shore: painterly three-band lake edge shared by every zone.
// far hazy hills -> mid tree line -> near shore with the landmarks. Zones grade it with overlays,
// so values are neutral, slightly cool, mid-to-dark. Bottom edge sits on y 186-190 (water plane).
const { R, save } = require('./lib.js');
const N = 'shore-';
const OUTL = '#2c222b';

// integer / 1-dec smooth helpers (smaller output than lib's for the big tree paths)
const q = (v, d = 0) => { const m = d ? 10 : 1; return String(Math.round(v * m) / m); };
const Q = (p, d) => q(p[0], d) + ',' + q(p[1], d);
function curve(pts, k = 5, d = 0, closed = false) {
  // relative c/s commands on pre-rounded points: compact and drift-free
  const m = d ? 10 : 1, rd = v => Math.round(v * m) / m, fx = v => String(Math.round(v * m) / m);
  const L = pts.length, g = i => closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))];
  let cur = [rd(pts[0][0]), rd(pts[0][1])], s = 'M' + cur.join(',');
  const rel = p => fx(rd(p[0]) - cur[0]) + ',' + fx(rd(p[1]) - cur[1]);
  const segs = closed ? L : L - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / k, p1[1] + (p2[1] - p0[1]) / k];
    const c2 = [p2[0] - (p3[0] - p1[0]) / k, p2[1] - (p3[1] - p1[1]) / k];
    s += (i ? 's' : 'c' + rel(c1) + ' ') + rel(c2) + ' ' + rel(p2);
    cur = [rd(p2[0]), rd(p2[1])];
  }
  return (s + 'Z').replace(/ -/g, '-').replace(/,-/g, '-');
}
// lumpy blob through curve() (compact)
function blobQ(cx, cy, rx, ry, rand, pts = 8, j = .15, rot = 0, d = 0) {
  const a = [], off = rand() * 6.28;
  for (let i = 0; i < pts; i++) {
    const t = off + i / pts * Math.PI * 2 + (rand() - .5) * .25, mm = 1 + (rand() - .5) * 2 * j;
    const x = Math.cos(t) * rx * mm, y = Math.sin(t) * ry * mm;
    a.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return curve(a, 6, d, true);
}
const poly = (pts, d = 0) => 'M' + pts.map(p => Q(p, d)).join('L') + 'Z';
const bump = (x, c, a, w) => a * Math.exp(-(((x - c) / w) ** 2));

// a ridge line from a height function, closed down to y=bottom
function ridge(f, step, seed, jit, bottom = 190, d = 0) {
  const r = R(seed), pts = [[-12, bottom]];
  for (let x = -12; x <= 1052; x += step * (.75 + r() * .5)) pts.push([x, f(x) + (r() - .5) * jit]);
  pts.push([1052, f(1052)], [1052, bottom]);
  return curve(pts, 6, d);
}

// lumpy pine: droopy tiers, bent tip, never symmetric
function pine(x, base, h, w, lean, r) {
  const T = h > 50 ? 5 : h > 28 ? 4 : 3;
  const L = [[x - w * .06, base + 1]], Rr = [[x + w * .07, base + 1]];
  for (let i = 0; i < T; i++) {
    const f = i / T, yb = base - h * .1 - h * .82 * f, th = h * .82 / T;
    const lx = lean * f * f, hw = w / 2 * (1 - f * .72);
    L.push([x + lx - hw * (.88 + r() * .3), yb + th * (.05 + r() * .25)]);
    L.push([x + lx - hw * (.3 + r() * .15), yb - th * (.42 + r() * .2)]);
    Rr.push([x + lx + hw * (.88 + r() * .3), yb + th * (.05 + r() * .25)]);
    Rr.push([x + lx + hw * (.3 + r() * .15), yb - th * (.42 + r() * .2)]);
  }
  const tip = [x + lean + (r() - .5) * 3, base - h];
  const body = [...L, tip, ...Rr.reverse()];
  // shade: everything right of the trunk line
  const shade = [[tip[0] + .5, tip[1]], [x + lean * .25 + w * .06, base - h * .35], [x + w * .1, base + 2], [x + w, base + 2], [x + w + lean, base - h]];
  // brush dabs on the lit (left) side of a couple of tiers
  let dab = '';
  for (let i = 0; i < T - 1; i++) if (r() < .7) {
    const f = i / T, yb = base - h * .1 - h * .82 * f, hw = w / 2 * (1 - f * .72);
    const x0 = x + lean * f * f - hw * (.75 + r() * .2), y0 = yb - 1 - r() * 2;
    dab += `M${q(x0)},${q(y0)}q${q(hw * .3)},${q(-h * .05 - 1, 1)} ${q(hw * .65)},${q(-h * .07 - 1.5, 1)}`;
  }
  return { d: curve(body, 4.6, 0, true), shade: poly(shade), dab };
}
// round leafy clump (a few lumpy blobs)
function clump(x, base, w, h, r) {
  let d = '', shade = '';
  const k = 3 + Math.floor(r() * 2);
  for (let i = 0; i < k; i++) {
    const t = i / (k - 1) - .5, rx = w * (.28 + r() * .12), ry = h * (.35 + r() * .15) * (1 - Math.abs(t) * .6);
    const cx = x + t * w * .7, cy = base - ry * (1.05 + r() * .4);
    d += blobQ(cx, cy, rx, ry, r, 7, .16);
  }
  d += poly([[x - w * .45, base - 4], [x + w * .45, base - 4], [x + w * .4, base + 2], [x - w * .4, base + 2]]);
  shade = poly([[x + w * .05, base - h * 1.3], [x + w * .6, base - h * 1.3], [x + w * .6, base + 2], [x - w * .1, base + 2]]);
  return { d, shade, dab: '' };
}
function forest(list, seed) {
  const r = R(seed); let d = '', shade = '', dab = '';
  for (const t of list) {
    const p = t[0] === 'c' ? clump(t[1], t[2], t[3], t[4], r) : pine(t[0], t[1], t[2], t[3], t[4] || 0, r);
    d += p.d; shade += p.shade; dab += p.dab;
  }
  return { d, shade, dab };
}

// ------------------------------------------------------------------ geometry
// far range 1 (palest, hazy): high on the left and right, sags low where the sun sets (x 600-800)
const far1 = x => 178 - bump(x, 40, 40, 150) - bump(x, 250, 20, 90) - bump(x, 430, 14, 70) - bump(x, 560, 6, 40)
  - bump(x, 905, 30, 120) - bump(x, 1040, 22, 70) + bump(x, 700, 2, 80);
// far range 2: a darker, closer ridge with a fuzzy tree edge
const far2 = x => 184 - bump(x, 150, 18, 90) - bump(x, 330, 8, 60) - bump(x, 520, 9, 60) - bump(x, 640, 4, 40)
  - bump(x, 850, 14, 80) - bump(x, 990, 16, 70) + Math.sin(x * .9) * .8;

// mid tree line: varied pines + leafy clumps; sparse/low in the sun gap
const midTrees = forest([
  [12, 182, 58, 30, 3], [44, 181, 38, 24, -2], ['c', 82, 182, 40, 24], [118, 181, 50, 28, 4], [150, 182, 30, 20, -1],
  [246, 182, 44, 26, 2], [268, 181, 30, 20, -3], ['c', 302, 183, 36, 18], [446, 183, 30, 20, 2], [470, 183, 44, 26, -3],
  [492, 183, 24, 16, 1], ['c', 528, 184, 46, 18], [574, 184, 22, 16, -2], [596, 184, 32, 20, 3],
  [646, 185, 14, 11, 1], [664, 185, 20, 14, -2], ['c', 760, 185, 30, 12], [782, 184, 26, 18, 2], [880, 183, 40, 26, -2],
  [906, 182, 54, 30, 3], ['c', 940, 182, 34, 20], [968, 181, 46, 28, -3], [1000, 182, 34, 24, 2], [1030, 181, 52, 30, -2],
], 21);
// near trees: big, dark, warm-plum, the frame of the scene
const nearTrees = forest([
  [-6, 189, 86, 48, 4], [36, 189, 64, 40, -5], [74, 189, 40, 28, 3], [104, 189, 24, 18, -2],
  [172, 189, 30, 22, 2], [250, 189, 52, 34, -4], [284, 189, 70, 42, 5], [316, 189, 34, 24, -2],
  [742, 189, 24, 18, 2], [766, 189, 36, 24, -3], [872, 189, 34, 24, 3], [900, 189, 62, 38, -4], [944, 189, 92, 52, 5],
  [986, 189, 58, 38, -3], [1022, 189, 78, 46, 3],
], 33);

// ------------------------------------------------------------------ defs
let o = `<defs>
<linearGradient id="${N}f1" x1="0" y1="130" x2="0" y2="188" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8287a8"/><stop offset="1" stop-color="#6f7097"/></linearGradient>
<linearGradient id="${N}f2" x1="0" y1="150" x2="0" y2="188" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5f6c8c"/><stop offset="1" stop-color="#585779"/></linearGradient>
<linearGradient id="${N}m" x1="0" y1="125" x2="0" y2="188" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4a6571"/><stop offset=".55" stop-color="#3f4e60"/><stop offset="1" stop-color="#433955"/></linearGradient>
<linearGradient id="${N}n" x1="0" y1="100" x2="0" y2="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#34404c"/><stop offset=".6" stop-color="#2f2e3d"/><stop offset="1" stop-color="#3a2838"/></linearGradient>
<linearGradient id="${N}b" x1="0" y1="176" x2="0" y2="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4b3a46"/><stop offset="1" stop-color="#2f2431"/></linearGradient>
<radialGradient id="${N}win" cx="378" cy="171" r="19" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
<radialGradient id="${N}moon" cx="641" cy="166" r="14" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
<path id="${N}h1" d="${ridge(far1, 22, 2, 2)}"/>
<clipPath id="${N}c1"><use href="#${N}h1"/></clipPath>
<path id="${N}h2" d="${ridge(far2, 13, 4, 2.6)}"/>
<path id="${N}mt" d="${midTrees.d}"/>
<path id="${N}nt" d="${nearTrees.d}"/>
<clipPath id="${N}cm"><use href="#${N}mt"/></clipPath>
<clipPath id="${N}cn"><use href="#${N}nt"/></clipPath>
</defs>
`;

// ------------------------------------------------------------------ band 1: far hazy hills
o += `<use href="#${N}h1" fill="url(#${N}f1)"/>\n`;
{ // painterly slopes: lit upper-left faces, cool shade on the right faces, low haze; all inside the hills
  const r = R(8); let lit = '', sh = '', haze = '';
  for (const [cx, cy, rx, ry] of [[-10, 150, 40, 12], [200, 166, 40, 8], [395, 170, 34, 6], [850, 160, 44, 10], [1010, 162, 26, 8]])
    lit += blobQ(cx, cy, rx, ry, r, 7, .2, -.35);
  for (const [cx, cy, rx, ry] of [[110, 158, 50, 16], [300, 170, 40, 9], [975, 165, 50, 13], [480, 174, 30, 6]])
    sh += blobQ(cx, cy, rx, ry, r, 7, .2, .3);
  for (const [cx, cy, rx, ry] of [[120, 176, 150, 4], [480, 178, 120, 3], [930, 176, 130, 4]]) haze += blobQ(cx, cy, rx, ry, r, 8, .2);
  o += `<g clip-path="url(#${N}c1)"><path d="${lit}" fill="#a4a8c6" opacity=".5"/><path d="${sh}" fill="#5d5a82" opacity=".45"/><path d="${haze}" fill="#b9b8d2" opacity=".35"/></g>\n`;
}
// distant boathouse on the far bank, low in the sun gap, one tiny lit window
o += `<g fill="#5b5c80"><path d="M688,184L689,172L686,171L699,163L712,171L709,172L710,184Z"/><path d="M684,184L716,184L715,186L685,186Z"/></g>
<path d="M690,172L699,164.5L704,168" fill="none" stroke="#a3a6c2" stroke-width="1" opacity=".8"/>
<path d="M694,184L694,177Q699,174 704,177L704,184Z" fill="#45466a"/><path d="M705,175h3v3h-3Z" fill="#ffd98a" opacity=".85"/>
`;
// band 1b: closer ridge, rim-lit on its upper left edges (light copy shifted up-left underneath)
o += `<use href="#${N}h2" x="-2" y="-1.6" fill="#8e97b4" opacity=".85"/><use href="#${N}h2" fill="url(#${N}f2)"/>\n`;

// ------------------------------------------------------------------ band 2: mid tree line
o += `<use href="#${N}mt" x="-1.8" y="-1.4" fill="#8fa6a6" opacity=".7"/><use href="#${N}mt" fill="url(#${N}m)"/>
<g clip-path="url(#${N}cm)"><path d="${midTrees.shade}" fill="#323a52" opacity=".55"/>
<path d="${midTrees.dab}" fill="none" stroke="#7d9898" stroke-width="1.5" stroke-linecap="round" opacity=".55"/></g>
`;
// mid ground strip, so the mid band has a floor
o += `<path d="${ridge(x => 184.5 + Math.sin(x / 37) * 1.2, 30, 12, 1.5, 190)}" fill="#3d3d55"/>\n`;

// ------------------------------------------------------------------ band 3: near shore
o += `<use href="#${N}nt" x="-1.6" y="-1.5" fill="#b3a68f" opacity=".55"/><use href="#${N}nt" fill="url(#${N}n)"/>
<g clip-path="url(#${N}cn)"><path d="${nearTrees.shade}" fill="#1f1a28" opacity=".5"/>
<path d="${nearTrees.dab}" fill="none" stroke="#6c7a78" stroke-width="1.7" stroke-linecap="round" opacity=".6"/></g>
`;

// ---- water tower: rickety, leaning, band-aid on a leak, a fish for a weather vane
o += `<g transform="rotate(-4 214 188)" stroke-linejoin="round" stroke-linecap="round">
<path d="M199,156L193.5,186M229,156L235.5,187M208,157L206.2,186.5M221,157L223.6,187" fill="none" stroke="${OUTL}" stroke-width="3.4"/>
<path d="M198,158L194,186M207,159L205.5,186" fill="none" stroke="#9c9a8c" stroke-width="1.1" opacity=".6"/>
<path d="M197,168L233,182M232,167L196,181M201,174L217,174" fill="none" stroke="${OUTL}" stroke-width="1.6"/>
<path d="M220,175L226,186" fill="none" stroke="${OUTL}" stroke-width="1.4"/>
<path d="M237,124L240,121M238,130L241,127M238,136L241,133M239,142L242,139M240,148L243,145M241,154L244,151" fill="none" stroke="${OUTL}" stroke-width="1.2"/>
<path d="M192,129C196,126 233,125 238,128L240,155C232,161 200,161 191,156Z" fill="#566a78" stroke="${OUTL}" stroke-width="2"/>
<path d="M220,128C228,127 235,127 238,128L240,155C235,158 228,159 222,160C224,150 223,138 220,128Z" fill="#3c4859"/>
<path d="M195,131C200,130 204,130 207,130C205,140 205,150 206,158C201,158 197,157 193,155Z" fill="#8fa3a6" opacity=".55"/>
<path d="M192,139C206,143 226,143 239,139M192,148C206,152 226,152 240,148" fill="none" stroke="${OUTL}" stroke-width="1.3" opacity=".75"/>
<path d="M224,142L234,150M233,141L225,151" stroke="#c9a68a" stroke-width="3.6"/>
<path d="M224,142L234,150M233,141L225,151" stroke="#8a6656" stroke-width=".8" opacity=".8"/>
<path d="M229,153C229,158 228,163 229,168" fill="none" stroke="#9fc0c4" stroke-width="1.2" opacity=".8"/>
<path d="M188,129C197,118 205,111 214,106C223,111 231,118 242,129C229,133 202,133 188,129Z" fill="#4a5466" stroke="${OUTL}" stroke-width="2"/>
<path d="M191,128C199,119 206,113 213,109C211,116 206,124 203,131Z" fill="#9aa9a8" opacity=".55"/>
<path d="M214,106L214,98" stroke="${OUTL}" stroke-width="1.6"/>
<path d="M207,96C209,93 214,93 218,96L221,93L221,99L218,97C214,99 209,99 207,96Z" fill="${OUTL}"/>
</g>
`;

// ---- Marge's bait shack: crooked, BAIT sign with a slipped T, smoking stovepipe, lit window, cat
const letter = (d, x, y, rot = 0) => `<path transform="translate(${x},${y})${rot ? ` rotate(${rot})` : ''}" d="${d}"/>`;
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M404,147C406,140 402,135 405,128" fill="none" stroke="${OUTL}" stroke-width="4"/>
<path d="M401,128L410,127" stroke="${OUTL}" stroke-width="3"/>
<path d="${blobQ(410, 120, 4, 3.4, R(2), 7, .2, 0, 1)}${blobQ(414, 111, 5.5, 4.5, R(3), 7, .2, 0, 1)}${blobQ(424, 102, 7.5, 6, R(4), 8, .2, 0, 1)}${blobQ(438, 95, 9, 6.5, R(5), 8, .2, 0, 1)}" fill="#d4d2dc" opacity=".3"/>
<path d="M362,153L359,132M405,150L407,128" stroke="${OUTL}" stroke-width="2.4"/>
<path d="M348,133L416,125L419,143L351,150Z" fill="#cdb58a" stroke="${OUTL}" stroke-width="2.2"/>
<path d="M386,129L416,125L419,143L389,146Z" fill="#a89070" opacity=".6"/>
<path d="M351,134L380,130.6" stroke="#f1e6c8" stroke-width="1.4" opacity=".7"/>
<g fill="none" stroke="${OUTL}" stroke-width="2.3">
${letter('M0,0V11M0,0h3.5c4,0 4,5.2 0,5.3M0,5.3h4c4.4,0 4.4,5.7 0,5.7h-4', 356, 134.5, -5)}
${letter('M0,11L3.8,0L7.6,11M1.4,7h4.6', 369, 132.5, -4)}
${letter('M1.6,0V11M0,0h3.2M0,11h3.2', 382, 131.5, -6)}
${letter('M0,0h8.4M4.2,0v11', 395, 133, 24)}
</g>
<path d="M349,189L353,158L420,154L426,189Z" fill="#433946" stroke="${OUTL}" stroke-width="1.8"/>
<path d="M396,156L420,154L426,189L399,189Z" fill="#2f2836"/>
<path d="M352,163L351,188" stroke="#c4b294" stroke-width="1.6" opacity=".55"/>
<path d="M363,161L362,188M389,158L390,170M410,156L412,188" stroke="#262030" stroke-width="1.2" opacity=".8"/>
<path d="M341,161C355,152 371,146 388,142C403,145 419,149 434,156L431,162C416,158 402,156 388,156C371,157 357,160 344,166Z" fill="#55525f" stroke="${OUTL}" stroke-width="2"/>
<path d="M395,149L410,152L408,157L394,155Z" fill="#8a5a4a"/>
<path d="M343,161C357,153 372,147 387,144.5" fill="none" stroke="#d8c7a6" stroke-width="1.7" opacity=".6"/>
<circle cx="378" cy="171" r="19" fill="url(#${N}win)"/>
<path d="M369,165L386,164L387,178L370,179Z" fill="#ffd98a" stroke="${OUTL}" stroke-width="1.6"/>
<path d="M371,166.5L377,166L377,170L371,170.5Z" fill="#fff1c9"/>
<path d="M380,178C379,175 380,173 381.5,172.5L381.5,170.5L383,172L384.5,170.5L384.8,172.8C386,174 386,176 385.5,178Z" fill="${OUTL}"/>
<path d="M378,164.5L378.5,178.5M369.5,172L386.5,171" stroke="${OUTL}" stroke-width="1.2"/>
<path d="M399,189L399,168L411,167L412,189Z" fill="#1f1a26"/>
<path d="M410,178.5h-2" stroke="#c9a06a" stroke-width="1.6"/>
</g>
`;

// ---- the dock: sagging, one plank missing, a red bobber on a pole
o += `<g stroke-linecap="round" stroke-linejoin="round">
<path d="M441,174L442,188M466,177L465,188M494,178L495.5,188M521,182L519.5,188" stroke="${OUTL}" stroke-width="4.2"/>
<path d="M440.5,175L441.5,188M493.5,179L495,188" stroke="#b3a68f" stroke-width="1.2" opacity=".6"/>
<path d="M424,176C450,178 476,180 500,181.5M507,182.2C514,183 520,184 527,185.5" fill="none" stroke="#4a3d47" stroke-width="5.4"/>
<path d="M424,173.8C450,176 476,177.8 500,179.3M507,180 C514,180.8 520,181.6 526,183" fill="none" stroke="#c4b294" stroke-width="1.4" opacity=".55"/>
<path d="M521,182L527,166" stroke="${OUTL}" stroke-width="2.2"/>
<path d="${blobQ(527.5, 163.5, 4, 4.3, R(8), 7, .15, 0, 1)}" fill="#c8483c" stroke="${OUTL}" stroke-width="1.2"/>
<path d="M524.5,162.5C525.5,161 527,160.5 528,160.5" fill="none" stroke="#f4c98a" stroke-width="1.3"/>
<path d="M455,176L470,150Q474,146 478,154" fill="none" stroke="${OUTL}" stroke-width="1.3"/>
<path d="M454,176h6l-1,-7h-4Z" fill="#6f6a7a" stroke="${OUTL}" stroke-width="1.2"/>
</g>
`;

// ---- upside-down canoe on the bank, propped on a rock, paddle leaning
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="${blobQ(618, 184.5, 6, 3.5, R(15), 6, .2, 0, 1)}" fill="#3c3644" stroke="${OUTL}" stroke-width="1.4"/>
<path d="M592,183L606,152" stroke="${OUTL}" stroke-width="2.2"/><path d="M604,157C602,151 605,146 609,145C611,148 610,154 607,158Z" fill="#7a6a62" stroke="${OUTL}" stroke-width="1.3"/>
<path d="M551,184C560,181 572,180 582,180C594,180 606,181 615,183Z" fill="#1f1a26"/>
<path d="M543,183C548,177 562,173.5 582,173.5C602,173.5 615,176.5 621,182C609,180.3 596,179.6 582,179.6C566,179.6 554,180.6 543,183Z" fill="#8a5a4a" stroke="${OUTL}" stroke-width="1.7"/>
<path d="M550,178C558,175.5 568,174.6 580,174.6" fill="none" stroke="#d6a47a" stroke-width="1.5" opacity=".8"/>
<path d="M548,180.6C560,177.8 572,177.2 584,177.2C598,177.2 608,178.2 616,180.4" fill="none" stroke="#dcbe89" stroke-width="1.2" opacity=".55"/>
<path d="M594,174C604,175 612,177.5 618,181L600,179.8Z" fill="#673b3f" opacity=".55"/>
</g>
`;

// ---- outhouse with a glowing crescent moon (someone's in there with a lantern)
o += `<g stroke-linejoin="round" stroke-linecap="round" transform="rotate(5 641 188)">
<path d="M629,188L630,158L652,157L654,188Z" fill="#4a3f4b" stroke="${OUTL}" stroke-width="1.8"/>
<path d="M645,158L652,157L654,188L646,188Z" fill="#2e2735"/>
<path d="M625,159L641,148L657,158L654,160L641,151.5L628,161Z" fill="#55525f" stroke="${OUTL}" stroke-width="1.6"/>
<path d="M627,159L640,149.5" stroke="#d8c7a6" stroke-width="1.3" opacity=".6"/>
<path d="M631.5,162L631.5,187" stroke="#c4b294" stroke-width="1.3" opacity=".5"/>
<circle cx="641" cy="166" r="14" fill="url(#${N}moon)"/>
<path d="M639,161.5C636,163 636,168 639.5,169.5C637,170.5 634,168 634.4,165C634.6,162.5 636.6,161 639,161.5Z" fill="#ffd98a" stroke="${OUTL}" stroke-width=".9"/>
<path d="M648,174.5h-2" stroke="#c9a06a" stroke-width="1.5"/>
</g>
`;

// ---- leaning billboard: a faded ad of a grumpy fish, a peeled corner, a crow on top
o += `<g transform="translate(0,1) rotate(-7 820 186)" stroke-linejoin="round" stroke-linecap="round">
<path d="M800,158L797.5,185M842,158L845,186" stroke="${OUTL}" stroke-width="3.6"/>
<path d="M799,168L844,183M843,168L799,184" stroke="${OUTL}" stroke-width="1.6"/>
<path d="M799,160L798,180" stroke="#b3a68f" stroke-width="1.1" opacity=".6"/>
<path d="M784,125C808,124 834,122 857,123L859,160C836,161 810,162 786,162Z" fill="#7f9690" stroke="${OUTL}" stroke-width="2.4"/>
<path d="M824,124C836,123 847,123 857,123L859,160C850,160.5 840,161 828,161Z" fill="#647c80" opacity=".8"/>
<path d="M788,128L812,127L800,140Z" fill="#c9dcc8" opacity=".4"/>
<path d="M796,144C800,136 812,132 824,134C832,135 838,139 841,143L849,137L848,152L840,147C836,152 826,155 814,154C804,153 797,150 796,144Z" fill="#c9793a" stroke="${OUTL}" stroke-width="1.4" opacity=".9"/>
<path d="M800,141C805,136 812,134.5 820,135" fill="none" stroke="#f4c98a" stroke-width="1.6" opacity=".8"/>
<path d="M796,146C800,147 805,148 809,146M797,149C801,151 806,151 809,149" fill="none" stroke="${OUTL}" stroke-width="1.3"/>
<circle cx="806" cy="140.5" r="3.6" fill="#f1ead8" stroke="${OUTL}" stroke-width="1.1"/><circle cx="805.2" cy="141" r="1.3" fill="${OUTL}"/>
<path d="M801,136.5L810,138.5" stroke="${OUTL}" stroke-width="1.6"/>
<path d="M806,158C812,157 820,157 826,156.5M832,156.4C836,156.3 840,156 846,156" fill="none" stroke="#4c5f66" stroke-width="2" opacity=".7"/>
<path d="M859,160L846,160.6L857,148Z" fill="#a7b7ad" stroke="${OUTL}" stroke-width="1.4"/>
<path d="M846,160.6L857,148L859,160Z" fill="#2f2836" opacity=".6"/>
<path d="M786,124C808,123 834,121 856,122" stroke="#c9dcc8" stroke-width="1.3" opacity=".5"/>
<path d="M829,123C826,119 828,114 833,114.5C836,114.5 837,117 840,117.5L836,119.5C835,121.5 833,123 829,123Z" fill="${OUTL}"/>
<path d="M839.6,117.3L842.5,117.8L839.8,118.8Z" fill="#dcbe89"/>
</g>
`;

// ------------------------------------------------------------------ the near bank: lumpy, warm-dark, rocks, reeds
{
  const r = R(9), pts = [[-12, 190]];
  for (let x = -12; x <= 1052; x += 20 + r() * 16) pts.push([x, 183.5 + (r() - .5) * 3 - bump(x, 590, 1.5, 40) - bump(x, 160, 1.5, 60)]);
  pts.push([1052, 190]);
  const bank = curve(pts, 6);
  o += `<path d="${bank}" fill="url(#${N}b)"/>\n`;
  // warm lip along the top of the bank
  let lip = '';
  for (let x = 6; x < 1040; x += 50 + r() * 50) { const w = 14 + r() * 30; lip += `M${q(x)},${q(182.6 + r() * 1.4, 1)}q${q(w / 2)},-1.8 ${q(w)},0`; }
  o += `<path d="${lip}" fill="none" stroke="#a88f86" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>\n`;
  // rocks with a warm upper-left highlight
  let rock = '', rhl = '';
  for (const [x, w, h] of [[30, 10, 5], [128, 7, 4], [236, 12, 5.5], [338, 8, 4], [440, 6, 3], [622, 7, 3.5], [718, 11, 5], [866, 8, 4], [998, 10, 5]]) {
    rock += blobQ(x, 186 - h * .5, w, h, r, 6, .18);
    rhl += `M${q(x - w * .7, 1)},${q(186 - h * .5, 1)}q${q(w * .2, 1)},${q(-h * .8, 1)} ${q(w * .8, 1)},${q(-h * .9, 1)}`;
  }
  o += `<path d="${rock}" fill="#463a47" stroke="${OUTL}" stroke-width="1.2"/>\n<path d="${rhl}" fill="none" stroke="#b9a088" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>\n`;
  // reeds & tufts, every one leaning its own way
  let reeds = '';
  for (const x of [8, 14, 150, 156, 163, 226, 334, 430, 437, 540, 612, 660, 704, 710, 735, 862, 876, 1012, 1020]) {
    const h = 5 + r() * 9, l = (r() - .5) * 7;
    reeds += `M${x},187q${q(l * .3, 1)},${q(-h * .6, 1)} ${q(l, 1)},${q(-h, 1)}`;
  }
  o += `<path d="${reeds}" fill="none" stroke="#2f2836" stroke-width="1.6" stroke-linecap="round"/>\n`;
  // a couple of cattails
  o += `<path d="M157.5,176.5l-.6,4.5M709,174.5l.8,4.6M1015,175l-.5,4.5" stroke="#6b4a3f" stroke-width="2.6" stroke-linecap="round"/>\n`;
}
save('shore', o.replace(/\n{2,}/g, '\n'));
