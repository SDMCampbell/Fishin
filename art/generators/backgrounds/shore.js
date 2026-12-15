const { R, n, P, sm, smS, blob, cloud, save } = require('./lib.js');
const N = 'shore-';
const RIM = '#b4cdb4';
let o = `<defs>
<linearGradient id="${N}far" x1="0" y1="150" x2="0" y2="194" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4d6478"/><stop offset="1" stop-color="#5b5a7c"/></linearGradient>
<linearGradient id="${N}mid" x1="0" y1="120" x2="0" y2="194" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#33515a"/><stop offset=".6" stop-color="#2f3e4e"/><stop offset="1" stop-color="#3a2d42"/></linearGradient>
<linearGradient id="${N}near" x1="0" y1="120" x2="0" y2="194" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2c3643"/><stop offset=".7" stop-color="#2a2a38"/><stop offset="1" stop-color="#33243a"/></linearGradient>
<radialGradient id="${N}win" cx="377" cy="170" r="20" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
</defs>
`;
// ---- far shore: a low lumpy tree line, lower where the sun sets
{
  const r = R(5); const pts = [[-10, 196]];
  for (let x = -10; x <= 1050; x += 22 + r() * 14) {
    let top = 168 + Math.sin(x / 90) * 4;
    if (x > 610 && x < 790) top = 177 - Math.abs(x - 700) / 90 * 4;       // sun gap
    if (x > 455 && x < 600) top = 173;
    pts.push([x, top + (r() - .5) * 7]);
  }
  pts.push([1050, 196]);
  o += `<path d="${sm(pts, false, 5)}Z" fill="url(#${N}far)"/>\n`;
}
// ---- pines
function pine(x, base, h, w, lean, r, T = 3) {
  const L = [[x - w * .09, base]], Rr = [];
  for (let i = 0; i < T; i++) {
    const f = i / T, yb = base - h * .14 - h * .86 * f, hw = w / 2 * (1 - f * .72), th = h * .86 / T;
    const lx = lean * f;
    L.push([x + lx - hw * (.9 + r() * .25), yb + th * .12 * r()]);
    L.push([x + lx - hw * (.38 + r() * .12), yb - th * (.5 + r() * .15)]);
    Rr.push([x + lx + hw * (.9 + r() * .25), yb + th * .12 * r()]);
    Rr.push([x + lx + hw * (.38 + r() * .12), yb - th * (.5 + r() * .15)]);
  }
  const top = [x + lean + (r() - .5) * 2, base - h];
  const all = [...L, top, ...Rr.reverse(), [x + w * .09, base]];
  // re-order right side properly (tip, notch pairs were pushed bottom-up; reversed gives notch,tip top-down)
  return { d: smS(all, 4.2) + 'Z', rim: smS([...L.slice(1), top].map(p => [p[0] + 1.7, p[1] + .6]), 4.2) };
}
function pines(list, fill, seed, rimOp = .5) {
  const r = R(seed); let body = '', rim = '';
  for (const [x, base, h, w, lean = 0, T = 3] of list) { const p = pine(x, base, h, w, lean, r, T); body += p.d; rim += p.rim; }
  return `<path d="${body}" fill="${fill}"/>\n` + (rimOp ? `<path d="${rim}" fill="none" stroke="${RIM}" stroke-width="1.6" stroke-linecap="round" opacity="${rimOp}"/>\n` : '');
}
// back row (lighter)
o += pines([
  [30, 188, 46, 32, 2], [96, 188, 56, 36, -3, 4], [268, 188, 46, 32, 3],
  [452, 188, 22, 19, 1], [556, 188, 18, 16, 0, 2], [584, 188, 24, 19, 2],
  [760, 188, 26, 22, -2], [884, 188, 42, 30, 2], [944, 188, 58, 36, -3, 4], [1012, 188, 44, 34, 2],
], `url(#${N}mid)`, 3, 0);
// front row (darker)
o += pines([
  [-4, 190, 60, 44, 3, 4], [60, 190, 66, 44, -4, 4], [128, 190, 46, 36, 3], [170, 190, 28, 26, -1],
  [248, 190, 32, 28, -2], [296, 190, 54, 38, 4, 4], [330, 190, 24, 22, 1],
  [548, 190, 22, 19, 2],
  [742, 190, 20, 18, 1, 2], [780, 190, 38, 30, 3], [868, 190, 28, 26, 2],
  [906, 190, 58, 40, 4, 4], [976, 190, 68, 46, -4, 4], [1036, 190, 50, 38, 2],
], `url(#${N}near)`, 7, .5);

