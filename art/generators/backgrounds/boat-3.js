const { R, n, P, sm, smS, blob, save } = require('./lib.js');
const G = require('./boatgeo.js');
const N = 'boat-3-', OL = '#2c222b';
const pt = a => P(a[0], a[1]);
const { outerL, outerR, fwd, rev, sub, at, ext, Q, mir } = G;
const eOL = ext(outerL), eOR = ext(outerR);
const outline = `M${pt(eOL)}L110,450${fwd(outerL)}${rev(outerR)}L${pt(eOR)}`;
const hull = outline + 'Z';
// turf edge: a trim band's width inside the outer edge
const trimL = Q([134, 450], [326, 390], [520, 345]), trimR = mir(trimL);
const eTL = ext(trimL), eTR = ext(trimR);
const turf = `M${pt(eTL)}L134,450${fwd(trimL)}${rev(trimR)}L${pt(eTR)}Z`;
// railing: the deck edge scaled toward the horizon (so its height obeys the perspective)
const up = (p, k) => [p[0], 190 + (p[1] - 190) * k];
const railQ = (q, k) => Q(up(q.p0, k), up(q.p1, k), up(q.p2, k));
const topL = railQ(outerL, .8), topR = mir(topL), midL = railQ(outerL, .9), midR = mir(midL);
const TG = .7;                        // railings stop here: an open gate at the bow
const posts = [.0, .26, .5, TG];

