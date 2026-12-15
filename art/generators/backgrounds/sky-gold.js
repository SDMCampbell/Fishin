// gold sunset sky: node art/generators/backgrounds/sky-gold.js
const { R, n, P, sm, blob, save } = require('./lib.js');
const { cumulus, streakD, wisp, band, wash, saveSky } = require('./sky-paint.js');
const N = 'sky-gold-';
const SX = 685, SY = 135; // sun centre (CSS bloom sits here)
let o = `<defs>
<linearGradient id="${N}sky" x1="0" y1="0" x2="0" y2="450" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#23505f"/><stop offset=".08" stop-color="#2f6873"/><stop offset=".17" stop-color="#4e8c8d"/>
<stop offset=".24" stop-color="#86b29c"/><stop offset=".29" stop-color="#cfd2a0"/><stop offset=".33" stop-color="#f6d79a"/>
<stop offset=".37" stop-color="#f7bd78"/><stop offset=".405" stop-color="#ee9a5c"/><stop offset=".43" stop-color="#e3826a"/>
<stop offset=".5" stop-color="#d9737a"/><stop offset="1" stop-color="#a8607a"/>
</linearGradient>
<radialGradient id="${N}glow" cx="${SX}" cy="${SY}" r="360" gradientUnits="userSpaceOnUse" gradientTransform="translate(0,${SY * .3}) scale(1,.7)">
<stop offset="0" stop-color="#fff6d8"/><stop offset=".12" stop-color="#ffe9a8" stop-opacity=".85"/>
<stop offset=".35" stop-color="#ffcf86" stop-opacity=".38"/><stop offset=".7" stop-color="#f7a76a" stop-opacity=".12"/><stop offset="1" stop-color="#f7a76a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${N}sun" cx="${SX - 10}" cy="${SY - 12}" r="56" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#fffef4"/><stop offset=".55" stop-color="#fff3cc"/><stop offset="1" stop-color="#ffd98a"/>
</radialGradient>
<radialGradient id="${N}ray" cx="${SX}" cy="${SY}" r="560" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#fff1c9" stop-opacity=".22"/><stop offset=".5" stop-color="#fff1c9" stop-opacity=".07"/><stop offset="1" stop-color="#fff1c9" stop-opacity="0"/>
</radialGradient>
${wash(N + 'wr', '#6b4a7a', 1, .6)}${wash(N + 'wl', '#6b4a7a', -1, .6)}${wash(N + 'wf', '#a8708e', 0, .5)}<clipPath id="${N}vb"><rect width="1040" height="450"/></clipPath>
</defs>
<g clip-path="url(#${N}vb)">
<rect width="1040" height="450" fill="url(#${N}sky)"/>
`;
// painterly brush bands across the upper sky
o += band(170, 14, 340, 26, '#1d4554', .55, 3);
o += band(880, 6, 300, 24, '#1d4554', .5, 4);
o += band(520, 46, 440, 13, '#3c7b84', .45, 5);
o += band(160, 74, 300, 9, '#5d9893', .45, 15);
o += band(250, 106, 330, 9, '#c4d3a6', .45, 6);
o += band(900, 100, 250, 8, '#bcd2a6', .4, 7);
o += band(470, 132, 360, 8, '#ffe3a8', .5, 8);
o += band(180, 162, 320, 8, '#f6b47a', .45, 9);
o += band(900, 160, 260, 7, '#f7c08a', .45, 10);
// sun glow + soft rays
o += `<rect width="1040" height="450" fill="url(#${N}glow)"/>\n`;
const ray = (a, w) => { const L = 1200, a1 = a - w, a2 = a + w; return `M${SX},${SY}L${P(SX + Math.cos(a1) * L, SY + Math.sin(a1) * L)}L${P(SX + Math.cos(a2) * L, SY + Math.sin(a2) * L)}Z`; };
o += `<path fill="url(#${N}ray)" d="${[[-2.62, .035], [-2.2, .05], [-1.75, .028], [-1.28, .045], [-.8, .03], [-.36, .04], [-3.02, .03]].map(([a, w]) => ray(a, w)).join('')}"/>\n`;

