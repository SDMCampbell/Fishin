const fs = require('fs'), path = require('path');
const L = require('./lib.cjs');
const { r, pt, sm, mk, ID, O, st, fl, ln, blob, line, poly, lines, blobs, circ, dots, ell, C, W, P, ARMROT, forearm, sleeve, svg } = L;
const H = require('./hands.cjs');
const I = require('./items.cjs');
const OUT = '/home/user/Fishin/src/art/arms';
const only = process.argv.slice(2);
const files = {};

const g = (cls, body) => `<g class="${cls}" stroke-linejoin="round" stroke-linecap="round">\n${body}\n</g>`;

files.fist = n => {
  const M = mk(-13, W);
  const f = H.fist(M);
  return svg(n, '', g('arm', forearm(n) + f.body + f.thumb + sleeve(n)));
};
files.knuckles = n => {
  const M = mk(-13, W);
  const f = H.fist(M);
  return svg(n, '', g('arm', forearm(n) + f.body + sleeve(n)) + '\n' + g('item', I.knuckles(M)) + '\n' + g('fingers', f.thumb));
};
files.open = n => {
  const M = mk(-11, W);
  return svg(n, '', g('arm', forearm(n) + H.open(M) + sleeve(n)));
};
files.cig = n => {
  const M = mk(10, W);
  const h = H.cig(M);
  return svg(n, '', g('arm', forearm(n) + h.back + sleeve(n)) + '\n' + g('item', I.cig(M)) + '\n' + g('fingers', h.front));
};
for (const [name, cfg] of Object.entries(I.grips || {})) {
  files[name] = n => {
    const M = mk(cfg.rot, W);
    const h = H.grip(M, cfg);
    return svg(n, cfg.defs ? cfg.defs(n, M) : '', g('arm', forearm(n) + h.back + sleeve(n)) + '\n' + g('item', cfg.item(M, n)) + '\n' + g('fingers', h.front + (cfg.over ? cfg.over(M, n) : '')));
  };
}

for (const [name, fn] of Object.entries(files)) {
  if (only.length && !only.includes(name)) continue;
  const s = fn(name);
  fs.writeFileSync(path.join(OUT, name + '.svg'), s);
  console.log(name, (s.length / 1024).toFixed(1) + ' KB');
}
