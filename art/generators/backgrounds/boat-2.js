const { R, n, P, sm, smS, blob, save } = require('./lib.js');
const G = require('./boatgeo.js');
const N = 'boat-2-', OL = '#2c222b';
const pt = a => P(a[0], a[1]);
const { outerL, outerR, innerL, innerR, chineL, chineR, fwd, rev, sub, at, ext, Q, mir } = G;
const eOL = ext(outerL), eOR = ext(outerR), eIL = ext(innerL), eIR = ext(innerR), eCL = ext(chineL), eCR = ext(chineR);
// a proper dent knocked into the right gunwale
const dS = at(outerR, .48), dE = at(outerR, .36), dL = Math.hypot(dE[0] - dS[0], dE[1] - dS[1]), dN = [-(dE[1] - dS[1]) / dL, (dE[0] - dS[0]) / dL];
const dP = (f, k) => P(dS[0] + (dE[0] - dS[0]) * f + dN[0] * k, dS[1] + (dE[1] - dS[1]) * f + dN[1] * k);
const dent = `C${dP(.12, 9)} ${dP(.5, 8)} ${dP(.62, 4)}C${dP(.72, 1)} ${dP(.86, 2.5)} ${pt(dE)}`;
const outline = `M${pt(eOL)}L110,450${fwd(outerL)}${sub(outerR, 1, .48)}${dent}${sub(outerR, .36, 0)}L${pt(eOR)}`;
const hull = outline + 'Z';
const rails = outline + `L${pt(eIR)}L890,450${fwd(innerR)}Q520,346 500,353${rev(innerL)}L${pt(eIL)}Z`;
const floor = `M${pt(eCL)}L212,450${fwd(chineL)}${rev(chineR)}L${pt(eCR)}Z`;
const wallR = `M520,372${rev(chineR)}L${pt(eCR)}L${pt(eIR)}L890,450${fwd(innerR)}Z`;
const midL = Q([130, 451], [325, 389], [512, 343]), midR = mir(midL);
// bow casting deck: a plate from the prow back to these points on the rail inner edges
const dkL = at(innerL, .6), dkR = at(innerR, .6);
const deck = `M520,341L${pt(dkL)}Q520,366 ${pt(dkR)}Z`;

