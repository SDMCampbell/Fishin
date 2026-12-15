// scratch: show a PNG upscaled with nearest-neighbour so small renders can be inspected
const { chromium } = require('/home/user/Fishin/node_modules/playwright');
const fs = require('fs');
(async () => {
  const [src, out, scale] = process.argv.slice(2);
  const b64 = fs.readFileSync(src).toString('base64');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.setContent(`<body style="margin:0;background:#3f6d75"><img id="i" src="data:image/png;base64,${b64}" style="image-rendering:pixelated;transform-origin:0 0"></body>`);
  await page.evaluate(k => { const i = document.getElementById('i'); i.style.width = i.naturalWidth * k + 'px'; }, +scale);
  await (await page.$('#i')).screenshot({ path: out });
  await browser.close();
})();