// ---- water tower (leaning a touch)
o += `<g transform="translate(0,8) rotate(-3 214 186)">
<path d="M201,150L196,183M229,150L235,183M210,151L208,183M221,151L224,183" fill="none" stroke="#2c3643" stroke-width="3" stroke-linecap="round"/>
<path d="M199,164L233,176M231,164L198,177" fill="none" stroke="#2c3643" stroke-width="1.6" stroke-linecap="round"/>
<path d="M193,131C194,128 236,127 237,131L239,150C232,156 198,156 192,150Z" fill="url(#${N}near)"/>
<path d="M189,132C200,119 207,113 216,111C224,114 231,120 241,132C228,136 202,136 189,132Z" fill="#33515a"/>
<path d="M216,111L216,105" stroke="#2c3643" stroke-width="2" stroke-linecap="round"/>
<path d="M194,139C206,143 226,143 238,139M193,146C206,151 226,151 238,146" fill="none" stroke="#4a6a75" stroke-width="1.6" opacity=".8"/>
<path d="M191,131C200,121 208,115 215,113M195,134L194,149" fill="none" stroke="${RIM}" stroke-width="1.7" stroke-linecap="round" opacity=".6"/>
<path d="M226,142C227,150 229,160 228,168" fill="none" stroke="#6b4a7a" stroke-width="2" stroke-linecap="round" opacity=".7"/>
</g>
`;
// ---- bait shack: crooked, blank sign on the roof, one lit window
o += `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M400,143C402,137 399,133 403,128" fill="none" stroke="#2c3643" stroke-width="4"/>
<path d="M398,128L409,127" stroke="#2c3643" stroke-width="3"/>
<path d="${blob(409, 121, 4, 3.2, R(2), 7, .2)}${blob(415, 116, 5, 4, R(3), 7, .2)}${blob(424, 112, 6.5, 5, R(4), 7, .2)}" fill="#c7d3c4" opacity=".28"/>
<path d="M362,150L360,132M404,146L405,130" stroke="#2c3643" stroke-width="2.6"/>
<path d="M350,135L414,129L416,144L352,150Z" fill="#7d9a96" stroke="#2c3643" stroke-width="2.4"/>
<path d="M354,138L411,132.500" stroke="#c9dcc8" stroke-width="1.6" opacity=".7"/>
<path d="M372,139L396,137M376,144L390,143" stroke="#56757a" stroke-width="1.6" opacity=".7"/>
<path d="M349,190L353,158L421,154L426,190Z" fill="url(#${N}near)"/>
<path d="M343,160C356,152 372,146 388,143C402,146 418,150 432,156L430,161C416,158 402,156 388,156C372,157 358,160 345,165Z" fill="#33515a"/>
<path d="M344,161C358,153 372,148 387,145" fill="none" stroke="${RIM}" stroke-width="1.8" opacity=".6"/>
<path d="M352,166L350,188" stroke="${RIM}" stroke-width="1.5" opacity=".4"/>
<path d="M364,162L363,189M397,160L399,189M410,159L413,189" stroke="#1f2530" stroke-width="1.2" opacity=".7"/>
<circle cx="377" cy="170" r="20" fill="url(#${N}win)"/>
<path d="M369,164L385,163L386,176L370,177Z" fill="#ffd98a" stroke="#2c222b" stroke-width="1.6"/>
<path d="M377.500,164L378,176.500M370,170L385.500,169.500" stroke="#2c222b" stroke-width="1.3"/>
<path d="M371,165.500L376,165L376,168.500L371,169Z" fill="#fff1c9"/>
<path d="M400,190L400,169L411,168L412,190Z" fill="#1f2530"/>
<path d="M400,169L411,168" stroke="${RIM}" stroke-width="1.2" opacity=".4"/>
</g>
`;
// ---- leaning dock
o += `<g stroke-linecap="round">
<path d="M440,161L442,194M466,166L464,194M492,165L496,194M520,173L516,194" stroke="#2a2a38" stroke-width="4.8"/>
<path d="M424,171L526,185" stroke="#2a2a38" stroke-width="6.6"/>
<path d="M425,168.500L524,182" stroke="${RIM}" stroke-width="1.7" opacity=".7"/>
<path d="M438.600,161L440.500,167M490.600,165L492.500,173" stroke="${RIM}" stroke-width="1.5" opacity=".7"/>
<path d="M520,173L525,160" stroke="#2a2a38" stroke-width="2.2"/>
<path d="${blob(525.500, 157.500, 4, 4.2, R(8), 7, .15)}" fill="#c8483c"/>
<path d="M524,156L525.500,155" stroke="#f4c98a" stroke-width="1.4"/>
</g>
`;
// ---- tilted billboard (blank), a bird on top
o += `<g transform="translate(0,6) rotate(-7 820 186)" stroke-linejoin="round" stroke-linecap="round">
<path d="M800,160L797,185M842,160L846,185" stroke="#2c3643" stroke-width="3.6"/>
<path d="M799,170L844,184M843,170L799,185" stroke="#2c3643" stroke-width="1.6"/>
<path d="M784,127L857,125L859,161L786,163Z" fill="#2c3643"/>
<path d="M788,131L853,129L855,157L790,159Z" fill="#84a09a"/>
<path d="M822,130L853,129L855,157L836,158Z" fill="#6d8a8c"/>
<path d="M788,131L812,130.300L803,141Z" fill="#c9dcc8" opacity=".55"/>
<path d="M855,157L843,157.500L853,146Z" fill="#2c3643"/>
<path d="M843,157.500L853,146L847,145Z" fill="#b4cdb4" opacity=".7"/>
<path d="M795,148C808,146 818,150 832,147" fill="none" stroke="#56757a" stroke-width="1.5" opacity=".6"/>
<path d="M784,127L857,125" stroke="${RIM}" stroke-width="1.5" opacity=".6"/>
<path d="M796,126L793,119L803,118M846,125L850,118L841,117" fill="none" stroke="#2c3643" stroke-width="1.8"/>
<path d="M826,125C824,121 827,117 831,118C834,118 835,121 838,121C835,123 833,125 826,125Z" fill="#2c222b"/>
</g>
`;
// ---- the bank
{
  const r = R(9); const pts = [[-10, 196]];
  for (let x = -10; x <= 1050; x += 22 + r() * 16) pts.push([x, 183.5 + (r() - .5) * 3.5]);
  pts.push([1050, 196]);
  o += `<path d="${sm(pts, false, 5)}Z" fill="#2a2a38"/>\n`;
  let reeds = '';
  for (const x of [156, 162, 238, 334, 432, 520, 706, 712, 800, 888]) { const h = 5 + r() * 6, l = (r() - .5) * 5; reeds += `M${x},186q${n(l * .3)},${n(-h * .6)} ${n(l)},${n(-h)}`; }
  o += `<path d="${reeds}" fill="none" stroke="#2a2a38" stroke-width="1.6" stroke-linecap="round"/>\n`;
  let hl = '';
  for (let x = 20; x < 1040; x += 70 + r() * 60) { const w = 14 + r() * 26; hl += `M${n(x)},${n(183.4 + r())}q${n(w / 2)},-1.600 ${n(w)},0`; }
  o += `<path d="${hl.replace(/\.(\d)00/g, '.$1')}" fill="none" stroke="${RIM}" stroke-width="1.2" stroke-linecap="round" opacity=".35"/>\n`;
}
o = o.replace(/(\d)\.(\d)00\b/g, '$1.$2').replace(/(\d)\.500\b/g, '$1.5');
save('shore', o);