let o = `<defs>
<clipPath id="${N}hull"><path d="${hull}"/></clipPath>
<clipPath id="${N}floor"><path d="${floor}"/></clipPath>
<clipPath id="${N}rails"><path d="${rails}"/></clipPath>
<clipPath id="${N}deck"><path d="${deck}"/></clipPath>
<linearGradient id="${N}fl" x1="0" y1="372" x2="0" y2="456" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3f5565"/><stop offset=".5" stop-color="#587078"/><stop offset="1" stop-color="#6d8686"/></linearGradient>
<linearGradient id="${N}rl" x1="110" y1="0" x2="930" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cfdcd2"/><stop offset=".5" stop-color="#b4c6c0"/><stop offset="1" stop-color="#93a9a8"/></linearGradient>
<linearGradient id="${N}dk" x1="400" y1="340" x2="640" y2="392" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d3dfd4"/><stop offset=".55" stop-color="#a9bcb8"/><stop offset="1" stop-color="#7f979a"/></linearGradient>
<linearGradient id="${N}can" x1="676" y1="0" x2="704" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e0634c"/><stop offset=".5" stop-color="#c8483c"/><stop offset="1" stop-color="#7d2f36"/></linearGradient>
</defs>
`;
// hull base = shadowed inner sides
o += `<path d="${hull}" fill="#415a67" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>\n`;
o += `<path d="${wallR}" fill="#7d989a"/>\n`;
o += `<g clip-path="url(#${N}hull)" fill="none" stroke-linecap="round">
<path d="M181,452Q348,398 508,363M859,452Q692,398 532,363" stroke="${OL}" stroke-width="2" opacity=".5"/>
<path d="M860,449.500Q700,397 540,358.500" stroke="#dfe9e0" stroke-width="1.8" opacity=".6"/>
<path d="M241,423L266,434M330,398L353,409M799,423L774,434M710,398L687,409" stroke="${OL}" stroke-width="3.2"/>
<path d="M802,421.500L777,432.500M713,396.500L690,407.500" stroke="#dfe9e0" stroke-width="1.3" opacity=".7"/>
<path d="${blob(756, 428, 16, 5, R(4), 8, .2, .3)}" fill="#56757a" stroke="none" opacity=".8"/>
<path d="M742,426q12,-6 26,2" stroke="#e3efe6" stroke-width="1.6" opacity=".8"/>
<path d="M828,450${sub(chineR, 0, .32)}" stroke="#6b4a7a" stroke-width="7" opacity=".3"/>
<path d="M300,409l1,12M306,408l0,8M660,392l-1,9" stroke="#c9793a" stroke-width="2.6" opacity=".7"/>
<path d="M181,449Q348,395.500 508,360.500" stroke="#7d989a" stroke-width="1.6" opacity=".5"/>
</g>
`;
// ribbed floor
{
  let s = `<g clip-path="url(#${N}floor)"><rect x="180" y="366" width="680" height="94" fill="url(#${N}fl)"/>`;
  s += `<path d="${blob(520, 384, 150, 14, R(3), 9, .15)}" fill="#33414f" opacity=".5"/>`;
  s += `<path d="M190,458L212,450${fwd(chineL)}L524,388Q420,404 322,458Z" fill="#3a4658" opacity=".45"/>`;
  s += `<path d="${blob(610, 436, 90, 10, R(5), 9, .2)}" fill="#cfdcd2" opacity=".28"/><path d="${blob(450, 448, 60, 6, R(6), 8, .2)}" fill="#cfdcd2" opacity=".2"/>`;
  // pressed ribs across the floor: closer together toward the bow
  const ys = [398, 406.5, 417, 430, 446];
  s += `<path d="${ys.map(y => `M200,${y + 2.4}Q520,${y + 4.2} 840,${y + 2.4}`).join('')}" fill="none" stroke="#33414f" stroke-width="2.6" opacity=".8"/>`;
  s += `<path d="${ys.map(y => `M200,${y}Q520,${y + 1.8} 840,${y}`).join('')}" fill="none" stroke="#d3dfd4" stroke-width="1.6" opacity=".75"/>`;
  // keel seam with rivets
  s += `<path d="M520,372L520,460" stroke="${OL}" stroke-width="2.4" opacity=".7"/>`;
  s += `<path d="M513,400L512,458M527,400L528,458" fill="none" stroke="${OL}" stroke-width="3" stroke-dasharray=".1 9.5" stroke-linecap="round" opacity=".75"/>`;
  // a scuff and a rust bloom
  s += `<path d="${blob(388, 432, 20, 4.5, R(7), 8, .25)}" fill="#c9793a" opacity=".45"/><path d="${blob(384, 431, 8, 2.2, R(8), 7, .25)}" fill="#794b46" opacity=".6"/>`;
  s += `<path d="M640,424l26,-5M648,430l20,-4M700,444l16,-3" stroke="#e3efe6" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>`;
  o += s + `</g>\n`;
}
// gunwales
o += `<path d="${rails}" fill="url(#${N}rl)" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>\n`;
const hiL = Q([120, 451], [320, 388], [516, 340]), hiR = mir(hiL);
o += `<g clip-path="url(#${N}rails)" fill="none" stroke-linecap="round">
<path d="M150,452Q335,396 500,355M890,452Q705,396 540,355" stroke="#5f7a80" stroke-width="5" opacity=".6"/>
<path d="M120,451${sub(hiL, 0, .34)}M${pt(at(hiL, .4))}${sub(hiL, .4, .66)}M${pt(at(hiL, .72))}${sub(hiL, .72, .97)}" stroke="#f6faf0" stroke-width="2.6" opacity=".9"/>
<path d="M${pt(at(hiR, .46))}${sub(hiR, .46, .95)}M${pt(at(hiR, .06))}${sub(hiR, .06, .3)}" stroke="#f6faf0" stroke-width="2" opacity=".6"/>
<path d="${blob(338, 386, 24, 7, R(11), 9, .22, -.28)}" fill="#56707a" stroke="none"/>
<path d="${blob(342, 388, 15, 3.6, R(15), 8, .22, -.28)}" fill="#3f5565" stroke="none" opacity=".8"/>
<path d="M316,395q20,-16 46,-13" stroke="#f6faf0" stroke-width="2.2"/>
<path d="${blob(806, 420, 20, 6, R(12), 9, .22, .3)}" fill="#56707a" stroke="none"/>
<path d="${blob(809, 422, 12, 3, R(16), 8, .22, .3)}" fill="#3f5565" stroke="none" opacity=".8"/>
<path d="M788,415q14,-6 36,8" stroke="#f6faf0" stroke-width="2"/>
<path d="M600,358q8,5 20,5M606,355l-3,9" stroke="${OL}" stroke-width="1.6" opacity=".7"/>
<path d="M${dP(.1, 11)}Q${dP(.4, 15)} ${dP(.66, 9)}" stroke="#f6faf0" stroke-width="2.4"/>
<path d="M${dP(.02, 4)}L${dP(-.06, 12)}M${dP(.64, 6)}L${dP(.7, 13)}M${dP(.3, 9.5)}L${dP(.34, 13)}" stroke="${OL}" stroke-width="1.7" opacity=".75"/>
<path d="M130,451${fwd(midL)}M910,451${fwd(midR)}" stroke="${OL}" stroke-width="4.4" stroke-dasharray=".1 17"/>
<path d="M130,451${fwd(midL)}M910,451${fwd(midR)}" stroke="#f6faf0" stroke-width="1.5" stroke-dasharray=".1 17" transform="translate(-.9,-1)"/>
<path d="M440,362l1,7q1,5 -1,9M596,366l0,6" stroke="#c9793a" stroke-width="2.6" opacity=".6"/>
<path d="${blob(184, 436, 30, 4, R(14), 8, .2, -.3)}" fill="#f4c98a" stroke="none" opacity=".3"/>
</g>
`;
// bow casting deck with the cleat and two peeling bumper stickers
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M${pt(dkL)}Q520,366 ${pt(dkR)}l-1,7Q520,374 ${n(dkL[0] + 1)},${n(dkL[1] + 7)}Z" fill="#33414f" stroke="${OL}" stroke-width="2.6"/>
<path d="${deck}" fill="url(#${N}dk)" stroke="${OL}" stroke-width="3.2"/>
<g clip-path="url(#${N}deck)">
<path d="${blob(470, 362, 60, 9, R(21), 9, .2, -.3)}" fill="#f1f5ea" opacity=".45"/>
<path d="${blob(590, 384, 70, 8, R(22), 9, .2, .25)}" fill="#6b4a7a" opacity=".25"/>
<path d="${blob(548, 381, 13, 4.5, R(23), 8, .2)}" fill="#7f979a" opacity=".9"/><path d="M537,380q10,-6 22,-1" fill="none" stroke="#f6faf0" stroke-width="1.5" opacity=".8"/>
<path d="M${pt(dkL)}Q520,366 ${pt(dkR)}" fill="none" stroke="${OL}" stroke-width="4" stroke-dasharray=".1 15" transform="translate(0,-6)"/>
<path d="M${pt(dkL)}Q520,366 ${pt(dkR)}" fill="none" stroke="#f6faf0" stroke-width="1.4" stroke-dasharray=".1 15" transform="translate(-.8,-6.900)"/>
</g>
<path d="M410,372L466,356L475,369L418,387Z" fill="#e0934a" stroke="${OL}" stroke-width="2.2"/>
<path d="M416,375.500L466,361.500L469.500,366.500L420,381Z" fill="#fff1c9"/>
<path d="M430,376C434,369.500 444,367.500 451,371L457,366L456.500,376.500L451,373.500C444,378.500 435,379.500 430,376Z" fill="#c8483c"/>
<path d="M466,356L475,369L466,367Z" fill="#f1ead8" stroke="${OL}" stroke-width="1.8"/>
<path d="M475,369L466,367L465,372Z" fill="#33414f" opacity=".5" stroke="none"/>
<path d="M570,362C582,355 606,358 616,366C622,372 612,378 598,379C584,380 568,376 566,370C565,367 567,364 570,362Z" fill="#8a5a8f" stroke="${OL}" stroke-width="2.2"/>
<path d="M574,364.500C584,359 602,361 611,367C614,370.500 606,375 596,375.500C584,376 572,373 571,369C570.500,367 572,365.500 574,364.500Z" fill="none" stroke="#ffd98a" stroke-width="1.6"/>
<path d="M583,368.500l5,-4.500l1.500,3.800l5,-1l-3.200,3.500l3,2.800l-5,.2l-2,3.200l-1.500,-3.800l-4.800,-.5Z" fill="#ffd98a"/>
<path d="M566,370C565,366 568,363 572,361L576,367Z" fill="#dcbe89" stroke="${OL}" stroke-width="1.8"/>
<path d="${blob(520, 359, 15, 3, R(41), 8, .1)}" fill="#33414f" opacity=".6"/>
<path d="M496,351C495,346.500 501,344.500 507,345.500L533,345.500C539,344.500 545,346.500 544,351C543,354.500 538,355 534,352.500L530,357.500L510,357.500L506,352.500C502,355 497,354.500 496,351Z" fill="#4a5f6c" stroke="${OL}" stroke-width="3"/>
<path d="M501,348.500C507,347.500 531,347.500 539,348.500" fill="none" stroke="#e3efe6" stroke-width="1.8"/>
<path d="M512,354l.1,0M528,354l.1,0" stroke="#cfdcd2" stroke-width="2.4"/>
</g>
`;
o += `<path d="${outline}" fill="none" stroke="${OL}" stroke-width="5.6" stroke-linejoin="round"/>\n`;
// cup holder clipped to the right gunwale, dented can in it
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M671,402L676,388L708,392L711,406" fill="none" stroke="${OL}" stroke-width="7"/>
<path d="M671,402L676,388L708,392L711,406" fill="none" stroke="#56757a" stroke-width="3"/>
<path d="M678,372C677,369 702,368.500 703,372L704,385C700,387 702,392 705,396L705,409C698,413 684,413 678,409Z" fill="url(#${N}can)" stroke="${OL}" stroke-width="3.2"/>
<path d="M678.500,383C686,386 696,386 704,384L705,396C698,399 686,399 678.500,396Z" fill="#fff1c9"/>
<path d="M684,390.500C687,387.500 693,387.500 696,390.500C693,393.500 687,393.500 684,390.500Z" fill="#c8483c"/>
<path d="M682,375L682.500,407" stroke="#f4a08a" stroke-width="2.4" opacity=".8"/>
<path d="${blob(690.5, 371.500, 12.5, 3.6, R(31), 10, .04)}" fill="#cfdcd2" stroke="${OL}" stroke-width="2.4"/>
<path d="${blob(692, 371.500, 4.4, 1.5, R(32), 7, .1)}" fill="#33414f"/>
<path d="M686,370.500l5,-.500" stroke="#f6faf0" stroke-width="1.4"/>
<path d="${blob(690.5, 408, 17.5, 6, R(33), 10, .04)}" fill="none" stroke="${OL}" stroke-width="7"/>
<path d="M673,407.500C675,414 706,414.500 708,408" fill="none" stroke="#33414f" stroke-width="3.4"/>
<path d="M674,406.500C678,411.500 690,412.500 698,411.500" fill="none" stroke="#7f979a" stroke-width="1.4"/>
</g>
`;
o = o.replace(/(\d)\.(\d)00\b/g, '$1.$2');
save('boat-2', o);
