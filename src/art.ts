// Registry of every painted SVG in src/art, inlined at build time.
const raw = import.meta.glob('./art/**/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const byKey: Record<string, string> = {};
for (const [path, src] of Object.entries(raw)) {
  // "./art/enemies/boot.svg" -> "enemies/boot"
  const key = path.replace('./art/', '').replace('.svg', '');
  byKey[key] = src.replace(/<\?xml[^>]*\?>/, '').trim();
}

let uidCounter = 0;

/** SVG markup for an asset. Pass unique=true when the same asset may be on screen twice:
 *  its ids get a suffix so gradients and clip paths don't collide. */
export function svgMarkup(key: string, unique = false): string {
  const src = byKey[key];
  if (!src) throw new Error(`missing art: ${key}`);
  if (!unique) return src;
  const sfx = `-u${++uidCounter}`;
  return src
    .replace(/\bid="([^"]+)"/g, (_m, id) => `id="${id}${sfx}"`)
    .replace(/url\(#([^)]+)\)/g, (_m, id) => `url(#${id}${sfx})`)
    .replace(/href="#([^"]+)"/g, (_m, id) => `href="#${id}${sfx}"`);
}

/** A <div> wrapping the inline SVG, ready to position with CSS. */
export function artEl(key: string, className = '', unique = false): HTMLDivElement {
  const d = document.createElement('div');
  d.className = `art ${className}`.trim();
  d.innerHTML = svgMarkup(key, unique);
  return d;
}

export function hasArt(key: string): boolean {
  return key in byKey;
}

/** Small icon as an <img>-like span (inline svg). */
export function icon(name: string, className = 'icon'): string {
  return `<span class="${className}" aria-hidden="true">${svgMarkup('icons/' + name, true)}</span>`;
}
