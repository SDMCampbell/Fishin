// dusk + toxic night skies: node art/generators/backgrounds/sky-night.js
const { R, n, P, sm, blob } = require('./lib.js');
const { cumulus, streakD, wisp, band, wash, stars, saveSky } = require('./sky-paint.js');
const BAT = 'M-16,-5C-12,-9 -6,-8 -3,-4L-2.6,-8L-1,-4.6L1,-4.6L2.6,-8L3,-4C6,-8 12,-9 16,-5C13,-4 12,-2 12,1C10,-1 8,-1 6.5,1.5C5,0 3.5,.5 2.5,3L0,6L-2.5,3C-3.5,.5 -5,0 -6.5,1.5C-8,-1 -10,-1 -12,1C-12,-2 -13,-4 -16,-5Z';
// light angle from a cloud's upper middle toward a point
const toward = (c, mx, my) => Math.atan2(my - (c.y - c.h * .6), mx - (c.x + c.w * .5));
// crescent between circle (cx,cy,r) and a cut-out circle (kx,ky,kr)
function crescent(cx, cy, r, kx, ky, kr) {
  const dx = kx - cx, dy = ky - cy, d = Math.hypot(dx, dy);
  const a = (r * r - kr * kr + d * d) / (2 * d), h = Math.sqrt(r * r - a * a);
  const mx = cx + dx * a / d, my = cy + dy * a / d;
  const p1 = [mx + h * dy / d, my - h * dx / d], p2 = [mx - h * dy / d, my + h * dx / d];
  return `M${P(...p1)}A${r} ${r} 0 1 0 ${P(...p2)}A${kr} ${kr} 0 0 1 ${P(...p1)}Z`;
}

