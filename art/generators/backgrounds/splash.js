const { R, n, P, sm, smS, blob, save } = require('./lib.js');
const N = 'splash-', OL = '#2e3a52';
// back ring of foam (seen through the gap in the middle): lower, paler
const bump = (v, hs) => { let d = ''; for (let i = 0; i < v.length - 1; i++) { const a = v[i], b = v[i + 1], h = hs[i % hs.length]; d += `C${P(a[0] + 1, a[1] - h)} ${P(b[0] - 1, b[1] - h * .9)} ${P(b[0], b[1])}`; } return d; };
const V = [[60, 63], [94, 68], [132, 73], [174, 76], [218, 76], [260, 73], [300, 68], [338, 61]];
const main = `M22,100C7,91 5,70 13,54C17,40 27,27 41,22C52,19 59,29 53,38C47,46 50,56 60,63` + bump(V, [19, 21, 17, 20, 16, 21, 18]) +
  `C345,53 347,43 343,35C338,24 348,13 361,17C377,22 389,42 391,62C393,80 389,94 377,101C340,112.5 250,115 200,114.5C150,115 60,112.5 22,100Z`;
// front row of lumps
const F = [[20, 94], [58, 96], [100, 99.5], [146, 101.5], [196, 102.5], [246, 101.5], [292, 99.5], [336, 96], [378, 94]];
const front = `M${P(F[0][0], F[0][1])}` + bump(F, [15, 18, 14, 17, 15, 18, 14, 16]);
const drop = (x, y, rot, k, fill = '#f7f5ea') => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})"><path d="M0,-9C3,-4 6,-1 6,3C6,7 3,9 0,9C-3,9 -6,7 -6,3C-6,-1 -3,-4 0,-9Z" fill="${fill}" stroke="${OL}" stroke-width="${n(3.2 / k)}" stroke-linejoin="round"/><path d="M-2.600,3.500C-3,1.500 -2,-.5 -.8,-2" fill="none" stroke="#fff" stroke-width="${n(1.6 / k)}" stroke-linecap="round"/></g>`;

let o = `<defs>
<clipPath id="${N}c"><path d="${main}"/></clipPath>
<linearGradient id="${N}g" x1="0" y1="20" x2="0" y2="118" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f4f6ec"/><stop offset="1" stop-color="#d6ebe0"/></linearGradient>
</defs>
`;
// back rim of the ring, peeking over the middle
o += `<path d="M84,74C110,52 150,46 200,46C250,46 292,52 318,72C290,84 110,86 84,74Z" fill="#b9dccc" stroke="${OL}" stroke-width="4" stroke-linejoin="round" opacity=".9"/>\n`;
o += `<path d="M100,70C124,56 160,51.500 200,51.500C226,51.500 250,53.500 270,58" fill="none" stroke="#f7f5ea" stroke-width="3" stroke-linecap="round" opacity=".9"/>\n`;
// flying droplets
o += `<g stroke="${OL}" stroke-width="3.600" stroke-linejoin="round"><path d="M70,68C66,52 71,36 81,22C89,36 96,50 100,66Z" fill="#dcefe5"/><path d="M334,64C337,50 333,38 325,28C317,40 310,52 306,66Z" fill="#c2e0d4"/></g>
<path d="M76,54C75,46 77,39 80,33M324,40C327,45 328,50 328,55" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>
`;
o += drop(30, 16, -24, 1) + drop(58, 12, -8, .7, '#cfe6dc') + drop(8.5, 38, -40, .62) + drop(112, 34, 10, .55, '#cfe6dc') +
  drop(372, 13, 22, .9) + drop(340, 13, 6, .7, '#cfe6dc') + drop(391, 36, 38, .6) + drop(292, 36, -12, .5) + '\n';
// main foam
o += `<path d="${main}" fill="url(#${N}g)" stroke="${OL}" stroke-width="5.600" stroke-linejoin="round"/>\n`;
o += `<g clip-path="url(#${N}c)">
<path d="${main}" fill="#e2f1e8" transform="translate(8,10)"/>
<path d="${main}" fill="#bfdfd3" transform="translate(15,27)"/>
<path d="${main}" fill="#92c3b8" opacity=".9" transform="translate(22,46)"/>
<path d="${blob(210, 118, 170, 10, R(3), 10, .2)}" fill="#8a7fb0" opacity=".45"/>
</g>
`;
// front lumps: their own light tops, so the ring reads as round
o += `<clipPath id="${N}f"><path d="${front}L384,122L16,122Z"/></clipPath>
<g clip-path="url(#${N}c)"><path d="${front}L384,122L16,122Z" fill="#fdfcf4"/>
<g clip-path="url(#${N}f)"><path d="${front}L384,122L16,122Z" fill="#dcefe5" transform="translate(6,9)"/><path d="${front}L384,122L16,122Z" fill="#b4d9cc" transform="translate(11,19)"/></g>
<path d="${front}" fill="none" stroke="${OL}" stroke-width="3.200" stroke-linejoin="round" stroke-linecap="round"/></g>
`;
// inner lines, bubbles, sparkle
o += `<g fill="none" stroke="${OL}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">
<path d="M24,58C27,48 33,40 40,36M352,34C358,30 364,31 368,35M96,68C100,74 99,80 95,84M218,76C222,81 221,85 218,88M300,68C304,73 304,78 301,82M374,60C378,68 378,78 374,86"/>
</g>
<g fill="#f7f5ea" stroke="${OL}" stroke-width="2.400"><circle cx="150" cy="108.500" r="3.600"/><circle cx="268" cy="108" r="3"/><circle cx="66" cy="106" r="2.600"/><circle cx="330" cy="106" r="2.800"/></g>
<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M18,62C20,50 28,36 38,30M70,56C74,52 80,51 85,53M110,60C114,56 120,55 125,57M192,66C196,62 202,61 207,63M272,58C276,54 282,53 287,55M350,26C354,22 360,22 364,24M36,90C40,86 46,85 51,87M120,93.500C124,89.500 130,88.500 135,90.500M218,95.500C222,91.500 228,90.500 233,92.500M312,92C316,88 322,87 327,89"/></g>
`;
o = o.replace(/(\d)\.(\d)00\b/g, '$1.$2');
save('splash', o, '0 0 400 120');
