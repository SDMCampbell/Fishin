// scratch: stack SVG layers and screenshot. node shot.js out.png [--scale 1.5] [--crop x,y,w,h] [--vb "0 0 1040 450"] [--bg "#888"] a.svg b.svg ...
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const args = process.argv.slice(2); const opt = { scale: 1.5, vb: '0 0 1040 450', bg: '#777' }; const files = []; let out;
  for (let i = 0; i < args.length; i++) { const a = args[i]; if (a.startsWith('--')) { opt[a.slice(2)] = args[++i]; continue; } if (!out) out = a; else files.push(a); }
  const [vx, vy, vw, vh] = opt.vb.split(' ').map(Number);
  const crop = opt.crop ? opt.crop.split(',').map(Number) : [vx, vy, vw, vh];
  const sc = +opt.scale;
  const layers = files.map(f => `<div class="l">${fs.readFileSync(f, 'utf8')}</div>`).join('');
  const html = `<!doctype html><style>body{margin:0;background:${opt.bg}}#w{position:relative;width:${crop[2] * sc}px;height:${crop[3] * sc}px;overflow:hidden}
  .l{position:absolute;left:${-(crop[0] - vx) * sc}px;top:${-(crop[1] - vy) * sc}px;width:${vw * sc}px;height:${vh * sc}px}.l svg{width:100%;height:100%;display:block}</style><div id="w">${layers}</div>`;
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  await p.setContent(html); await (await p.$('#w')).screenshot({ path: out }); await b.close(); console.log('wrote', out);
})();
