// Assemble the publishable site in site/:
//   index.html     = the current best version (the default)
//   timeline.html  = visitor-facing timeline, with timeline.json inlined
//   versions/vN/   = every evaluated snapshot
import fs from 'fs';
import path from 'path';
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const out = path.join(root, 'site');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const tl = JSON.parse(fs.readFileSync(path.join(root, 'versions/timeline.json'), 'utf8'));
fs.cpSync(path.join(root, 'versions'), path.join(out, 'versions'), { recursive: true });
fs.copyFileSync(path.join(root, `versions/v${tl.current_best}/index.html`), path.join(out, 'index.html'));
const page = fs.readFileSync(path.join(root, 'site-src/timeline.html'), 'utf8')
  .replace('__TIMELINE_DATA__', () => JSON.stringify(tl).replace(/</g, '\\u003c'));
fs.writeFileSync(path.join(out, 'timeline.html'), page);
console.log(`site/ built: best v${tl.current_best}, ${tl.versions.length} versions`);
