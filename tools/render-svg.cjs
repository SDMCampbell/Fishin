#!/usr/bin/env node
// Render one or more SVG files to a PNG so art can be eyeballed.
// Usage: node tools/render-svg.cjs out.png a.svg [b.svg ...] [--face idle|talk|hurt] [--bg "#3f6d75"] [--size 400] [--cols 4]
// With several SVGs it makes a contact sheet. --face shows only that .face-* group (enemies).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const args = process.argv.slice(2);
  const opt = { face: 'idle', bg: '#3f6d75', size: 400, cols: 4 };
  const files = [];
  let out = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) { opt[a.slice(2)] = args[++i]; continue; }
    if (!out) out = a; else files.push(a);
  }
  if (!out || !files.length) { console.error('usage: render-svg.cjs out.png a.svg [...]'); process.exit(1); }
  const size = +opt.size, cols = Math.min(+opt.cols, files.length);
  const cells = files.map(f => {
    const svg = fs.readFileSync(f, 'utf8').replace(/<\?xml[^>]*\?>/, '');
    return `<figure><div class="c">${svg}</div><figcaption>${path.basename(f)}</figcaption></figure>`;
  }).join('');
  const html = `<!doctype html><style>
    body{margin:0;background:${opt.bg};font:12px sans-serif;color:#fff}
    .g{display:grid;grid-template-columns:repeat(${cols},${size}px);gap:8px;padding:8px}
    figure{margin:0} .c{width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.12)}
    .c svg{max-width:100%;max-height:100%;width:100%;height:100%}
    .face{display:none} .face.face-${opt.face}{display:inline}
  </style><div class="g">${cells}</div>`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.setContent(html);
  const el = await page.$('.g');
  await el.screenshot({ path: out });
  await browser.close();
  if (errs.length) console.error('console errors:', errs.join('\n'));
  console.log('wrote', out);
})();
