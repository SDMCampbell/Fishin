const { R, n, P, sm, blob, cloud, save } = require('./lib.js');
const band = (cx, cy, rx, ry, fill, op, seed) => `<path d="${blob(cx, cy, rx, ry, R(seed), 10, 0.2)}" fill="${fill}" opacity="${op}"/>\n`;
const streak = (x, y, w, h, fill, op) => `<path d="M${P(x, y)}C${P(x + w * .25, y - h)} ${P(x + w * .7, y - h * 1.2)} ${P(x + w, y - h * .2)}C${P(x + w * .7, y + h * .7)} ${P(x + w * .3, y + h)} ${P(x, y)}Z" fill="${fill}" opacity="${op}"/>\n`;
function stars(seed, count, ymax, cols, big) {
  const r = R(seed); const g = cols.map(() => '');
  for (let i = 0; i < count; i++) {
    const x = r() * 1040, y = 4 + Math.pow(r(), 1.5) * ymax, rad = 0.6 + r() * r() * 1.5;
    const op = (0.4 + r() * 0.6) * (1 - y / (ymax * 1.25));
    g[i % cols.length] += `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${n(rad)}" opacity="${n(op)}"/>`;
  }
  let s = cols.map((c, i) => `<g fill="${c}">${g[i]}</g>`).join('\n') + `\n<g fill="${cols[0]}" opacity=".9">`;
  for (const [x, y, k] of big) s += `<path d="M${P(x, y - 6 * k)}Q${P(x + .8 * k, y - .8 * k)} ${P(x + 5 * k, y)}Q${P(x + .8 * k, y + .8 * k)} ${P(x, y + 6 * k)}Q${P(x - .8 * k, y + .8 * k)} ${P(x - 5 * k, y)}Q${P(x - .8 * k, y - .8 * k)} ${P(x, y - 6 * k)}Z"/>`;
  return s + '</g>\n';
}
const BAT = 'M-16,-5C-12,-9 -6,-8 -3,-4L-2.6,-8L-1,-4.6L1,-4.6L2.6,-8L3,-4C6,-8 12,-9 16,-5C13,-4 12,-2 12,1C10,-1 8,-1 6.5,1.5C5,0 3.5,.5 2.5,3L0,6L-2.5,3C-3.5,.5 -5,0 -6.5,1.5C-8,-1 -10,-1 -12,1C-12,-2 -13,-4 -16,-5Z';

