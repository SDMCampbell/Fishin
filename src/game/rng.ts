// Seedable RNG so the balance simulator and tests are repeatable.
export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export let rng: Rng = mulberry32((Date.now() ^ (Math.random() * 1e9)) >>> 0);
export function seedRng(seed: number): void { rng = mulberry32(seed); }
export function setRng(r: Rng): void { rng = r; }

export const roll = (p: number, r: Rng = rng) => r() < p;
export const between = (a: number, b: number, r: Rng = rng) => a + r() * (b - a);
export const intBetween = (a: number, b: number, r: Rng = rng) => Math.floor(a + r() * (b - a + 1));
export function pick<T>(arr: readonly T[], r: Rng = rng): T { return arr[Math.floor(r() * arr.length)]; }
export function shuffle<T>(arr: T[], r: Rng = rng): T[] {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
export function weighted<T extends { weight?: number }>(arr: readonly T[], r: Rng = rng): T {
  const total = arr.reduce((s, x) => s + (x.weight ?? 1), 0);
  let k = r() * total;
  for (const x of arr) { k -= x.weight ?? 1; if (k <= 0) return x; }
  return arr[arr.length - 1];
}