// ---------------- DUSK ----------------
{
  const N = 'sky-dusk-', MX = 771, MY = 58, OX = MX + 5, OY = MY - 4; // OX,OY: centre of the moon's full disc
  let o = `<defs>
<linearGradient id="${N}sky" x1="0" y1="0" x2="0" y2="450" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#172238"/><stop offset=".1" stop-color="#22294a"/><stop offset=".2" stop-color="#3a325f"/>
<stop offset=".28" stop-color="#5b3f74"/><stop offset=".35" stop-color="#83467c"/><stop offset=".395" stop-color="#b85a7c"/>
<stop offset=".425" stop-color="#e08a74"/><stop offset=".45" stop-color="#c8687a"/><stop offset=".55" stop-color="#6b4a7a"/><stop offset="1" stop-color="#33293a"/>
</linearGradient>
<radialGradient id="${N}mg" cx="${MX}" cy="${MY}" r="150" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#f1ead8" stop-opacity=".45"/><stop offset=".3" stop-color="#c7a6d6" stop-opacity=".2"/><stop offset="1" stop-color="#c7a6d6" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${N}hg" cx="430" cy="196" r="460" gradientUnits="userSpaceOnUse" gradientTransform="translate(0,152) scale(1,.22)">
<stop offset="0" stop-color="#ffc98a" stop-opacity=".75"/><stop offset=".5" stop-color="#f08a78" stop-opacity=".28"/><stop offset="1" stop-color="#f08a78" stop-opacity="0"/>
</radialGradient>
${wash(N + 'wr', '#241d3c', 1, .7)}${wash(N + 'wl', '#241d3c', -1, .7)}<clipPath id="${N}vb"><rect width="1040" height="450"/></clipPath>
</defs>
<g clip-path="url(#${N}vb)">
<rect width="1040" height="450" fill="url(#${N}sky)"/>
`;
  o += band(200, 12, 360, 26, '#101a2c', .55, 3);
  o += band(880, 26, 280, 20, '#121c30', .45, 4);
  o += band(520, 62, 440, 13, '#2f3f6a', .35, 5);
  o += band(260, 110, 360, 11, '#7a4a86', .35, 6);
  o += band(820, 124, 300, 9, '#a8507a', .35, 7);
  o += band(470, 152, 380, 7, '#f0a07a', .35, 8);
  o += `<rect width="1040" height="450" fill="url(#${N}hg)"/>\n`;
  o += stars(41, 46, 120, ['#fff1c9', '#f1ead8', '#c7d8e6'], [[130, 36, 1], [585, 22, .8], [930, 96, .7], [432, 30, .6], [310, 92, .5]],
    (x, y) => Math.hypot(x - MX, y - MY) < 52);
  // horizon wisps
  const rs = R(70);
  const W = (x, y, w, h, fill, op, sag = 1.5) => `<path d="${wisp(x, y, w, h, rs, sag)}" fill="${fill}" opacity="${op}"/>\n`;
  o += W(40, 172, 300, 6, '#ffc98a', .55) + W(520, 178, 330, 5, '#ffb98a', .5) + W(760, 162, 260, 5, '#e07a86', .5) + W(-30, 158, 240, 4, '#d9737a', .45) + W(380, 160, 200, 4, '#f2a184', .5);
  // moon: a crooked crescent with a soft halo
  o += `<circle cx="${MX}" cy="${MY}" r="150" fill="url(#${N}mg)"/>\n`;
  o += `<path d="${crescent(OX, OY, 35, OX + 15, OY - 11, 31)}" fill="#fff1c9"/>\n`;
  o += `<path d="${crescent(OX + 1, OY + 2, 31, OX + 13, OY - 9, 30)}" fill="#e8d3a6" opacity=".75"/>\n`;
  o += `<circle cx="${OX - 27}" cy="${OY + 6}" r="3" fill="#cdb88e"/><circle cx="${OX - 14}" cy="${OY + 25}" r="2.2" fill="#cdb88e"/><circle cx="${OX - 29}" cy="${OY - 9}" r="1.6" fill="#cdb88e"/>\n`;
  // clouds: violet bulges lit from the moon, warm pink lips from the set sun
  const st = { halo: '#d4b6e2', haloOp: .14, haloW: 3, sh: ['#4c3a6c', '#2f2648'], fold: '#5d4580', mid: '#7d5e9a', hi: '#c0a0d4', dab: '#f1e2f2', dabOp: .85, under: '#e98a86', underOp: .8 };
  const C = (c, x = {}) => { const th = toward(c, MX, MY); return cumulus(N, c, { ...st, ...x, th, wash: Math.cos(th) > 0 ? 'wr' : 'wl' }); };
  const far = { halo: 0, sh: ['#6a4f86', '#55406f'], fold: '#7a5a90', mid: '#93709f', hi: '#b48aaa', dab: 0, hiK: .5, under: '#f09a80', underOp: .7 };
  o += C({ x: 250, y: 170, w: 160, h: 26, seed: 71, nl: 6, towers: 1, knobs: 1, op: .75 }, far);
  o += C({ x: 560, y: 176, w: 120, h: 22, seed: 72, nl: 5, towers: 1, knobs: 1, op: .7 }, far);
  o += C({ x: 420, y: 124, w: 190, h: 44, seed: 73, nl: 7, towers: 2, op: .92, noHalo: 1 });
  o += C({ x: 640, y: 132, w: 170, h: 40, seed: 74, nl: 7, towers: 2, op: .9, noHalo: 1 });
  o += C({ x: -10, y: 108, w: 330, h: 84, seed: 75, nl: 10, towers: 4, knobs: 4, rims: 4 });
  o += C({ x: 880, y: 104, w: 200, h: 58, seed: 76, nl: 8, towers: 2, rims: 2 });
  o += C({ x: 280, y: 52, w: 190, h: 40, seed: 77, nl: 7, towers: 2, op: .85, noHalo: 1, rims: 2 });
  // bats
  o += `<g fill="#2c222b"><path d="${BAT}" transform="translate(842,96) rotate(-12) scale(1.1)"/><path d="${BAT}" transform="translate(690,30) rotate(9) scale(.75)"/><path d="${BAT}" transform="translate(220,120) rotate(14) scale(.7)"/></g>\n`;
  // the bat hauling home a tiny beer
  o += `<g transform="translate(560,78) rotate(-6) scale(1.7)"><path d="${BAT}" fill="#2c222b"/>` +
    `<circle cx="-2.4" cy="-1.6" r="1.1" fill="#ffd98a"/><circle cx="2.2" cy="-1.6" r="1.1" fill="#ffd98a"/>` +
    `<path d="M-1,5.5L-1.6,9M1,5.5L1.6,9" stroke="#2c222b" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M-3.6,9h7.2l-.6,9h-6Z" fill="#e0a43a" stroke="#4c2c39" stroke-width=".8" stroke-linejoin="round"/>` +
    `<path d="M3.4,10.6c2.6,0 2.6,5 0,5" fill="none" stroke="#4c2c39" stroke-width=".9"/>` +
    `<path d="M-4.2,9.6c-.8,-2.2 1.4,-3.2 2.4,-2c.8,-1.6 3.2,-1.4 3.6,.2c1.4,-.8 3,.4 2.2,1.8Z" fill="#fff1c9" stroke="#4c2c39" stroke-width=".7"/>` +
    `<path d="M-1.6,11.5v4.5M.8,11.5v4.5" stroke="#fff1c9" stroke-width=".7" opacity=".6"/>` +
    `<circle cx="-5.6" cy="13" r=".8" fill="#fff1c9" opacity=".9"/><circle cx="-6.4" cy="16.4" r=".55" fill="#fff1c9" opacity=".7"/></g>\n`;
  o += '</g>';
  saveSky('sky-dusk', o);
}