// ---------------- DUSK ----------------
{
  const N = 'sky-dusk-';
  let o = `<defs>
<linearGradient id="${N}sky" x1="0" y1="0" x2="0" y2="450" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#14293a"/><stop offset=".1" stop-color="#1e4254"/><stop offset=".2" stop-color="#34496c"/>
<stop offset=".29" stop-color="#5e4479"/><stop offset=".36" stop-color="#96497a"/><stop offset=".405" stop-color="#cf6679"/>
<stop offset=".428" stop-color="#ee9a6c"/><stop offset=".5" stop-color="#6b4a7a"/><stop offset="1" stop-color="#33293a"/>
</linearGradient>
<radialGradient id="${N}mg" cx="772" cy="72" r="120" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#f1ead8" stop-opacity=".4"/><stop offset=".35" stop-color="#c7a6d6" stop-opacity=".16"/><stop offset="1" stop-color="#c7a6d6" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${N}hg" cx="420" cy="196" r="420" gradientUnits="userSpaceOnUse" gradientTransform="translate(0,150) scale(1,.24)">
<stop offset="0" stop-color="#ffc98a" stop-opacity=".7"/><stop offset=".5" stop-color="#f08a78" stop-opacity=".25"/><stop offset="1" stop-color="#f08a78" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1040" height="450" fill="url(#${N}sky)"/>
`;
  o += band(200, 14, 360, 26, '#0e1f2e', .55, 3);
  o += band(900, 30, 280, 22, '#102536', .45, 4);
  o += band(520, 66, 440, 14, '#2a5670', .3, 5);
  o += band(300, 112, 360, 12, '#7a4a86', .3, 6);
  o += band(800, 128, 300, 10, '#a8507a', .3, 7);
  o += `<rect width="1040" height="450" fill="url(#${N}hg)"/>\n`;
  o += stars(41, 60, 135, ['#fff1c9', '#f1ead8', '#c7d8e6'], [[130, 40, 1], [585, 28, .8], [930, 96, .7], [432, 84, .6]]);
  // moon: thin crooked crescent with a nick
  o += `<circle cx="772" cy="72" r="120" fill="url(#${N}mg)"/>\n`;
  o += `<path d="M786,37C758,36 738,56 741,80C744,102 763,112 782,108C790,106 795,103 798,99C782,103 762,96 757,77C752,60 763,44 786,37Z" fill="#fff1c9"/>\n`;
  o += `<path d="M750,62C744,72 745,90 757,100C766,108 778,110 786,107C770,106 755,96 752,78C751,72 751,66 750,62Z" fill="#dcbe89" opacity=".8"/>\n`;
  o += `<path d="M786,37C790,38 792,40 789,42L783,41Z" fill="#fff1c9"/>\n`;
  o += `<circle cx="750" cy="74" r="2.2" fill="#bfa878" opacity=".7"/><circle cx="757" cy="92" r="1.6" fill="#bfa878" opacity=".7"/>\n`;
  // horizon streaks
  o += streak(60, 176, 300, 4.5, '#ffc98a', .6);
  o += streak(520, 182, 330, 4, '#ffb98a', .5);
  o += streak(760, 166, 260, 4, '#e07a86', .5);
  o += streak(-30, 160, 240, 3.5, '#d9737a', .4);
  // long purple clouds
  function cl(x, y, w, h, seed, bumps, dim = 1) {
    const rr = R(seed), d = cloud(x, y, w, h, rr, bumps), id = N + 'c' + seed;
    let s = `<path d="${cloud(x + w * .22, y - h * .12, w * .7, h * .9, rr, Math.max(3, bumps - 3))}" fill="#3a3560" opacity=".6"/>\n`;
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>\n<g clip-path="url(#${id})"${dim < 1 ? ` opacity="${dim}"` : ''}>`;
    s += `<path d="${d}" fill="#b08fc0"/>`;
    s += `<path d="${d}" fill="#7d5590" transform="translate(${n(w * .008 + 2.5)},${n(h * .1 + 2.5)})"/>`;
    s += `<path d="${d}" fill="#5a3f72" transform="translate(${n(w * .02 + 5)},${n(h * .3 + 4)})"/>`;
    s += `<path d="${d}" fill="#3f2f58" opacity=".85" transform="translate(${n(w * .04 + 7)},${n(h * .52 + 5)})"/>`;
    s += `<path d="${blob(x + w * .45, y + h * 1.1, w * .5, h * .14, rr, 10, .2)}" fill="#d9737a" opacity=".95"/>`;
    s += `<path d="${blob(x + w * .3, y + h * 1.1, w * .2, h * .08, rr, 7, .2)}" fill="#ffb98a" opacity=".85"/>`;
    return s + `</g>\n`;
  }
  o += cl(60, 84, 400, 42, 51, 8);
  o += cl(590, 116, 350, 34, 52, 7);
  o += cl(840, 14, 260, 34, 53, 5, .8);
  o += cl(-60, 20, 250, 32, 54, 5, .8);
  o += cl(330, 150, 230, 20, 55, 5);
  // bats
  o += `<g fill="#2c222b"><path d="${BAT}" transform="translate(604,62) rotate(-12) scale(1.15)"/><path d="${BAT}" transform="translate(652,88) rotate(9) scale(.8)"/><path d="${BAT}" transform="translate(238,58) rotate(14) scale(.6)"/></g>\n`;
  save('sky-dusk', o);
}

// ---------------- TOXIC ----------------
{
  const N = 'sky-toxic-';
  let o = `<defs>
<linearGradient id="${N}sky" x1="0" y1="0" x2="0" y2="450" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#0a141b"/><stop offset=".14" stop-color="#0f222b"/><stop offset=".27" stop-color="#153238"/>
<stop offset=".36" stop-color="#1b4039"/><stop offset=".402" stop-color="#3a7245"/><stop offset=".424" stop-color="#8fbf5a"/>
<stop offset=".44" stop-color="#b7e36a"/><stop offset=".52" stop-color="#2f5a3f"/><stop offset="1" stop-color="#0f222b"/>
</linearGradient>
<radialGradient id="${N}mg" cx="298" cy="90" r="170" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#e6f0b4" stop-opacity=".5"/><stop offset=".4" stop-color="#b7e36a" stop-opacity=".14"/><stop offset="1" stop-color="#b7e36a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${N}moon" cx="282" cy="72" r="80" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#f6f7d6"/><stop offset=".6" stop-color="#dfe6b0"/><stop offset="1" stop-color="#b3c58c"/>
</radialGradient>
<radialGradient id="${N}hg" cx="560" cy="196" r="560" gradientUnits="userSpaceOnUse" gradientTransform="translate(0,166) scale(1,.15)">
<stop offset="0" stop-color="#d8f58a" stop-opacity=".7"/><stop offset=".5" stop-color="#8fbf5a" stop-opacity=".28"/><stop offset="1" stop-color="#8fbf5a" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1040" height="450" fill="url(#${N}sky)"/>
`;
  o += band(240, 10, 380, 24, '#060d12', .6, 3);
  o += band(860, 34, 300, 22, '#070f15', .5, 4);
  o += band(560, 70, 420, 13, '#1c3f47', .35, 5);
  o += band(760, 118, 330, 11, '#24503f', .4, 6);
  o += band(180, 140, 300, 10, '#2f6a44', .35, 7);
  o += `<rect width="1040" height="450" fill="url(#${N}hg)"/>\n`;
  // fumes rising off the horizon
  o += `<g fill="#b7e36a" opacity=".1"><path d="M150,192C140,160 170,150 160,120C156,104 172,96 168,84C186,100 176,118 184,134C194,156 180,170 190,192Z"/><path d="M640,192C628,166 652,150 644,128C640,116 650,108 648,100C664,112 658,130 664,144C672,162 662,176 672,192Z"/><path d="M880,192C872,170 890,160 884,142C898,152 894,166 900,176C904,184 900,188 904,192Z"/></g>\n`;
  o += stars(77, 64, 140, ['#e6f0b4', '#f1ead8', '#b7e36a', '#9fc8c0'], [[560, 34, .7], [960, 60, .6], [70, 86, .55]]);
  // big cracked moon
  o += `<circle cx="298" cy="90" r="170" fill="url(#${N}mg)"/>\n`;
  const moon = blob(298, 90, 56, 55, R(9), 12, .03);
  o += `<path d="${blob(298, 90, 64, 63, R(8), 12, .03)}" fill="#b7e36a" opacity=".16"/>\n`;
  o += `<clipPath id="${N}mc"><path d="${moon}"/></clipPath>\n<path d="${moon}" fill="url(#${N}moon)"/>\n<g clip-path="url(#${N}mc)">`;
  o += `<path d="${blob(322, 118, 50, 44, R(12), 9, .12)}" fill="#8fa878" opacity=".5"/>`;
  o += `<path d="${blob(338, 130, 34, 28, R(13), 8, .12)}" fill="#5f7f6a" opacity=".45"/>`;
  // craters
  const crater = (x, y, rx, ry) => `<path d="${blob(x, y, rx, ry, R(Math.round(x * 7 + y)), 8, .12)}" fill="#a9ba86"/><path d="${blob(x + rx * .14, y + ry * .2, rx * .78, ry * .7, R(Math.round(x + y * 3)), 8, .12)}" fill="#c9d59c"/>`;
  o += crater(272, 66, 11, 9) + crater(318, 60, 6, 5) + crater(284, 112, 8, 6.5) + crater(330, 104, 9, 7.5) + crater(256, 96, 4.5, 3.8) + crater(304, 134, 5, 4);
  o += `</g>\n`;
  // the crack: a jagged split with a slipped chunk, sky showing through
  o += `<path d="M306,33L300,52L311,64L303,80L316,92L310,108L322,121L318,147L326,146L329,119L318,106L324,91L311,79L319,63L308,51L313,34Z" fill="#0f222b"/>\n`;
  o += `<path d="M311,79L296,86L286,82M316,92L334,88L341,94M310,108L298,118" fill="none" stroke="#33515a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>\n`;
  o += `<path d="M306,33L300,52L311,64L303,80L316,92L310,108L322,121L318,147" fill="none" stroke="#f6f7d6" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>\n`;
  // chips drifting off the top
  o += `<path d="M322,24L331,22L334,30L326,33Z" fill="#dfe6b0"/><path d="M342,34L347,32L349,38L344,40Z" fill="#b3c58c"/><path d="M314,18L318,16L319,21Z" fill="#dfe6b0"/>\n`;
  // green-edged clouds
  function cl(x, y, w, h, seed, bumps) {
    const rr = R(seed), d = cloud(x, y, w, h, rr, bumps), id = N + 'c' + seed;
    let s = `<path d="${cloud(x + w * .2, y - h * .14, w * .7, h * .9, rr, Math.max(3, bumps - 3))}" fill="#0c181e" opacity=".8"/>\n`;
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>\n<g clip-path="url(#${id})">`;
    s += `<path d="${d}" fill="#b7e36a"/>`;
    s += `<path d="${d}" fill="#4f8a4a" transform="translate(${n(-w * .004 - 1)},${n(-h * .06 - 2)})"/>`;
    s += `<path d="${d}" fill="#1b3237" transform="translate(${n(-w * .01 - 2.5)},${n(-h * .2 - 4)})"/>`;
    s += `<path d="${d}" fill="#101f26" transform="translate(${n(w * .03 + 5)},${n(-h * .5 - 6)})"/>`;
    return s + `</g>\n`;
  }
  o += cl(520, 52, 350, 46, 61, 8);
  o += cl(40, 140, 290, 28, 62, 7);
  o += cl(700, 132, 310, 30, 63, 7);
  o += cl(-80, 18, 230, 36, 64, 5);
  o += cl(820, 6, 260, 32, 66, 5);
  save('sky-toxic', o);
}