// far haze clouds + wisps at the horizon (smaller and hazier toward the horizon)
const rs = R(70);
const W = (x, y, w, h, fill, op, sag = 1.5) => `<path d="${wisp(x, y, w, h, rs, sag)}" fill="${fill}" opacity="${op}"/>\n`;
o += W(-30, 150, 260, 7, '#f7c49a', .55);
o += W(840, 140, 230, 6, '#fbd2a2', .55);
o += W(390, 146, 200, 5, '#ffe2b0', .6);
o += W(860, 166, 200, 6, '#f2a07a', .6);
o += W(-20, 172, 220, 6, '#ee9a78', .55);
o += W(900, 152, 150, 4, '#ffd2a0', .6);

// sun disc
o += `<path d="${blob(SX, SY, 62, 59, R(21), 12, .03)}" fill="#fff1c9" opacity=".35"/>\n`;
o += `<path d="${blob(SX, SY, 47, 45, R(22), 12, .025)}" fill="url(#${N}sun)"/>\n`;
o += `<path d="${blob(SX - 14, SY - 16, 17, 12, R(23), 8, .12)}" fill="#fff" opacity=".6"/>\n`;

// styles: warm cream-pink tops facing the sun, plum-mauve shade underneath
const thR = -.55, thL = -Math.PI + .55; // toward the sun, from left / right of it
const near = { th: thR, halo: '#ffe6bd', haloOp: .14, haloW: 3, sh: ['#c08ea6', '#7d5e8e'], fold: '#c4879a', mid: '#efb5a5', hi: '#ffe3c0', dab: '#fff6e0', wash: 'wr', under: '#f7a45e' };
const nearL = { ...near, th: thL, wash: 'wl' };
const far = { th: -1.3, sh: ['#d4a0a8', '#a97c9c'], halo: 0, fold: '#cf98a4', mid: '#f0bca8', hi: '#fcdcbc', wash: 'wf', under: '#f8b26c', underOp: .75 };
const C = (c, s) => cumulus(N, c, s);
// horizon clouds: low, flat and hazy
o += C({ x: 230, y: 170, w: 150, h: 26, seed: 81, nl: 6, towers: 1, knobs: 1, op: .72 }, far);
o += C({ x: 540, y: 178, w: 110, h: 20, seed: 82, nl: 5, towers: 1, knobs: 1, op: .65 }, far);
// clouds crossing the sun
o += `<path d="${streakD(590, 158, 230, 5.5)}" fill="#d76a6c" opacity=".75"/>\n<path d="${streakD(612, 154, 150, 3)}" fill="#f8b46e" opacity=".9"/>\n<path d="${streakD(700, 124, 110, 2.6)}" fill="#f1a066" opacity=".5"/>\n`;
// mid clouds
o += C({ x: 400, y: 122, w: 170, h: 46, seed: 91, nl: 7, towers: 2, op: .9, noHalo: 1 }, near);
o += C({ x: 790, y: 112, w: 150, h: 40, seed: 92, nl: 6, towers: 2, op: .88, noHalo: 1 }, nearL);
// big masses up top
o += C({ x: 20, y: 100, w: 340, h: 92, seed: 101, nl: 11, towers: 4, knobs: 4, rims: 4 }, near);
o += C({ x: 830, y: 70, w: 250, h: 70, seed: 102, nl: 9, towers: 3 }, nearL);
o += C({ x: 300, y: 56, w: 200, h: 46, seed: 103, nl: 8, towers: 2, op: .95 }, near);

