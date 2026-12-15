// scratch: zoomed crop of the hand area for close inspection
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const args = process.argv.slice(2); const out = args.shift();
  let vb = '20 0 300 360', w = 600, h = 720;
  if (args[0] && args[0].startsWith('vb=')) { vb = args.shift().slice(3); const q = vb.split(' ').map(Number); h = Math.round(w * q[3] / q[2]); }
  const cells = args.map(f => `<div style="width:${w}px;height:${h}px;background:#3f6d75">${fs.readFileSync(f, 'utf8').replace(/viewBox="[^"]+"/, `viewBox="${vb}" width="${w}" height="${h}"`)}</div>`).join('');
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(`<body style="margin:0;background:#222"><div id="g" style="display:grid;grid-template-columns:repeat(2,${w}px);gap:6px;padding:6px">${cells}</div>`);
  await (await p.$('#g')).screenshot({ path: out }); await b.close(); console.log('wrote', out);
})();
