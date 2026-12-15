// Tiny Web Audio engine: everything is synthesised, no sound files.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let muted = false;
try { muted = localStorage.getItem('fishin-muted') === '1'; } catch { /* storage may be blocked */ }

export function audio(): AudioContext | null {
  if (ctx) return ctx;
  const AC = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext | undefined;
  if (!AC) return null;
  try {
    ctx = new AC({ latencyHint: 'interactive' });
  } catch {
    return null;
  }
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  master.connect(comp).connect(ctx.destination);
  musicBus = ctx.createGain();
  musicBus.gain.value = vols.music;
  musicBus.connect(master);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = vols.sfx;
  sfxBus.connect(master);
  return ctx;
}

/** Call from a user gesture (first tap) so mobile browsers allow sound. */
export function unlockAudio(): void {
  const c = audio();
  if (c && c.state !== 'running') c.resume().catch(() => {});
}

export function musicOut(): AudioNode | null { audio(); return musicBus; }
export function sfxOut(): AudioNode | null { audio(); return sfxBus; }

/** Music and sfx volume (0..1), from settings. */
let vols = { music: 0.8, sfx: 1 };
export function setVolumes(music: number, sfx: number): void {
  vols = { music, sfx };
  if (ctx && musicBus && sfxBus) {
    musicBus.gain.setTargetAtTime(music, ctx.currentTime, 0.03);
    sfxBus.gain.setTargetAtTime(sfx, ctx.currentTime, 0.03);
  }
}

export function isMuted(): boolean { return muted; }
export function setMuted(m: boolean): void {
  muted = m;
  try { localStorage.setItem('fishin-muted', m ? '1' : '0'); } catch { /* ignore */ }
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.02);
}

/** Convert a performance.now() timestamp to the audio clock. */
export function toAudioTime(perfMs: number): number {
  const c = audio();
  if (!c) return 0;
  return c.currentTime + Math.max(0, (perfMs - performance.now()) / 1000);
}

const noiseCache = new Map<number, AudioBuffer>();
export function noiseBuffer(seconds: number): AudioBuffer | null {
  const c = audio();
  if (!c) return null;
  const key = Math.round(seconds * 100);
  let b = noiseCache.get(key);
  if (!b) {
    b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * seconds)), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(key, b);
  }
  return b;
}

export function midiToHz(m: number): number {
  return 440 * Math.pow(2, (m - 69) / 12);
}