// fish-skeleton cloud drifting by (wispy cream strokes)
{
  const fx = 520, fy = 30;
  let d = `M${fx},${fy}C${fx + 40},${fy - 6} ${fx + 80},${fy + 4} ${fx + 120},${fy}`; // spine
  for (let i = 0; i < 6; i++) { const x = fx + 22 + i * 15, h = 14 - Math.abs(i - 2) * 2.2; d += `M${n(x)},${n(fy - h)}Q${n(x - 5)},${fy} ${n(x)},${n(fy + h)}`; }
  const head = `M${fx + 2},${fy - 1}C${fx - 4},${fy - 17} ${fx - 27},${fy - 15} ${fx - 27},${fy + 1}C${fx - 27},${fy + 12} ${fx - 12},${fy + 17} ${fx + 2},${fy + 4}Z`;
  const tail = `M${fx + 120},${fy}L${fx + 137},${fy - 14}M${fx + 120},${fy}L${fx + 137},${fy + 13}`;
  o += `<g opacity=".55"><g fill="none" stroke-linecap="round" opacity=".9"><g stroke="#c98fa2" transform="translate(1.5,3)"><path d="${d}" stroke-width="4.5"/><path d="${tail}" stroke-width="5"/></g>` +
    `<g stroke="#fff1d6"><path d="${d}" stroke-width="4"/><path d="${tail}" stroke-width="4.5"/></g></g>\n` +
    `<path d="${head}" fill="#c98fa2" opacity=".9" transform="translate(1.5,3)"/><path d="${head}" fill="#fff4dc"/>` +
    `<circle cx="${fx - 14}" cy="${fy - 3}" r="4" fill="#6f9e95"/><path d="M${fx - 24},${fy + 5}L${fx - 18},${fy + 4}L${fx - 21},${fy + 8}" fill="#7aa9a0"/></g>\n`;
}

// birds, one of them dropping a little present
const bird = (x, y, s, tilt = 0) => `<path d="M${P(x, y)}q${n(4 * s)},${n(-7 * s)} ${n(10 * s)},${n(-1 * s + tilt)}q${n(5 * s)},${n(-7 * s)} ${n(12 * s)},${n(-3 * s + tilt)}"/>`;
o += `<g fill="none" stroke="#4c2c39" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${bird(560, 98, .8, 1)}${bird(588, 86, .6)}${bird(232, 128, .7)}${bird(980, 126, .6, 1)}</g>\n`;
{
  // the gull: chunky body, wings up, little beak, splat falling
  const gx = 610, gy = 70;
  o += `<g stroke="#4c2c39" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M${gx - 30},${gy - 14}C${gx - 20},${gy - 22} ${gx - 8},${gy - 12} ${gx - 2},${gy - 2}C${gx + 6},${gy - 14} ${gx + 20},${gy - 24} ${gx + 32},${gy - 16}C${gx + 22},${gy - 12} ${gx + 12},${gy - 4} ${gx + 8},${gy + 3}Z" fill="#5a3a4c"/>` +
    `<path d="M${gx - 14},${gy + 2}C${gx - 8},${gy - 5} ${gx + 10},${gy - 5} ${gx + 16},${gy}C${gx + 20},${gy + 1} ${gx + 24},${gy - 1} ${gx + 27},${gy + 1}C${gx + 23},${gy + 3} ${gx + 20},${gy + 5} ${gx + 15},${gy + 6}C${gx + 6},${gy + 10} ${gx - 6},${gy + 9} ${gx - 14},${gy + 2}Z" fill="#6b4a5a"/></g>` +
    `<path d="M${gx + 22},${gy + 1}L${gx + 30},${gy + 3}L${gx + 22},${gy + 4}Z" fill="#e0934a"/><circle cx="${gx + 18}" cy="${gy - .5}" r="1.3" fill="#fff1c9"/>` +
    `<path d="M${gx - 10},${gy + 9}c-1,4 -3,6 -1,9c2,2 4,0 3,-3c0,-2 -1,-4 -2,-6Z" fill="#f1ead8" stroke="#4c2c39" stroke-width="1.2"/>` +
    `<path d="M${gx - 14},${gy + 24}c-1,7 -1,11 2,13c3.6,2.2 6.4,-1.4 5,-5.3c-1.1,-3.3 -3.6,-5 -7,-7.7Z" fill="#f1ead8" stroke="#4c2c39" stroke-width="1.5"/>` +
    `<path d="M${gx - 20},${gy + 22}l-1.5,8M${gx - 3},${gy + 23}l1.5,7" stroke="#fff1c9" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>\n`;
}
o += '</g>';
saveSky('sky-gold', o);
