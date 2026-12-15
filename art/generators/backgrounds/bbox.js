// scratch: alpha bounding box of each SVG (rendered at 1 unit = 1px)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const f of process.argv.slice(2)) {
    const svg = fs.readFileSync(f, 'utf8'); const vb = svg.match(/viewBox="0 0 (\d+) (\d+)"/); const w = +vb[1], h = +vb[2];
    const res = await p.evaluate(async ({ svg, w, h }) => {
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `));
      await img.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1, opaqueRows = 0;
      const colTop = new Array(w).fill(h);
      for (let y = 0; y < h; y++) { let full = true; for (let x = 0; x < w; x++) { const a = d[(y * w + x) * 4 + 3]; if (a > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (y < colTop[x]) colTop[x] = y; } if (a < 250) full = false; } if (full) opaqueRows++; }
      // top-most row per 80px column band
      const bands = []; for (let x = 0; x < w; x += 80) bands.push(Math.min(...colTop.slice(x, x + 80)));
      let firstOpaque = -1; for (let y = 0; y < h && firstOpaque < 0; y++) { let full = true; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] < 250) { full = false; break; } if (full) firstOpaque = y; }
      return { bbox: [x0, y0, x1, y1], opaqueRows, firstOpaque, bands };
    }, { svg, w, h });
    console.log(f.split('/').pop(), JSON.stringify(res));
  }
  await b.close();
})();
