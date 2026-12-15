const { R, n, P, sm, blob, cloud, save } = require('./lib.js');
const N = 'sky-gold-';
const r = R(11);
let o = '';
o += `<defs>
<linearGradient id="${N}sky" x1="0" y1="0" x2="0" y2="450" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#2a5a6b"/><stop offset=".11" stop-color="#3b7884"/><stop offset=".2" stop-color="#5f9c97"/>
<stop offset=".28" stop-color="#a9c8a2"/><stop offset=".345" stop-color="#f3d596"/><stop offset=".395" stop-color="#f4b26b"/>
<stop offset=".425" stop-color="#e98c4d"/><stop offset=".5" stop-color="#d9737a"/><stop offset="1" stop-color="#a8607a"/>
</linearGradient>
<radialGradient id="${N}glow" cx="700" cy="152" r="330" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".16" stop-color="#ffe6a6" stop-opacity=".75"/>
<stop offset=".42" stop-color="#ffd98a" stop-opacity=".3"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${N}sun" cx="690" cy="138" r="58" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#fffdf0"/><stop offset=".6" stop-color="#fff1c9"/><stop offset="1" stop-color="#ffd98a"/>
</radialGradient>
<radialGradient id="${N}ray" cx="700" cy="150" r="520" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#fff1c9" stop-opacity=".34"/><stop offset=".45" stop-color="#fff1c9" stop-opacity=".12"/><stop offset="1" stop-color="#fff1c9" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1040" height="450" fill="url(#${N}sky)"/>
`;
// painterly bands in the upper sky
const band = (cx, cy, rx, ry, fill, op, seed) => `<path d="${blob(cx, cy, rx, ry, R(seed), 10, 0.2)}" fill="${fill}" opacity="${op}"/>\n`;
o += band(160, 18, 330, 30, '#234d60', .5, 3);
o += band(880, 8, 300, 26, '#234d60', .45, 4);
o += band(500, 52, 420, 16, '#4a8a90', .35, 5);
o += band(230, 122, 330, 11, '#c9dcae', .35, 6);
o += band(860, 108, 260, 10, '#bcd6a8', .3, 7);
o += band(420, 150, 380, 9, '#ffe3a8', .45, 8);
// glow + rays
o += `<rect width="1040" height="450" fill="url(#${N}glow)"/>\n`;
o += `<g fill="url(#${N}ray)"><path d="M700,150L380,0L470,0Z"/><path d="M700,150L610,0L690,0Z"/><path d="M700,150L830,0L930,0Z"/><path d="M700,150L1040,40L1040,96Z"/><path d="M700,150L0,60L0,104Z"/><path d="M700,150L1040,150L1040,178Z"/></g>\n`;
// horizon streaks
const streak = (x, y, w, h, fill, op) => `<path d="M${P(x, y)}C${P(x + w * .25, y - h)} ${P(x + w * .7, y - h * 1.2)} ${P(x + w, y - h * .2)}C${P(x + w * .7, y + h * .7)} ${P(x + w * .3, y + h)} ${P(x, y)}Z" fill="${fill}" opacity="${op}"/>\n`;
o += streak(40, 168, 330, 5, '#d9737a', .55);
o += streak(250, 180, 260, 4, '#c8603f', .45);
o += streak(820, 172, 250, 5, '#d9737a', .5);
o += streak(-20, 150, 200, 4, '#e99a6a', .5);
o += streak(430, 142, 180, 3.5, '#f7c98c', .7);
// sun
o += `<path d="${blob(700, 150, 66, 60, R(21), 12, 0.035)}" fill="#fff1c9" opacity=".38"/>\n`;
o += `<path d="${blob(700, 150, 51, 46, R(22), 12, 0.03)}" fill="url(#${N}sun)"/>\n`;
o += `<path d="${blob(686, 134, 22, 16, R(23), 8, 0.12)}" fill="#fff" opacity=".55"/>\n`;
// clouds crossing the sun
o += streak(610, 164, 215, 5.5, '#c9606a', .8);
o += streak(626, 160, 150, 3, '#f4b06a', .85);
o += streak(690, 128, 120, 3, '#eb9a5a', .55);

function cl(x, y, w, h, seed, bumps) {
  const rr = R(seed), d = cloud(x, y, w, h, rr, bumps), id = N + 'c' + seed;
  // a darker back lobe peeking out behind, upper right
  let s = `<path d="${cloud(x + w * .3, y - h * .1, w * .78, h * .95, rr, Math.max(3, bumps - 2))}" fill="#b98a9c" opacity=".55"/>\n`;
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath>\n<g clip-path="url(#${id})">`;
  s += `<path d="${d}" fill="#fff3d2"/>`;
  s += `<path d="${d}" fill="#f3c9a4" transform="translate(${n(w * .022 + 3)},${n(h * .09 + 3)})"/>`;
  s += `<path d="${d}" fill="#d99f98" transform="translate(${n(w * .05 + 6)},${n(h * .26 + 5)})"/>`;
  s += `<path d="${d}" fill="#b9788c" opacity=".8" transform="translate(${n(w * .1 + 8)},${n(h * .46 + 6)})"/>`;
  // glowing underside
  s += `<path d="${blob(x + w * .46, y + h * 1.12, w * .5, h * .15, rr, 9, .2)}" fill="#f2a05a" opacity=".95"/>`;
  s += `<path d="${blob(x + w * .62, y + h * 1.12, w * .2, h * .09, rr, 7, .2)}" fill="#ffd98a" opacity=".85"/>`;
  s += `</g>\n`;
  return s;
}
o += cl(70, 44, 300, 78, 31, 6);
o += cl(770, 30, 230, 62, 32, 5);
o += cl(430, 84, 150, 40, 33, 4);
o += cl(905, 118, 120, 30, 34, 3);
o += cl(-30, 128, 130, 30, 35, 3);
// birds
const bird = (x, y, s, tilt = 0) => `<path d="M${P(x, y)}q${n(4 * s)},${n(-7 * s)} ${n(10 * s)},${n(-1 * s + tilt)}q${n(5 * s)},${n(-7 * s)} ${n(12 * s)},${n(-3 * s + tilt)}"/>`;
o += `<g fill="none" stroke="#4c2c39" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${bird(330, 150, 1)}${bird(362, 138, .8, 1)}${bird(302, 136, .7)}${bird(540, 58, 1.1, -1)}${bird(580, 70, .65)}</g>\n`;
save('sky-gold', o);
