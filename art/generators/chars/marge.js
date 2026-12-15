// Generator for src/art/chars/marge.svg — Marge, who runs the lakeside bait shack.
// Head-and-shoulders bust facing slightly right: big grey-blonde curls with a pencil
// stuck in them, cigarette behind the ear, bobber earring, half-moon reading glasses on a
// beaded chain, one cocked eyebrow, lipstick smirk (smudge on a tooth), CB handset held
// to her mouth with a coiled cord, teal fishing vest with lures over red flannel,
// anchor tattoo on the forearm.
// Usage: node art/generators/chars/marge.js   (writes src/art/chars/marge.svg)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const N = 'marge-';
const O = '#2c222b';
const r1 = (n) => Math.round(n * 10) / 10;

// deterministic jitter
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// bumpy closed/open outline: quadratic bumps between points, bulging away from c
function bumps(pts, c, bulge, closed = true, startWithM = true) {
  let d = startWithM ? `M${r1(pts[0][0])},${r1(pts[0][1])}` : '';
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    let nx = mx - c[0], ny = my - c[1];
    const nl = Math.hypot(nx, ny) || 1;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const b = bulge * len * (0.8 + rnd() * 0.5);
    d += `Q${r1(mx + (nx / nl) * b)},${r1(my + (ny / nl) * b)} ${r1(q[0])},${r1(q[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

// ---------- hair back blob ----------
const HC = [142, 94];
const hairPts = [];
for (let i = 0; i < 20; i++) {
  const a = (i / 20) * Math.PI * 2 + 0.1;
  const j = 1 + (rnd() - 0.5) * 0.08;
  hairPts.push([HC[0] + Math.cos(a) * 100 * j, HC[1] + Math.sin(a) * 80 * j]);
}
const HAIR = bumps(hairPts, HC, 0.42);

// ---------- face ----------
const FACE = 'M100,92 C122,70 192,68 210,96 C222,116 224,148 216,174 C212,190 204,200 196,206 C192,216 180,222 166,222 C150,226 132,222 122,214 C106,214 94,204 91,188 C86,172 88,160 90,150 C89,126 92,104 100,92Z';

// ---------- fringe over forehead ----------
const fringeBottom = [[222,104],[210,94],[194,90],[176,86],[158,88],[140,80],[120,84],[104,92],[96,104],[92,116]];
const FRINGE = 'M88,120 C70,96 100,52 150,48 C196,46 230,66 226,106 ' +
  bumps(fringeBottom, [150, 30], 0.45, false, false).replace(/^Q/, 'L222,104Q') + 'Z';

// ---------- coiled cord ----------
function coil(S, E, loops, R, bow) {
  const dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, px = -uy, py = ux;
  const steps = loops * 10;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, w = t * loops * Math.PI * 2;
    const along = t * L - 4.2 * Math.sin(w);
    const side = R * Math.cos(w) + bow * Math.sin(Math.PI * t);
    const x = S[0] + ux * along + px * side, y = S[1] + uy * along + py * side;
    d += (i ? 'L' : 'M') + r1(x) + ',' + r1(y);
  }
  return d;
}
// mic transform: translate(226,176) rotate(-15)
const MT = { x: 226, y: 176, a: (-15 * Math.PI) / 180 };
const toWorld = (x, y) => [MT.x + x * Math.cos(MT.a) - y * Math.sin(MT.a), MT.y + x * Math.sin(MT.a) + y * Math.cos(MT.a)];
const micBottom = toWorld(0, 38);
const CORD = coil([micBottom[0] - 2, micBottom[1] + 2], [196, 312], 9, 6.5, -16);

// ---------- torso ----------
const TORSO = 'M4,310 C6,270 24,244 62,233 C88,226 108,220 124,212 L192,212 C214,220 240,226 262,238 C284,252 296,280 298,310Z';
const VEST_L = 'M4,310 C6,270 24,244 62,233 C86,227 104,222 116,220 C122,248 128,280 138,310Z';
const VEST_R = 'M198,220 C222,226 244,230 262,240 C284,254 296,280 298,310 L186,310 C190,282 194,250 198,220Z';
const ARM = 'M240,204 C248,240 258,276 264,310 L310,310 L310,262 C296,244 284,222 276,192Z';
const HAND = 'M6,-6 C14,-12 30,-10 36,0 C42,12 40,30 30,40 C22,46 10,44 6,36Z';

let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
<defs>
<linearGradient id="${N}skin" x1=".1" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#f2b06c"/><stop offset=".45" stop-color="#e0934a"/><stop offset=".8" stop-color="#c9793a"/><stop offset="1" stop-color="#a8606a"/></linearGradient>
<linearGradient id="${N}hair" x1=".1" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#f6ecd2"/><stop offset=".5" stop-color="#d9c79c"/><stop offset="1" stop-color="#a8977e"/></linearGradient>
<linearGradient id="${N}vest" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#92b6a4"/><stop offset=".5" stop-color="#6f9e95"/><stop offset="1" stop-color="#4a8a90"/></linearGradient>
<linearGradient id="${N}flan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d85a48"/><stop offset="1" stop-color="#a83a38"/></linearGradient>
<linearGradient id="${N}mic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a6470"/><stop offset=".6" stop-color="#33515a"/><stop offset="1" stop-color="#2c3643"/></linearGradient>
<clipPath id="${N}fc"><path d="${FACE}"/></clipPath>
<clipPath id="${N}hc"><path d="${HAIR}"/></clipPath>
<clipPath id="${N}tc"><path d="${TORSO}"/></clipPath>
<clipPath id="${N}ac"><path d="${ARM}"/></clipPath>
</defs>
<g stroke="${O}" stroke-linejoin="round" stroke-linecap="round">
`;

// ===== hair back =====
o += `<path d="${HAIR}" fill="url(#${N}hair)" stroke-width="5"/>
<g clip-path="url(#${N}hc)" stroke="none">
<path d="M150,40 C220,40 260,90 250,150 C240,190 200,200 180,190 C230,150 230,80 150,40Z" fill="#6b4a7a" opacity=".35"/>
<path d="M40,130 C60,170 90,180 110,176 L60,190Z" fill="#6b4a7a" opacity=".35"/>
<ellipse cx="96" cy="42" rx="40" ry="22" fill="#fff1c9" opacity=".55" transform="rotate(-20 96 42)"/>
</g>
`;
// curl swirls on the back hair
const carc = (x, y, r, col, w) => `<path d="M${r1(x - r)},${r1(y - r * 0.2)}C${r1(x - r)},${r1(y + r)} ${r1(x + r)},${r1(y + r)} ${r1(x + r * 0.8)},${r1(y - r * 0.3)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const curl = (x, y, r, col, w) => `<path d="M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r)} 0 1 1 ${r1(r)},${r1(r)}a${r1(r * 0.5)},${r1(r * 0.5)} 0 0 1 ${r1(-r * 0.5)},${r1(-r * 0.5)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const backCurls = [[66,74,9],[60,116,8],[96,30,8],[150,22,7],[230,60,8],[240,108,7],[66,154,7],[226,148,6]];
for (const [x, y, r] of backCurls) o += carc(x, y, r, '#9c8670', 2.6);
for (const [x, y, r] of backCurls.slice(0, 4)) o += carc(x - 3, y - 3, r * 0.6, '#fff1c9', 1.8);

// ===== torso =====
o += `<path d="${TORSO}" fill="url(#${N}flan)" stroke-width="5"/>
<g clip-path="url(#${N}tc)" stroke="none">
<path d="M130,212 V310 M152,212 V310 M174,212 V310 M196,212 V310 M112,240 H210 M112,262 H210 M112,284 H210" stroke="#7a2a30" stroke-width="7" opacity=".55"/>
<path d="M141,212 V310 M163,212 V310 M185,212 V310 M112,251 H210 M112,273 H210" stroke="#f1ead8" stroke-width="1.5" opacity=".4"/>
</g>
`;
// neck
o += `<path d="M124,196 C126,214 124,228 120,236 C136,250 176,252 196,232 C190,220 188,206 190,192Z" fill="#c9793a" stroke-width="4"/>
<path d="M126,206 C140,236 170,240 192,214 L196,232 C176,252 136,250 120,236Z" fill="#794b46" opacity=".55" stroke="none"/>
<path d="M134,228 C146,236 168,236 180,228 M140,238 C150,242 164,242 172,238" fill="none" stroke="#794b46" stroke-width="2.2"/>
`;
// shirt collar points
o += `<path d="M124,212 C118,226 110,238 104,246 C120,246 136,242 146,236 C136,230 128,222 124,212Z" fill="url(#${N}flan)" stroke-width="3.5"/>
<path d="M192,210 C198,224 206,236 212,244 C196,246 180,242 170,236 C180,230 188,222 192,210Z" fill="#a83a38" stroke-width="3.5"/>
<circle cx="158" cy="262" r="3.2" fill="#f1ead8" stroke-width="2"/><circle cx="161" cy="288" r="3.2" fill="#f1ead8" stroke-width="2"/>
`;
// vest panels
o += `<path d="${VEST_L}" fill="url(#${N}vest)" stroke-width="5"/>
<path d="${VEST_R}" fill="url(#${N}vest)" stroke-width="5"/>
<g stroke="none">
<path d="M20,268 C34,246 60,236 90,230 C60,244 40,256 30,276Z" fill="#fff1c9" opacity=".35"/>
<path d="M118,236 C124,264 128,288 136,310 L120,310 C116,286 114,262 118,236Z" fill="#33515a" opacity=".5"/>
<path d="M200,236 C196,262 192,288 190,310 L212,310 C208,286 206,260 200,236Z" fill="#33515a" opacity=".5"/>
</g>
<path d="M112,226 C118,252 124,282 132,308" fill="none" stroke="#33515a" stroke-width="1.6" stroke-dasharray="4 4"/>
<path d="M36,262 C54,256 80,254 100,258 L102,278 C82,274 56,276 38,282Z" fill="#6f9e95" stroke-width="3.5"/>
<path d="M38,282 L36,306 M102,278 L106,306" fill="none" stroke-width="3"/>
<path d="M42,266 C58,262 78,261 96,263" fill="none" stroke="#92b6a4" stroke-width="2"/>
<circle cx="70" cy="272" r="3" fill="#dcbe89" stroke-width="1.8"/>
`;
// lures pinned on the vest: red/white bobber + orange spoon with treble hook
o += `<path d="M60,238 L62,247" fill="none" stroke-width="2"/>
<circle cx="64" cy="255" r="9" fill="#f1ead8" stroke-width="3"/>
<path d="M55.2,253.2 A9,9 0 0 1 72.8,256.8 Z" fill="#c8483c" stroke="none"/>
<path d="M55,255 H73" fill="none" stroke-width="2"/>
<circle cx="60" cy="251" r="2" fill="#fff1c9" stroke="none"/>
<path d="M84,236 C92,232 100,236 100,246 C100,256 92,262 86,258 C80,252 78,242 84,236Z" fill="#e0934a" stroke-width="3"/>
<path d="M86,240 C90,238 94,240 95,244" fill="none" stroke="#fff1c9" stroke-width="2"/>
<circle cx="90" cy="250" r="2.2" fill="#c8483c" stroke="none"/>
<path d="M88,259 L89,266 M89,266 c-4,2 -6,-2 -4,-4 M89,266 c4,2 6,-2 4,-4" fill="none" stroke-width="1.8"/>
`;

// ===== face =====
o += `<path d="${FACE}" fill="url(#${N}skin)" stroke-width="5.5"/>
<g clip-path="url(#${N}fc)" stroke="none">
<path d="M222,100 C226,150 214,196 186,214 C150,232 110,218 96,196 C130,214 176,214 196,186 C210,166 214,130 222,100Z" fill="#6b4a7a" opacity=".38"/>
<path d="M210,110 C218,140 216,170 204,188 C212,160 212,136 206,116Z" fill="#3f6d75" opacity=".3"/>
<ellipse cx="124" cy="104" rx="22" ry="12" fill="#fff1c9" opacity=".4" transform="rotate(-15 124 104)"/>
<ellipse cx="112" cy="158" rx="16" ry="12" fill="#d9737a" opacity=".45"/>
<ellipse cx="200" cy="160" rx="10" ry="8" fill="#d9737a" opacity=".4"/>
<ellipse cx="110" cy="150" rx="8" ry="5" fill="#ffd98a" opacity=".5"/>
<path d="M98,196 C108,210 128,218 146,216 C130,210 112,204 98,196Z" fill="#794b46" opacity=".45"/>
<path d="M122,134 C130,142 144,142 152,134 C148,146 128,148 122,134Z M172,128 C180,134 192,134 200,128 C196,138 178,138 172,128Z" fill="#a8607a" opacity=".45"/>
</g>
`;
// ===== ear + cigarette + bobber earring =====
o += `<path d="M96,130 C84,120 70,126 72,144 C74,160 84,172 96,168 C92,156 92,142 96,130Z" fill="#e0934a" stroke-width="4"/>
<path d="M74,148 C76,160 84,168 92,168 C86,162 82,154 80,146Z" fill="#794b46" opacity=".4" stroke="none"/>
<path d="M90,136 C80,132 76,142 79,151 C81,157 86,160 90,157 C88,150 88,142 90,136Z" fill="#c9793a" stroke="#794b46" stroke-width="2.4"/>
<path d="M78,134 C76,140 76,146 77,150" fill="none" stroke="#fff1c9" stroke-width="2" opacity=".6"/>
<path d="M86,168 L84,178" fill="none" stroke-width="1.8"/>
<circle cx="84" cy="185" r="6.5" fill="#f1ead8" stroke-width="2.6"/>
<path d="M77.6,184 A6.5,6.5 0 0 1 90.4,184.8Z" fill="#c8483c" stroke="none"/>
<circle cx="81" cy="181" r="1.6" fill="#fff1c9" stroke="none"/>
`;

// sun-weathered speckles
for (const [x, y, r] of [[118,170,1.6],[126,176,1.2],[108,180,1.4],[194,108,1.3],[130,98,1.2],[150,104,1],[204,140,1.2]])
  o += `<circle cx="${x}" cy="${y}" r="${r}" fill="#986951" stroke="none" opacity=".8"/>`;

// wrinkles: forehead, crow's feet, laugh lines
o += `<path d="M130,82 C140,78 150,79 160,84 M168,94 C178,92 190,94 198,98 M120,108 C122,104 124,102 128,100" fill="none" stroke="#986951" stroke-width="2.2"/>
<path d="M112,124 l-8,-3 M112,129 l-9,2 M206,118 l6,-3 M207,124 l6,1" fill="none" stroke="#794b46" stroke-width="2"/>
<path d="M154,158 C146,170 144,180 146,190 M200,170 C204,176 204,182 202,186" fill="none" stroke="#794b46" stroke-width="2.6"/>
`;

// ===== eyes =====
// near eye (bigger, wide, under the cocked brow)
o += `<ellipse cx="136" cy="124" rx="13" ry="10.5" fill="#f1ead8" stroke-width="3.2"/>
<circle cx="141" cy="125" r="5.4" fill="#4a8a90" stroke-width="1.6"/>
<circle cx="141.6" cy="125.4" r="2.6" fill="${O}" stroke="none"/>
<circle cx="139.4" cy="123" r="1.4" fill="#fff" stroke="none"/>
<path d="M122,122 C128,113 144,112 150,121 C142,117 130,117 122,122Z" fill="#c9793a" stroke-width="2.6"/>
<path d="M124,137 C130,142 142,142 148,137" fill="none" stroke="#794b46" stroke-width="2.2"/>
<path d="M127,131 l-3,2 M131,133 l-1,3" fill="none" stroke="#c8483c" stroke-width="1" opacity=".7"/>
`;
// far eye (squinting)
o += `<path d="M174,122 C180,116 194,116 200,122 C194,128 180,128 174,122Z" fill="#f1ead8" stroke-width="3"/>
<circle cx="190" cy="122" r="4" fill="#4a8a90" stroke="none"/>
<circle cx="190.4" cy="122.4" r="2" fill="${O}" stroke="none"/>
<path d="M172,121 C180,112 194,112 202,121 C194,118 180,118 172,121Z" fill="#c9793a" stroke-width="2.6"/>
<path d="M174,130 C182,134 192,134 198,130" fill="none" stroke="#794b46" stroke-width="2"/>
`;
// brows: near one cocked way up, far one low and suspicious
o += `<path d="M114,110 C116,92 132,80 154,90 C158,94 156,99 150,98 C138,92 128,98 124,110 C122,116 114,116 114,110Z" fill="#a8977e" stroke-width="3.2"/>
<path d="M122,100 C128,92 140,88 150,92" fill="none" stroke="#f1ead8" stroke-width="1.8" opacity=".7"/>
<path d="M166,114 C176,104 196,102 210,108 C212,113 209,116 204,115 C192,111 180,114 172,119 C166,122 163,117 166,114Z" fill="#a8977e" stroke-width="3.2"/>
`;

// ===== nose (big sunburnt bulb) =====
o += `<path d="M164,124 C168,134 176,140 188,142 C206,144 212,160 202,168 C196,172 188,170 184,166 C178,172 166,170 164,162 C162,154 168,150 174,148" fill="#e8a060" stroke-width="3.5"/>
<ellipse cx="194" cy="154" rx="9" ry="7" fill="#d9737a" opacity=".6" stroke="none"/>
<ellipse cx="190" cy="150" rx="4" ry="2.6" fill="#fff1c9" opacity=".8" stroke="none"/>
<path d="M184,166 C186,162 190,160 192,162" fill="none" stroke-width="2.4"/>
`;

// ===== half-moon reading glasses on a beaded chain =====
o += `<path d="M100,140 C112,142 120,143 124,144" fill="none" stroke-width="2.6"/>
<path d="M124,143 H156 C156,156 148,162 140,162 C130,162 124,156 124,143Z" fill="#fff1c9" fill-opacity=".22" stroke-width="3.4"/>
<path d="M174,141 H202 C202,152 196,158 188,158 C180,158 174,152 174,141Z" fill="#fff1c9" fill-opacity=".22" stroke-width="3.2"/>
<path d="M156,145 C162,140 168,140 174,143" fill="none" stroke-width="3"/>
<path d="M202,142 L214,138" fill="none" stroke-width="2.6"/>
<path d="M130,148 L136,148 M179,146 L184,146" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>
<path d="M124,143 H156 M174,141 H202" fill="none" stroke="#d9737a" stroke-width="1.4"/>
`;
const CHAIN = 'M100,141 C94,160 98,190 108,214 C114,226 120,232 126,236';
o += `<path d="${CHAIN}" fill="none" stroke="${O}" stroke-width="4.2" stroke-dasharray="0 5.5"/>
<path d="${CHAIN}" fill="none" stroke="#d9737a" stroke-width="2.4" stroke-dasharray="0 11"/>
<path d="${CHAIN}" fill="none" stroke="#92b6a4" stroke-width="2.4" stroke-dasharray="0 11" stroke-dashoffset="5.5"/>
`;

// ===== mouth: lopsided lipstick smirk, talking into the mic =====
o += `<path d="M146,188 C158,190 170,188 182,184 C188,182 194,178 198,172 C200,180 196,190 186,196 C174,204 156,202 146,188Z" fill="#a8607a" stroke-width="3.4"/>
<path d="M170,190 C178,188 186,184 194,178 C194,184 190,190 182,192 C176,194 172,193 170,190Z" fill="#4c2c39" stroke="none"/>
<path d="M180,186 L188,182 L189,188 L182,190Z" fill="#f1ead8" stroke-width="1.6"/>
<path d="M183,186 l4,-2" fill="none" stroke="#d9737a" stroke-width="2"/>
<path d="M150,190 C160,198 174,200 184,196" fill="none" stroke="#c98a8f" stroke-width="3" opacity=".8"/>
<path d="M144,186 C150,180 158,182 164,184 C172,180 184,176 198,171 C190,182 176,188 164,188 C156,190 150,190 144,186Z" fill="#c8483c" stroke-width="3"/>
<path d="M141,183 C143,188 146,190 149,190" fill="none" stroke="#794b46" stroke-width="2.4"/>
<path d="M156,176 l-1,5 M164,176 l0,5 M152,198 l-2,4" fill="none" stroke="#986951" stroke-width="1.6"/>
`;
// chin, mole with a hair
o += `<path d="M150,210 C160,214 172,213 180,208" fill="none" stroke="#794b46" stroke-width="2.4"/>
<circle cx="136" cy="200" r="2.6" fill="#794b46" stroke="none"/>
<path d="M136,200 c-2,-5 -6,-6 -8,-4" fill="none" stroke-width="1.2"/>
`;

// ===== fringe (front curls) =====
o += `<path d="${FRINGE}" fill="url(#${N}hair)" stroke-width="5"/>
<path d="M90,120 C88,90 110,64 140,58 C110,70 98,94 96,118Z" fill="#fff1c9" opacity=".6" stroke="none"/>
<path d="M200,64 C222,72 230,96 222,104 C216,90 210,76 200,64Z" fill="#6b4a7a" opacity=".35" stroke="none"/>
`;
const frontCurls = [[116,72,7],[146,66,7],[176,70,7],[204,82,6],[98,104,6],[132,54,5]];
for (const [x, y, r] of frontCurls) o += carc(x, y, r, '#9c8670', 2.4);
for (const [x, y, r] of frontCurls.slice(0, 3)) o += carc(x - 2, y - 3, r * 0.55, '#fff1c9', 1.6);

o += `<path d="M56,128 L96,116 L98,123 L58,135Z" fill="#f1ead8" stroke-width="2.8"/>
<path d="M56,128 L68,124 L70,131 L58,135Z" fill="#e0934a" stroke-width="2.2"/>
<path d="M72,123 L94,117" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>
`;
// ===== pencil stuck in the hair =====
o += `<g transform="rotate(-30 228 40)">
<path d="M196,34 H246 V46 H196Z" fill="#ffd98a" stroke-width="3"/>
<path d="M196,42 H246 V46 H196Z" fill="#e0934a" stroke="none"/>
<path d="M246,34 H252 V46 H246Z" fill="#bfa878" stroke-width="2.6"/>
<path d="M252,34 H258 C262,34 262,46 258,46 H252Z" fill="#d9737a" stroke-width="2.6"/>
<path d="M200,37 H240" fill="none" stroke="#fff1c9" stroke-width="1.6"/>
</g>
<path d="M180,60 C176,50 184,42 192,46 C196,38 208,40 208,50 C214,54 210,64 200,62 C196,68 184,68 180,60Z" fill="#e8dcb8" stroke-width="3"/>
<path d="M186,58 C188,62 196,62 198,58" fill="none" stroke="#9c8670" stroke-width="2"/>
`;

// ===== forearm with anchor tattoo + rolled sleeve =====
o += `<path d="${ARM}" fill="url(#${N}skin)" stroke-width="5"/>
<g clip-path="url(#${N}ac)" stroke="none">
<path d="M276,192 C286,230 300,256 310,266 L310,310 L292,310 C286,270 280,230 268,196Z" fill="#6b4a7a" opacity=".35"/>
<path d="M246,210 C252,240 258,262 262,280 L268,280 C262,256 256,232 252,206Z" fill="#fff1c9" opacity=".35"/>
</g>
<g transform="rotate(-22 266 246)" fill="none" stroke="#3f6d75" stroke-width="2.8">
<path d="M266,230 V262 M258,236 H274 M254,252 C256,262 262,264 266,264 C270,264 276,262 278,252 M252,254 l3,-4 l3,4 M276,254 l3,-4 l3,4"/>
<circle cx="266" cy="226" r="3.4"/>
</g>
<path d="M258,290 C272,282 290,276 306,274 L310,298 C292,300 276,306 264,312Z" fill="url(#${N}flan)" stroke-width="4"/>
<path d="M262,300 C276,294 292,290 308,288" fill="none" stroke="#7a2a30" stroke-width="3"/>
`;

// ===== CB handset + hand =====
o += `<path d="${CORD}" fill="none" stroke="${O}" stroke-width="6.5"/>
<path d="${CORD}" fill="none" stroke="#33515a" stroke-width="3"/>
<path d="${CORD}" fill="none" stroke="#6f9e95" stroke-width="1" opacity=".6"/>
<g transform="translate(${MT.x} ${MT.y}) rotate(-15)">
<path d="M-20,-30 C-20,-42 20,-42 20,-30 V30 C20,40 -20,40 -20,30Z" fill="url(#${N}mic)" stroke-width="4.5"/>
<path d="M-6,38 h12 v6 h-12Z" fill="#2c3643" stroke-width="2.4"/>
<path d="M-12,-30 H12 M-13,-23 H13 M-13,-16 H13 M-13,-9 H13" fill="none" stroke="#1e2530" stroke-width="3"/>
<path d="M-14,-34 C-10,-38 -2,-38 4,-37" fill="none" stroke="#92b6a4" stroke-width="2.2" opacity=".8"/>
<path d="M-17,-28 V-2" fill="none" stroke="#6f9e95" stroke-width="1.8" opacity=".7"/>
<path d="M20,-24 h5 a2,2 0 0 1 2,2 v14 a2,2 0 0 1 -2,2 h-5Z" fill="#c8483c" stroke-width="2.4"/>
<path d="${HAND}" fill="url(#${N}skin)" stroke-width="4"/>
<path d="M-24,0 C-24,-6 30,-6 30,0 C30,6 -24,6 -24,0Z M-26,11 C-26,5 30,5 30,11 C30,17 -26,17 -26,11Z M-24,22 C-24,16 30,16 30,22 C30,28 -24,28 -24,22Z M-20,32 C-20,27 28,27 28,32 C28,37 -20,37 -20,32Z" fill="#e0934a" stroke-width="3.4"/>
<path d="M-24,-1.5 h6 M-26,9.5 h6 M-24,20.5 h6 M-20,30.5 h6" fill="none" stroke="#d9737a" stroke-width="4.5"/>
<path d="M-18,-3 C-8,-4 6,-4 14,-3 M-20,8 C-8,7 6,7 14,8" fill="none" stroke="#fff1c9" stroke-width="1.6" opacity=".7"/>
<path d="M22,-12 C30,-20 40,-14 36,-4 C34,2 28,4 24,2Z" fill="#e0934a" stroke-width="3.4"/>
</g>
`;

o += `</g>
</svg>
`;

const out = path.resolve(__dirname, '../../../src/art/chars/marge.svg');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, o.replace(/\n+/g, '\n'));
console.log('wrote', out, o.length, 'bytes');
