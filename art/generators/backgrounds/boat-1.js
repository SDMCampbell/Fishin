const { R, n, P, sm, smS, blob, save } = require('./lib.js');
const G = require('./boatgeo.js');
const N = 'boat-1-', OL = '#2c222b';
const pt = a => P(a[0], a[1]);
const { outerL, outerR, innerL, innerR, chineL, chineR, fwd, rev, sub, at, ext, Q } = G;
const eOL = ext(outerL), eOR = ext(outerR), eIL = ext(innerL), eIR = ext(innerR), eCL = ext(chineL), eCR = ext(chineR);

// outer silhouette, with a bite taken out of the right gunwale
const bS = at(outerR, .43), bE = at(outerR, .33);
const bite = `a9,9 0 0 0 ${n(11.5)},${n(11.7)}a8,8 0 0 0 ${n(13.6)},${n(4)}a9,9 0 0 0 ${n(bE[0] - bS[0] - 25.1)},${n(bE[1] - bS[1] - 15.7)}`;
const outline = `M${pt(eOL)}L110,450${fwd(outerL)}${sub(outerR, 1, .43)}${bite}${sub(outerR, .33, 0)}L${pt(eOR)}`;
const hull = outline + 'Z';
const rails = outline + `L${pt(eIR)}L890,450${fwd(innerR)}Q520,346 500,353${rev(innerL)}L${pt(eIL)}Z`;
const floor = `M${pt(eCL)}L212,450${fwd(chineL)}${rev(chineR)}L${pt(eCR)}Z`;
const wallR = `M520,372${rev(chineR)}L${pt(eCR)}L${pt(eIR)}L890,450${fwd(innerR)}Z`;