// ---------------- TOXIC ----------------
{
  const N = 'sky-toxic-', MX = 289, MY = 69, MR = 56;
  let o = `<defs>
<linearGradient id="${N}sky" x1="0" y1="0" x2="0" y2="450" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#0b1517"/><stop offset=".12" stop-color="#0f1f20"/><stop offset=".24" stop-color="#142c29"/>
<stop offset=".33" stop-color="#1a3a31"/><stop offset=".385" stop-color="#2c5a3c"/><stop offset=".415" stop-color="#6fa04f"/>
<stop offset=".435" stop-color="#b7e36a"/><stop offset=".5" stop-color="#2f5a3f"/><stop offset="1" stop-color="#0f222b"/>
</linearGradient>
<radialGradient id="${N}mg" cx="${MX}" cy="${MY}" r="200" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#e6f0b4" stop-opacity=".5"/><stop offset=".35" stop-color="#b7e36a" stop-opacity=".16"/><stop offset="1" stop-color="#b7e36a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${N}moon" cx="${MX - 16}" cy="${MY - 18}" r="78" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#f6f7d6"/><stop offset=".55" stop-color="#dfe6b0"/><stop offset="1" stop-color="#a9bd84"/>
</radialGradient>
<radialGradient id="${N}hg" cx="560" cy="196" r="580" gradientUnits="userSpaceOnUse" gradientTransform="translate(0,164) scale(1,.16)">
<stop offset="0" stop-color="#d8f58a" stop-opacity=".7"/><stop offset=".5" stop-color="#8fbf5a" stop-opacity=".28"/><stop offset="1" stop-color="#8fbf5a" stop-opacity="0"/>
</radialGradient>
${wash(N + 'wr', '#0b1716', 1, .75)}${wash(N + 'wl', '#0b1716', -1, .75)}<clipPath id="${N}vb"><rect width="1040" height="450"/></clipPath>
</defs>
<g clip-path="url(#${N}vb)">
<rect width="1040" height="450" fill="url(#${N}sky)"/>
`;
  o += band(240, 8, 380, 24, '#081112', .6, 3);
  o += band(860, 30, 300, 22, '#091314', .5, 4);
  o += band(600, 70, 420, 12, '#1c3f47', .35, 5);
  o += band(760, 118, 330, 10, '#24503f', .4, 6);
  o += band(180, 140, 300, 9, '#2f6a44', .35, 7);
  o += band(520, 158, 380, 7, '#5f9a4c', .3, 8);
  o += `<rect width="1040" height="450" fill="url(#${N}hg)"/>\n`;
  // fumes rising off the horizon
  o += `<g fill="#b7e36a" opacity=".09"><path d="M150,192C140,160 170,150 160,120C156,104 172,96 168,84C186,100 176,118 184,134C194,156 180,170 190,192Z"/><path d="M640,192C628,166 652,150 644,128C640,116 650,108 648,100C664,112 658,130 664,144C672,162 662,176 672,192Z"/><path d="M880,192C872,170 890,160 884,142C898,152 894,166 900,176C904,184 900,188 904,192Z"/></g>\n`;
  o += stars(77, 36, 130, ['#e6f0b4', '#f1ead8', '#b7e36a', '#9fc8c0'], [[560, 30, .7], [960, 60, .6], [70, 86, .55], [470, 92, .5]],
    (x, y) => Math.hypot(x - MX, y - MY) < 75);
  // horizon wisps
  const rs = R(90);
  const W = (x, y, w, h, fill, op, sag = 1.5) => `<path d="${wisp(x, y, w, h, rs, sag)}" fill="${fill}" opacity="${op}"/>\n`;
  o += W(30, 174, 300, 5, '#b7e36a', .4) + W(560, 168, 320, 5, '#8fbf5a', .45) + W(820, 178, 240, 4, '#b7e36a', .35) + W(360, 156, 200, 3.5, '#4f8a4a', .55);
  // big cracked moon
  o += `<circle cx="${MX}" cy="${MY}" r="200" fill="url(#${N}mg)"/>\n`;
  const moon = blob(MX, MY, MR, MR - 1, R(9), 12, .025);
  o += `<path d="${blob(MX, MY, MR + 9, MR + 8, R(8), 12, .03)}" fill="#b7e36a" opacity=".16"/>\n`;
  o += `<clipPath id="${N}mc"><path d="${moon}"/></clipPath>\n<path d="${moon}" fill="url(#${N}moon)"/>\n<g clip-path="url(#${N}mc)">`;
  o += `<path d="${blob(MX + 26, MY + 30, 52, 46, R(12), 9, .12)}" fill="#8fa878" opacity=".45"/>`;
  o += `<path d="${blob(MX + 42, MY + 44, 34, 28, R(13), 8, .12)}" fill="#5f7f6a" opacity=".45"/>`;
  const crater = (x, y, rx, ry) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="#a3b583"/><ellipse cx="${n(x + rx * .16)}" cy="${n(y + ry * .22)}" rx="${n(rx * .76)}" ry="${n(ry * .68)}" fill="#cad69e"/>`;
  o += crater(MX - 26, MY - 22, 11, 9) + crater(MX + 22, MY - 30, 6, 5) + crater(MX - 13, MY + 24, 8, 6.5) + crater(MX + 30, MY + 14, 9, 7.5) + crater(MX - 40, MY + 6, 4.5, 3.8) + crater(MX + 8, MY + 44, 5, 4);
  o += `</g>\n`;
  // the crack: jagged split with sky showing through, plus hairline branches
  const cx = MX + 8, cy = MY - 57;
  const crack = [[0, 0], [-6, 19], [5, 31], [-3, 47], [10, 59], [4, 75], [16, 88], [12, 113], [20, 112], [23, 86], [12, 73], [18, 58], [5, 46], [13, 30], [2, 18], [7, 1]].map(([x, y]) => P(cx + x, cy + y)).join('L');
  o += `<path d="M${crack}Z" fill="#0f2220"/>\n`;
  o += `<path d="M${P(cx + 5, cy + 46)}L${P(cx - 10, cy + 53)}L${P(cx - 20, cy + 49)}M${P(cx + 10, cy + 59)}L${P(cx + 28, cy + 55)}L${P(cx + 35, cy + 61)}M${P(cx + 4, cy + 75)}L${P(cx - 8, cy + 85)}" fill="none" stroke="#4a6a5a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>\n`;
  o += `<path d="M${[[0, 0], [-6, 19], [5, 31], [-3, 47], [10, 59], [4, 75], [16, 88], [12, 113]].map(([x, y]) => P(cx + x, cy + y)).join('L')}" fill="none" stroke="#f6f7d6" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>\n`;
  // somebody slapped a band-aid on it
  o += `<g transform="translate(${MX + 14},${MY + 8}) rotate(-28)"><rect x="-21" y="-7.5" width="42" height="15" rx="7.5" fill="#e3b48c" stroke="#794b46" stroke-width="1.6"/>` +
    `<rect x="-8" y="-6" width="16" height="12" rx="2" fill="#f1d2ae"/><path d="M-21,-1h5M16,1h5" stroke="#c98a6a" stroke-width="1" opacity=".7"/>` +
    `<g fill="#c98a6a"><circle cx="-15" cy="-2.5" r=".9"/><circle cx="-13" cy="2.5" r=".9"/><circle cx="13" cy="-2.5" r=".9"/><circle cx="15" cy="2.5" r=".9"/></g></g>\n`;
  // chips drifting off the top
  o += `<path d="M${MX + 30},${MY - 52}L${MX + 39},${MY - 55}L${MX + 42},${MY - 47}L${MX + 34},${MY - 44}Z" fill="#dfe6b0"/><path d="M${MX + 50},${MY - 42}L${MX + 55},${MY - 44}L${MX + 57},${MY - 38}L${MX + 52},${MY - 36}Z" fill="#b3c58c"/><path d="M${MX + 22},${MY - 62}L${MX + 26},${MY - 64}L${MX + 27},${MY - 59}Z" fill="#dfe6b0"/>\n`;
  // dark clouds with acid-green rims facing the moon, sickly glow underneath
  const st = { halo: '#b7e36a', haloOp: .75, haloW: 1.8, haloK: .06, glow: '#b7e36a', glowOp: .1, glowW: 6, sh: ['#1f3638', '#101c1e'], fold: '#172a2c', mid: '#1e3936', hi: '#2b4e40', hiK: .5, dab: 0, under: '#a6d860', underOp: .45 };
  const C = (c, x = {}) => { const th = toward(c, MX, MY); return cumulus(N, c, { ...st, ...x, th, wash: Math.cos(th) > 0 ? 'wr' : 'wl' }); };
  const far = { halo: 0, sh: ['#24463c', '#1c3a33'], fold: '#213f37', mid: '#284c40', hi: '#34644a', dab: 0, under: '#b7e36a', underOp: .5 };
  // low haze banks instead of horizon clouds (they read as bushes behind the shore)
  o += W(380, 164, 190, 7, '#3f6d4a', .55) + W(740, 170, 170, 6, '#3f6d4a', .5);
  o += C({ x: 480, y: 128, w: 190, h: 42, seed: 63, nl: 7, towers: 2, op: .95, noHalo: 1 });
  o += C({ x: 30, y: 152, w: 200, h: 40, seed: 64, nl: 7, towers: 2, op: .95, noHalo: 1 });
  o += C({ x: 610, y: 92, w: 320, h: 80, seed: 65, nl: 10, towers: 4, knobs: 4, rims: 5 });
  o += C({ x: 900, y: 140, w: 180, h: 46, seed: 66, nl: 7, towers: 2, rims: 3 });
  o += C({ x: -40, y: 52, w: 200, h: 46, seed: 67, nl: 7, towers: 2, op: .9, rims: 3 });
  o += '</g>';
  saveSky('sky-toxic', o);
}
