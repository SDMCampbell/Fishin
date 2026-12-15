#!/usr/bin/env node
// Lint art SVGs against the rules in art/STYLE.md. Usage: node tools/check-svg.cjs file.svg [...]
const fs = require('fs'), path = require('path');
let bad = 0;
for (const f of process.argv.slice(2)) {
  const s = fs.readFileSync(f, 'utf8'), name = path.basename(f, '.svg'), errs = [];
  if (/<style/i.test(s)) errs.push('no <style> blocks');
  if (/<script/i.test(s)) errs.push('no <script>');
  if (/<image/i.test(s)) errs.push('no <image>');
  if (/<text/i.test(s)) errs.push('no <text> (draw letters as paths)');
  if (/<filter/i.test(s)) errs.push('no <filter>');
  if (/href\s*=\s*["']https?:/i.test(s)) errs.push('no external refs');
  if (!/viewBox=/.test(s)) errs.push('missing viewBox');
  const ids = [...s.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  for (const id of ids) if (!id.startsWith(name + '-')) errs.push(`id "${id}" must start with "${name}-"`);
  if (new Set(ids).size !== ids.length) errs.push('duplicate ids');
  if (/\/enemies\//.test(f)) for (const c of ['body', 'face face-idle', 'face face-talk', 'face face-hurt'])
    if (!s.includes(`class="${c}"`)) errs.push(`missing <g class="${c}">`);
  const kb = (s.length / 1024).toFixed(1);
  if (s.length > 45 * 1024) errs.push(`too big (${kb} KB > 45 KB)`);
  if (errs.length) { bad++; console.log(`FAIL ${f} (${kb} KB)\n  - ` + errs.join('\n  - ')); }
  else console.log(`ok   ${f} (${kb} KB)`);
}
process.exit(bad ? 1 : 0);