let o = `<defs>
<clipPath id="${N}hull"><path d="${hull}"/></clipPath>
<clipPath id="${N}floor"><path d="${floor}"/></clipPath>
<clipPath id="${N}rails"><path d="${rails}"/></clipPath>
<linearGradient id="${N}fl" x1="0" y1="372" x2="0" y2="456" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6f4a42"/><stop offset=".45" stop-color="#96694a"/><stop offset="1" stop-color="#ab7a50"/></linearGradient>
<linearGradient id="${N}rl" x1="110" y1="0" x2="930" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cf9a5a"/><stop offset=".5" stop-color="#c08a4e"/><stop offset="1" stop-color="#a87447"/></linearGradient>
<linearGradient id="${N}bk" x1="289" y1="0" x2="363" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9fc2b2"/><stop offset=".45" stop-color="#6f9e95"/><stop offset="1" stop-color="#3f6d75"/></linearGradient>
</defs>
`;
// 1. hull base = shadowed inner sides
o += `<path d="${hull}" fill="#54323b" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>\n`;
o += `<path d="${wallR}" fill="#8a5d4a"/>\n`;
// side strakes, ribs, bilge slime
o += `<g clip-path="url(#${N}hull)" fill="none" stroke-linecap="round">
<path d="M181,452Q348,398 508,363M859,452Q692,398 532,363" stroke="${OL}" stroke-width="2.2" opacity=".55"/>
<path d="M860,449Q700,397 540,358" stroke="#b98455" stroke-width="2" opacity=".5"/>
<path d="M241,423L266,434M330,398L353,409M406,377L422,392M799,423L774,434M710,398L687,409M634,377L618,392" stroke="${OL}" stroke-width="3.4"/>
<path d="M802,421L777,432M713,396L690,407M637,375L621,390" stroke="#b98455" stroke-width="1.4" opacity=".7"/>
<path d="M828,450${sub(chineR, 0, .4)}" stroke="#5f8f5e" stroke-width="8" opacity=".7"/>
<path d="M780,432l1,7M742,420l-1,6M700,409l1,5" stroke="#5f8f5e" stroke-width="3.6" opacity=".7"/>
<path d="M${pt(at(chineL, .12))}${sub(chineL, .12, .5)}" stroke="#3f6d5a" stroke-width="7" opacity=".7"/>
<path d="M792,440l8,-1M742,424l6,0M266,440l7,-2" stroke="#8fbf5a" stroke-width="2.4" opacity=".8"/>
</g>
`;
// 2. floor planks, drawn toward the vanishing point and clipped to the floor
{
  const xs = [150, 286, 368, 452, 530, 612, 690, 770, 900], top = x => 520 + (x - 520) * .684;
  const tint = ['#a37650', '#b3845a', '#986a4b', '#ab7a50', '#8f6247', '#b08158', '#9a6c4c', '#a67850'];
  let s = `<g clip-path="url(#${N}floor)"><rect x="180" y="366" width="680" height="94" fill="url(#${N}fl)"/>`;
  for (let i = 0; i < xs.length - 1; i++) s += `<path d="M${n(xs[i])},458L${n(top(xs[i]))},372L${n(top(xs[i + 1]))},372L${n(xs[i + 1])},458Z" fill="${tint[i]}" opacity=".6"/>`;
  // bow shadow + shadow thrown by the left side
  s += `<path d="${blob(520, 378, 130, 16, R(3), 9, .15)}" fill="#4c2c39" opacity=".45"/>`;
  s += `<path d="M190,458L212,450${fwd(chineL)}L524,384Q420,402 318,458Z" fill="#4c2c39" opacity=".4"/>`;
  // light patches on the planks
  s += `<path d="${blob(600, 440, 70, 9, R(5), 9, .2)}" fill="#dcbe89" opacity=".25"/><path d="${blob(470, 448, 50, 6, R(6), 8, .2)}" fill="#dcbe89" opacity=".2"/>`;
  // seams
  let seams = '';
  for (let i = 1; i < xs.length - 1; i++) seams += `M${n(xs[i])},458L${n(top(xs[i]))},372`;
  s += `<path d="${seams}" fill="none" stroke="#3a2430" stroke-width="2.6"/>`;
  s += `<path d="${seams}" fill="none" stroke="#d6a56c" stroke-width="1" opacity=".45" transform="translate(2.4,0)"/>`;
  // butt joints, nail heads, grain
  s += `<path d="M528,404L594,404M681,442L757,442M467,397L528,397M377,446L455,446" stroke="#3a2430" stroke-width="2.2"/>`;
  s += `<path d="M536,399.500l.1,0M586,399.500l.1,0M538,409l.1,0M584,409l.1,0M690,437l.1,0M746,437l.1,0M476,393l.1,0M520,393l.1,0M476,401.500l.1,0M388,441l.1,0M610,448l.1,0" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/>`;
  s += `<path d="M600,452L590,414M668,406L662,392M560,430L556,412M748,452L728,424M440,400L452,384" stroke="#e0b47a" stroke-width="2" stroke-linecap="round" opacity=".4"/>`;
  s += `<path d="M560,452L552,430M640,452L628,424M486,444L490,416M374,446L392,420M720,452L700,428M508,406L510,394" stroke="#6f4a42" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`;
  o += s + `</g>\n`;
}
o += `<path d="M513,356L527,356L525,375L515,375Z" fill="#794b46" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M517,359L517.500,372" stroke="#b98455" stroke-width="1.6" stroke-linecap="round"/>\n`;
// 3. gunwales
o += `<path d="${rails}" fill="url(#${N}rl)" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>\n`;
o += `<g clip-path="url(#${N}rails)" fill="none" stroke-linecap="round">
<path d="M150,452Q335,396 500,355M890,452Q705,396 540,355" stroke="#794b46" stroke-width="5" opacity=".55"/>
<path d="M120,451${sub(Q([120, 451], [320, 388], [516, 340]), 0, .3)}M${pt(at(Q([120, 451], [320, 388], [516, 340]), .38))}${sub(Q([120, 451], [320, 388], [516, 340]), .38, .7)}M${pt(at(Q([120, 451], [320, 388], [516, 340]), .76))}${sub(Q([120, 451], [320, 388], [516, 340]), .76, .97)}" stroke="#f4c98a" stroke-width="2.6" opacity=".85"/>
<path d="M${pt(at(Q([920, 451], [720, 388], [524, 340]), .5))}${sub(Q([920, 451], [720, 388], [524, 340]), .5, .95)}M${pt(at(Q([920, 451], [720, 388], [524, 340]), .08))}${sub(Q([920, 451], [720, 388], [524, 340]), .08, .28)}" stroke="#f4c98a" stroke-width="2.2" opacity=".6"/>
<path d="M${pt(at(Q([132, 451], [326, 391], [508, 347]), .1))}${sub(Q([132, 451], [326, 391], [508, 347]), .1, .52)}M${pt(at(Q([908, 451], [714, 391], [532, 347]), .5))}${sub(Q([908, 451], [714, 391], [532, 347]), .5, .86)}" stroke="#794b46" stroke-width="1.4" opacity=".7"/>
<path d="M${pt(at(Q([128, 452], [324, 390], [510, 345]), .2))}${sub(Q([128, 452], [324, 390], [510, 345]), .2, .36)}" stroke="#5f8f5e" stroke-width="9" opacity=".75"/>
<path d="M${pt(at(Q([128, 452], [324, 390], [510, 345]), .24))}${sub(Q([128, 452], [324, 390], [510, 345]), .24, .3)}" stroke="#8fbf5a" stroke-width="3" opacity=".8"/>
<path d="M${pt(at(Q([912, 452], [716, 390], [530, 345]), .58))}${sub(Q([912, 452], [716, 390], [530, 345]), .58, .7)}" stroke="#5f8f5e" stroke-width="8" opacity=".7"/>
<path d="M292,399l8,12M300,397l7,11M612,361l-5,10M836,424l-9,13" stroke="${OL}" stroke-width="2"/>
</g>
`;
o += `<path d="M232,420l2,7M246,416l1,5M676,372l1,6" stroke="#5f8f5e" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>\n`;
// tooth marks around the bite
o += `<path d="M${n(bS[0] + 4)},${n(bS[1] + 13)}l2,4M${n(bS[0] + 17)},${n(bS[1] + 18)}l1,4.5M${n(bS[0] + 31)},${n(bS[1] + 19)}l-1,4" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/>\n`;
// 4. breasthook
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M520,340L432,371Q520,355 608,371Z" fill="#b98455" stroke="${OL}" stroke-width="3.2"/>
<path d="M520,345L462,364Q520,355 540,356Z" fill="#dcbe89" opacity=".45"/>
<path d="M548,353L590,366Q560,360 531,359Z" fill="#794b46" opacity=".5"/>
<path d="M520,342L520,357M478,358L492,361M560,357L574,362" fill="none" stroke="#794b46" stroke-width="1.5"/>
<path d="M432,371Q520,355 608,371" fill="none" stroke="#f4c98a" stroke-width="1.4" opacity=".7" transform="translate(0,-2.600)"/>
<path d="${blob(520, 351.500, 5.5, 3.6, R(8), 8, .1)}" fill="none" stroke="${OL}" stroke-width="4.4"/>
<path d="${blob(520, 351.500, 5.5, 3.6, R(8), 8, .1)}" fill="none" stroke="#c9793a" stroke-width="1.8"/>
</g>
`;
// outer contour again on top so the silhouette line stays fat
o += `<path d="${outline}" fill="none" stroke="${OL}" stroke-width="5.6" stroke-linejoin="round"/>\n`;

// 5. bent nails
const nail = (x, y, rot, k = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})"><path d="M0,0L1,-8Q2,-13.500 9,-11.500M7,-15L11,-8.500" stroke="${OL}" stroke-width="5.4"/><path d="M0,0L1,-8Q2,-13.500 9,-11.500M7,-15L11,-8.500" stroke="#a9b9b6" stroke-width="2.2"/><path d="M-.5,-6L.2,-9.500" stroke="#f1ead8" stroke-width="1.2"/></g>`;
o += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${nail(356, 380, -8)}${nail(704, 386, 24, .95)}${nail(566, 359, -30, .8)}${nail(578, 398, 150, .85)}</g>\n`;

// 6. leak: scrap-board patch held down with duct tape, still squirting
o += `<g stroke-linejoin="round">
<path d="${blob(540, 438, 56, 10, R(12), 11, .2)}" fill="#4a8a90" stroke="#33515a" stroke-width="2.2"/>
<path d="${blob(532, 435.500, 34, 4, R(13), 8, .22)}" fill="#92b6a4" opacity=".8"/>
<path d="M556,442.500q12,-2.500 24,0M506,440q6,-1.500 12,0" fill="none" stroke="#e3f1e2" stroke-width="1.7" stroke-linecap="round"/>
<path d="M414,408L492,404L498,432L412,437Z" fill="#dcbe89" stroke="${OL}" stroke-width="3"/>
<path d="M420,414L486,410.500M420,430L490,426.500" fill="none" stroke="#bfa878" stroke-width="1.6"/>
<path d="M474,405L492,404L498,432L482,433Z" fill="#bfa878" opacity=".6"/>
<g fill="none" stroke-linecap="butt"><path d="M408,403L500,438M410,441L498,401M402,424L436,421" stroke="${OL}" stroke-width="15"/>
<path d="M408,403L500,438M410,441L498,401M402,424L436,421" stroke="#9fb0ae" stroke-width="10.4"/>
<path d="M410,400.500L502,435.500M409,438L497,398" stroke="#dfe8e0" stroke-width="2.2" opacity=".85"/>
<path d="M412,407.500L500,441M413,443L499,404" stroke="#6f8a8c" stroke-width="2" opacity=".7"/>
<path d="M436,409l-3,9M478,426l-3,8M470,409l4,8" stroke="#56757a" stroke-width="1.4"/></g>
<path d="M490,428C496,410 512,406 520,428" fill="none" stroke="#33515a" stroke-width="6.4" stroke-linecap="round"/>
<path d="M490,428C496,410 512,406 520,428" fill="none" stroke="#b9dccc" stroke-width="3" stroke-linecap="round"/>
<path d="${blob(528, 414, 2.6, 3, R(14), 6, .1)}${blob(513, 402.500, 2, 2.4, R(15), 6, .1)}" fill="#b9dccc" stroke="#33515a" stroke-width="1.5"/>
</g>
`;
// 7. coil of rope
{
  const rings = [[654, 432, 47, 14, 21], [652, 425, 40, 11.5, 22], [655, 418.5, 32, 9, 23]];
  let s = `<path d="${blob(660, 441, 58, 9, R(20), 9, .12)}" fill="#3a2430" opacity=".5"/>`;
  // loose tail
  s += `<path d="M694,436C712,446 716,426 736,433" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M694,436C712,446 716,426 736,433" fill="none" stroke="#cfa868" stroke-width="7.4" stroke-linecap="round"/>`;
  s += `<path d="M704,437l4,5M716,430l4,5M727,428l3,5" stroke="#794b46" stroke-width="1.5" stroke-linecap="round"/><path d="M739,429l6,-3M740,433l7,1M738,437l5,4" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/>`;
  for (const [cx, cy, rx, ry, sd] of rings) {
    const d = blob(cx, cy, rx, ry, R(sd), 12, .035);
    s += `<path d="${d}" fill="none" stroke="${OL}" stroke-width="12.4"/><path d="${d}" fill="none" stroke="#cfa868" stroke-width="7.6"/>`;
    // lit top-left arc, shaded lower-right arc, twist ticks along the front
    let ticks = '';
    for (let a = .05; a < 3.1; a += .26) { const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; ticks += `M${P(x - 2.2, y - 3)}l4.4,6`; }
    for (let a = 3.5; a < 5.9; a += .5) { const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; ticks += `M${P(x - 2, y - 2)}l4,4`; }
    s += `<path d="M${P(cx - rx * .98, cy - ry * .2)}A${n(rx)},${n(ry)} 0 0 1 ${P(cx + rx * .1, cy - ry)}" fill="none" stroke="#f4dba0" stroke-width="2.2" stroke-linecap="round" transform="translate(-1,-1.500)"/>`;
    s += `<path d="M${P(cx + rx * .95, cy + ry * .3)}A${n(rx)},${n(ry)} 0 0 1 ${P(cx - rx * .2, cy + ry * .98)}" fill="none" stroke="#986951" stroke-width="2.6" stroke-linecap="round" transform="translate(.5,1.800)"/>`;
    s += `<path d="${ticks}" fill="none" stroke="#794b46" stroke-width="1.5" stroke-linecap="round"/>`;
  }
  s += `<path d="${blob(655, 418.5, 25, 5, R(24), 8, .06)}" fill="#3a2430"/>`;
  o += `<g>${s}</g>\n`;
}
// 8. bait bucket peeking in at the bottom left, worms making a break for it
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M289,417L296,460L357,460L364,417Z" fill="url(#${N}bk)" stroke="${OL}" stroke-width="4.6"/>
<path d="M299,424L303,456" stroke="#d6e8da" stroke-width="3.4" opacity=".7"/>
<path d="M342,424C338,434 344,440 340,456L356,456L361,424Z" fill="#33515a" opacity=".5"/>
<path d="M291,431C312,438 342,438 362,431" fill="none" stroke="${OL}" stroke-width="2.2" opacity=".8"/>
<path d="${blob(322, 447, 9, 5, R(31), 7, .2)}" fill="#33515a" opacity=".55"/><path d="M314,444.500q6,-4 13,-1" fill="none" stroke="#d6e8da" stroke-width="1.5" opacity=".8"/>
<path d="${blob(326.500, 416.500, 38.5, 11, R(32), 12, .03)}" fill="#92b6a4" stroke="${OL}" stroke-width="4.200"/>
<path d="${blob(326.500, 417, 31.5, 7.4, R(33), 12, .04)}" fill="#3a2430" stroke="${OL}" stroke-width="2.200"/>
<path d="${blob(318, 419, 18, 3.6, R(34), 8, .2)}" fill="#673b3f"/>
<path d="M296,411.500q14,-5 30,-5.500" fill="none" stroke="#e3f1e2" stroke-width="2" opacity=".8"/>
<path d="M291,422Q326,458 362,422" fill="none" stroke="${OL}" stroke-width="5"/><path d="M291,422Q326,458 362,422" fill="none" stroke="#c9d6cf" stroke-width="1.8"/>
<g fill="none"><path d="M314,417C308,424 318,430 311,438M340,416C348,406 336,401 345,392M330,419C336,426 330,430 334,434" stroke="${OL}" stroke-width="8.6"/>
<path d="M314,417C308,424 318,430 311,438M340,416C348,406 336,401 345,392M330,419C336,426 330,430 334,434" stroke="#d98a8f" stroke-width="4.8"/>
<path d="M312,426l3,2.500M343,403l-3.500,-2M332,427.500l2,1.500" stroke="#a8607a" stroke-width="2.600"/>
<path d="M343.500,395l1,-2" stroke="#fff1c9" stroke-width="1.600"/></g>
</g>
`;
o = o.replace(/(\d)\.(\d)00\b/g, '$1.$2');
save('boat-1', o);
