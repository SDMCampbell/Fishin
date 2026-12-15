// scratch: report geometric bbox (plus stroke allowance) of each class group, to catch anything cut off by the viewBox
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const f of process.argv.slice(2)) {
    const svg = fs.readFileSync(f, 'utf8');
    await p.setContent(`<div style="width:360px;height:520px">${svg}</div>`);
    const res = await p.evaluate(() => {
      const out = {};
      const root = document.querySelector('svg');
      for (const g of root.querySelectorAll(':scope > g')) {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const el of g.querySelectorAll('path,circle,ellipse')) {
          if (el.closest('clipPath') || el.closest('[clip-path]')) continue;
          const bb = el.getBBox(); const sw = (parseFloat(el.getAttribute('stroke-width')) || 0) / 2 * (el.getAttribute('stroke') ? 1 : 0);
          const m = el.getCTM ? el.getCTM() : null;
          // account for element-level rotate transforms by sampling corners
          const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]];
          const sm = root.getCTM().inverse().multiply(m);
          for (const [x, y] of pts) { const X = sm.a * x + sm.c * y + sm.e, Y = sm.b * x + sm.d * y + sm.f; x0 = Math.min(x0, X - sw); y0 = Math.min(y0, Y - sw); x1 = Math.max(x1, X + sw); y1 = Math.max(y1, Y + sw); }
        }
        out[g.getAttribute('class')] = [x0, y0, x1, y1].map(v => Math.round(v * 10) / 10);
      }
      return out;
    });
    console.log(path.basename(f), JSON.stringify(res));
  }
  await b.close();
})();