let o = `<defs>
<clipPath id="${N}turf"><path d="${turf}"/></clipPath>
<linearGradient id="${N}tf" x1="0" y1="345" x2="0" y2="456" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3f7350"/><stop offset=".45" stop-color="#5a8f55"/><stop offset="1" stop-color="#76a85a"/></linearGradient>
<linearGradient id="${N}tr" x1="110" y1="0" x2="930" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d3dfd4"/><stop offset=".5" stop-color="#b4c6c0"/><stop offset="1" stop-color="#8fa5a6"/></linearGradient>
<radialGradient id="${N}glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset=".5" stop-color="#f4a05a" stop-opacity=".25"/><stop offset="1" stop-color="#f4a05a" stop-opacity="0"/></radialGradient>
<radialGradient id="${N}bg"><stop offset="0" stop-color="#fff1c9" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
<linearGradient id="${N}fb" x1="676" y1="380" x2="730" y2="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f6a3ac"/><stop offset=".55" stop-color="#e2717f"/><stop offset="1" stop-color="#a8507a"/></linearGradient>
</defs>
`;
// deck slab + aluminium trim
o += `<path d="${hull}" fill="url(#${N}tr)" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>\n`;
o += `<path d="M122,451Q321,387 520,340.500Q719,387 918,451" fill="none" stroke="${OL}" stroke-width="3.6" stroke-dasharray=".1 19" stroke-linecap="round"/>\n`;
o += `<path d="M118,449Q318,385.500 514,339" fill="none" stroke="#f6faf0" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>\n`;
// astroturf
o += `<path d="${turf}" fill="url(#${N}tf)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>\n`;
{
  let s = `<g clip-path="url(#${N}turf)">`;
  // mowing stripes toward the vanishing point
  const xs = [60, 210, 330, 450, 570, 690, 810, 960], top = x => 520 + (x - 520) * .58;
  for (let i = 0; i < xs.length - 1; i += 2) s += `<path d="M${xs[i]},458L${n(top(xs[i]))},345L${n(top(xs[i + 1]))},345L${xs[i + 1]},458Z" fill="#8fbf5a" opacity=".2"/>`;
  s += `<path d="${blob(520, 356, 120, 12, R(3), 9, .18)}" fill="#33515a" opacity=".4"/>`;
  s += `<path d="M112,458L134,450${fwd(trimL)}L524,356Q400,384 250,458Z" fill="#33515a" opacity=".32"/>`;
  s += `<path d="${blob(600, 430, 110, 13, R(5), 10, .22)}" fill="#b7e36a" opacity=".2"/>`;
  // blades: tufts get bigger toward the viewer
  const r = R(17); let dk = '', lt = '';
  for (let y = 352; y < 456; y += 5 + (y - 345) * .1) {
    const s2 = (y - 335) / 120, half = (y - 345) / 105 * 390 + 4;
    for (let x = 520 - half + r() * 16; x < 520 + half; x += (9 + 34 * s2) * (.6 + r() * .9)) {
      const h = 2.2 + 5 * s2, w = 1.6 + 3 * s2, yy = y + (r() - .5) * 4;
      const d = `M${P(x, yy)}l${n(-w * .6)},${n(-h)}M${P(x + w * .5, yy)}l${n(w * .5)},${n(-h * .8)}`;
      if (r() < .55) dk += d; else lt += d;
    }
  }
  s += `<path d="${dk}" fill="none" stroke="#2f5a48" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>`;
  s += `<path d="${lt}" fill="none" stroke="#b7e36a" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
  o += s + `</g>\n`;
}
// the turf is peeling up at the nose: bare deck, a curl and a staple
o += `<g stroke-linejoin="round" stroke-linecap="round"><path d="M520,345L498,350.500Q512,354 524,351.500L536,349Z" fill="#a9bcb8" stroke="${OL}" stroke-width="2.4"/>
<path d="M498,350.500Q512,354 524,351.500Q528,358 518,360Q506,359 498,350.500Z" fill="#dcbe89" stroke="${OL}" stroke-width="2.4"/>
<path d="M506,354.500q8,3 14,1.500" fill="none" stroke="#bfa878" stroke-width="1.4"/>
<path d="M526,347.500l5,-1" stroke="${OL}" stroke-width="2"/></g>
`;
o += `<path d="${outline}" fill="none" stroke="${OL}" stroke-width="5.6" stroke-linejoin="round"/>\n`;

// lost flip-flop
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="${blob(455, 425, 25, 7.5, R(61), 9, .1, -.12)}" fill="#33515a" opacity=".45" transform="translate(3,3.500)"/>
<path d="M431,426C430,420 440,417 452,416.500C466,416 480,418 480,423.500C480,429 468,432.500 454,433C442,433.500 432,431 431,426Z" fill="#e0934a" stroke="${OL}" stroke-width="2.6"/>
<path d="M436,425C437,421.500 444,419.500 452,419" fill="none" stroke="#ffd98a" stroke-width="1.8"/>
<path d="M447,429C452,422 458,419 467,421M467,421C466,425 462,429 458,431.500" fill="none" stroke="${OL}" stroke-width="5"/>
<path d="M447,429C452,422 458,419 467,421M467,421C466,425 462,429 458,431.500" fill="none" stroke="#4a8a90" stroke-width="2.2"/>
</g>
`;

// chrome railings with an open gate at the bow
function railing(top, mid, edge, sideSign) {
  const tube = `M${pt(ext2(top))}L${pt(top.p0)}${sub(top, 0, TG)}`;
  const tubeM = `M${pt(ext2(mid))}L${pt(mid.p0)}${sub(mid, 0, TG)}`;
  let ps = '';
  for (const t of posts) { const a = at(top, t), b = at(edge, t); ps += `M${pt(a)}L${P(b[0], b[1] + 1)}`; }
  let s = `<path d="${tubeM}" stroke="${OL}" stroke-width="4.600"/><path d="${tubeM}" stroke="#93a9a8" stroke-width="2"/>`;
  s += `<path d="${ps}" stroke="${OL}" stroke-width="7"/><path d="${ps}" stroke="#b4c6c0" stroke-width="3.400"/><path d="${ps}" stroke="#f6faf0" stroke-width="1.200" transform="translate(-.9,0)"/>`;
  s += `<path d="${tube}" stroke="${OL}" stroke-width="8"/><path d="${tube}" stroke="#c3d2ca" stroke-width="4.400"/>`;
  s += `<path d="${tube}" stroke="#f6faf0" stroke-width="1.500" transform="translate(0,-1.200)"/><path d="${tube}" stroke="#6b4a7a" stroke-width="1.200" opacity=".5" transform="translate(0,1.500)"/>`;
  return s;
}
// extend rail start off the side of the frame
function ext2(q) { const t = G.tan(q, 0); const k = (q.p0[0] < 520 ? (-20 - q.p0[0]) : (1060 - q.p0[0])) / t[0]; return [q.p0[0] + t[0] * k, q.p0[1] + t[1] * k]; }
o += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${railing(topL, midL, outerL)}${railing(topR, midR, outerR)}</g>\n`;

// string lights sagging between the posts
{
  const cols = ['#ffd98a', '#d9737a', '#b7e36a', '#f4a05a', '#92d0c8'];
  let wire = '', bulbs = '', glows = '', ci = 0;
  for (const top of [topL, topR]) {
    for (let i = 0; i < posts.length - 1; i++) {
      const a = at(top, posts[i]), b = at(top, posts[i + 1]);
      const sag = 7 + (a[1] - 300) * .09, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2];
      wire += `M${pt(a)}Q${pt(c)} ${pt(b)}`;
      const nb = i === 0 ? 3 : 2;
      for (let j = 1; j <= nb; j++) {
        const t = j / (nb + 1), x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1];
        const k = .75 + (y - 330) / 110, col = cols[ci++ % cols.length];
        glows += `<circle cx="${n(x)}" cy="${n(y + 5 * k)}" r="${n(11 * k)}" fill="url(#${N}bg)"/>`;
        bulbs += `<path d="M${P(x - 1.6 * k, y)}l${n(3.2 * k)},0l${n(.4 * k)},${n(2.4 * k)}c${n(3.4 * k)},${n(2 * k)} ${n(2.6 * k)},${n(7.6 * k)} ${n(-2 * k)},${n(7.6 * k)}c${n(-4.6 * k)},0 ${n(-5.4 * k)},${n(-5.600 * k)} ${n(-2 * k)},${n(-7.6 * k)}z" fill="${col}" stroke="${OL}" stroke-width="${n(1.3 + .5 * k)}" stroke-linejoin="round"/>`;
        bulbs += `<path d="M${P(x - 1.4 * k, y + 4.4 * k)}q${n(.3 * k)},${n(-1.6 * k)} ${n(1.6 * k)},${n(-2 * k)}" fill="none" stroke="#fff" stroke-width="${n(.9 + .3 * k)}" stroke-linecap="round" opacity=".85"/>`;
      }
    }
  }
  o += `<path d="${wire}" fill="none" stroke="${OL}" stroke-width="1.800" stroke-linecap="round"/>\n${glows}\n${bulbs}\n`;
}

// tiki torch lashed to the left rail (the one thing allowed above y=325)
{
  const b = at(outerL, .5);  // foot on the deck edge by a post
  o += `<g stroke-linejoin="round" stroke-linecap="round">
<circle cx="292" cy="272" r="31" fill="url(#${N}glow)"/>
<path d="M${n(b[0] + 3)},${n(b[1])}L292,298" stroke="${OL}" stroke-width="9.600"/>
<path d="M${n(b[0] + 3)},${n(b[1])}L292,298" stroke="#c9963f" stroke-width="5.400"/>
<path d="M${n(b[0] + 1.6)},${n(b[1] - 4)}L290.600,300" stroke="#f4dba0" stroke-width="1.500"/>
<path d="M300,362l7,1M297.500,338l7,1M295,316l7,1" stroke="${OL}" stroke-width="2"/>
<path d="M302,371l9,3M302,375l9,-1" stroke="#f1ead8" stroke-width="2.600"/>
<g transform="translate(2,8)">
<path d="M278,272C276,281 282,293 291,294.500C300,295 306,284 305,273C297,276 286,275.500 278,272Z" fill="#b98455" stroke="${OL}" stroke-width="3.200"/>
<path d="M281,277l8,14M289,277l8,13M297,277l5,9M303,277l-8,14M295,277l-8,13M287,277l-5,9" stroke="#794b46" stroke-width="1.400"/>
<path d="${blob(291.5, 272.500, 14.5, 4, R(71), 10, .05)}" fill="#dcbe89" stroke="${OL}" stroke-width="3"/>
<path d="M283,271.500C280,263 285,259 286,252C290,255 291,258 291,261C294,256 293,250 291,246C299,251 304,259 301,267C300,270 298,272 292,273C288,273.500 285,273 283,271.500Z" fill="#f4a05a" stroke="#c8483c" stroke-width="2.600"/>
<path d="M287,271C285.500,266 288,263 289.500,260C291.500,263 292,265 292,267C294,264.500 294.500,261.500 294,259C297.500,263 298,267.500 296,270C294,272.500 289,272.500 287,271Z" fill="#ffd98a"/>
<path d="M290,271.500C289.500,269 291,267.500 292,266C293.500,268 294,270 293,271.500Z" fill="#fff8e0"/>
<path d="M303,250l.1,0M280,256l.1,0" stroke="#ffd98a" stroke-width="2.400"/>
</g>
</g>
`;
}

// plastic flamingo on wire legs, right side
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="${blob(706, 440, 26, 5, R(81), 9, .12)}" fill="#2f5a48" opacity=".55"/>
<path d="M698,412L694,440M712,412L716,440" stroke="${OL}" stroke-width="4.400"/>
<path d="M698,412L694,440M712,412L716,440" stroke="#93a9a8" stroke-width="1.800"/>
<path d="M682,392C672,385 668,372 674,362C679,354 690,352 695,358" fill="none" stroke="${OL}" stroke-width="13"/>
<path d="M676,400C680,388 694,381 710,382C726,383 738,390 744,400C737,402 733,407 729,412C718,418 696,418 686,412C680,409 676,405 676,400Z" fill="url(#${N}fb)" stroke="${OL}" stroke-width="3.600"/>
<path d="M682,392C672,385 668,372 674,362C679,354 690,352 695,358" fill="none" stroke="#ec8794" stroke-width="7.400"/>
<path d="M679,389C671,382 669,372 674,364" fill="none" stroke="#fbc0c4" stroke-width="2.200"/>
<path d="M686,396C694,388 708,386 720,389" fill="none" stroke="#fbc0c4" stroke-width="2.600"/>
<path d="M700,400C710,396 724,398 734,404C728,410 716,412 706,409" fill="#c9596f" stroke="${OL}" stroke-width="2.200"/>
<path d="M708,403.500C714,402 720,402.500 726,405" fill="none" stroke="#a8507a" stroke-width="1.600"/>
<path d="M686,354C690,348 700,348 703,354C705,359 701,364 695,364C690,364 685,360 686,354Z" fill="#ec8794" stroke="${OL}" stroke-width="3.200"/>
<path d="M701,353C708,353 713,357 713,364C713,368 711,370 709,371C709,366 706,362 700,361Z" fill="#fff1c9" stroke="${OL}" stroke-width="2.600"/>
<path d="M710,362C712,364 713,367 709,371C709,368 708,365 706,363Z" fill="${OL}"/>
<path d="${blob(694, 354.500, 3.2, 3, R(82), 7, .1)}" fill="#fff1c9" stroke="${OL}" stroke-width="1.600"/>
<path d="M694.500,355l.1,0" stroke="${OL}" stroke-width="2.200"/>
<path d="M689,350.500l7,-.5" stroke="${OL}" stroke-width="2"/>
</g>
`;
o = o.replace(/(\d)\.(\d)00\b/g, '$1.$2');
save('boat-3', o);
