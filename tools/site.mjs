// Builds site/ for publishing. Lean mode (Samuel, 2026-12-15): the published artifact is
// only the current best build. Old playable snapshots are no longer kept; the written
// round log stays in versions/timeline.json and old builds live in git history.
import fs from 'node:fs';
import path from 'node:path';
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const out = path.join(root, 'site');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const tl = JSON.parse(fs.readFileSync(path.join(root, 'versions/timeline.json'), 'utf8'));
fs.copyFileSync(path.join(root, 'dist/index.html'), path.join(out, 'index.html'));
console.log(`site/ built: best v${tl.current_best} (single build)`);
