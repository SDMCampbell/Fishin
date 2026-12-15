// Plucked strings (Karplus-Strong) and the backing band. The tune is original:
// call-and-response bluegrass licks in G, in the spirit of a banjo duel.
import { audio, midiToHz, musicOut as busOut, noiseBuffer } from './audio';

// The band can be routed through a temporary bus (so a reel can be cut off mid-song).
let bandDest: AudioNode | null = null;
export function setBandOutput(node: AudioNode | null): void { bandDest = node; }
export function bandOutput(): AudioNode | null { return bandDest; }
const musicOut = (): AudioNode | null => bandDest ?? busOut();

export type Timbre = 'banjo' | 'guitar';
const pluckCache = new Map<string, AudioBuffer>();

function pluckBuffer(midi: number, timbre: Timbre): AudioBuffer | null {
  const c = audio();
  if (!c) return null;
  const key = `${timbre}:${midi}`;
  const hit = pluckCache.get(key);
  if (hit) return hit;
  const sr = c.sampleRate;
  const hz = midiToHz(midi);
  const dur = timbre === 'banjo' ? 1.1 : 1.6;
  const len = Math.floor(sr * dur);
  const buf = c.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);
  const period = sr / hz;
  const N = Math.max(2, Math.floor(period));
  const frac = period - N;
  const line = new Float32Array(N + 1);
  // Pick position shapes the excitation: banjo is picked near the bridge (bright).
  for (let i = 0; i <= N; i++) {
    const r = Math.random() * 2 - 1;
    line[i] = timbre === 'banjo' ? r : r * 0.8;
  }
  if (timbre === 'guitar') {
    for (let i = 1; i <= N; i++) line[i] = (line[i] + line[i - 1]) * 0.5; // softer pick
  }
  const decay = timbre === 'banjo' ? 0.9935 : 0.9965;
  const blend = timbre === 'banjo' ? 0.62 : 0.5; // >0.5 keeps more highs
  let idx = 0;
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const a = line[idx];
    const nxt = line[(idx + 1) % (N + 1)];
    const v = a * (1 - frac) + nxt * frac;
    const filtered = decay * (blend * v + (1 - blend) * prev);
    prev = v;
    line[idx] = filtered;
    out[i] = v;
    idx = (idx + 1) % (N + 1);
  }
  // Banjo: fast "plunk" envelope from the drum head.
  if (timbre === 'banjo') {
    for (let i = 0; i < len; i++) out[i] *= Math.exp(-i / (sr * 0.32)) * 1.1;
  }
  // normalise
  let peak = 0;
  for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(out[i]));
  if (peak > 0) for (let i = 0; i < len; i++) out[i] /= peak;
  pluckCache.set(key, buf);
  return buf;
}

/** Pre-render the notes a lick needs so the first tap doesn't stutter. */
export function warmPlucks(midis: number[], timbre: Timbre): void {
  for (const m of midis) pluckBuffer(m, timbre);
}

export function pluck(midi: number, when: number, timbre: Timbre = 'banjo', vel = 0.7, dest?: AudioNode | null): void {
  const c = audio();
  const out = dest ?? musicOut();
  if (!c || !out) return;
  const buf = pluckBuffer(midi, timbre);
  if (!buf) return;
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = vel * (timbre === 'banjo' ? 0.55 : 0.5);
  const f = c.createBiquadFilter();
  if (timbre === 'banjo') { f.type = 'peaking'; f.frequency.value = 2200; f.Q.value = 1.2; f.gain.value = 6; }
  else { f.type = 'lowpass'; f.frequency.value = 2600; }
  src.connect(f).connect(g).connect(out);
  src.start(Math.max(when, c.currentTime));
}

/** A strummed chord (several plucks a few ms apart). */
export function strum(midis: number[], when: number, timbre: Timbre = 'guitar', vel = 0.35, down = true): void {
  const order = down ? midis : [...midis].reverse();
  order.forEach((m, i) => pluck(m, when + i * 0.012, timbre, vel));
}

// --- the backing band -------------------------------------------------------

export type Layer = 'stomp' | 'jug' | 'washboard' | 'harmonica' | 'fiddle';

function stomp(when: number, vel = 0.6): void {
  const c = audio(); const out = musicOut();
  if (!c || !out) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.setValueAtTime(110, when);
  o.frequency.exponentialRampToValueAtTime(45, when + 0.12);
  g.gain.setValueAtTime(vel, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + 0.18);
  o.connect(g).connect(out);
  o.start(when); o.stop(when + 0.2);
  // wooden knock of a boot on a boat
  const n = c.createBufferSource(); n.buffer = noiseBuffer(0.05);
  const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 3;
  const ng = c.createGain(); ng.gain.setValueAtTime(vel * 0.5, when); ng.gain.exponentialRampToValueAtTime(0.001, when + 0.05);
  n.connect(nf).connect(ng).connect(out); n.start(when);
}

function jug(midi: number, when: number, dur: number): void {
  const c = audio(); const out = musicOut();
  if (!c || !out) return;
  const o = c.createOscillator(); o.type = 'sine';
  const hz = midiToHz(midi);
  o.frequency.setValueAtTime(hz * 1.12, when);
  o.frequency.exponentialRampToValueAtTime(hz, when + 0.06);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(0.5, when + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, when + dur);
  const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = hz * 2;
  const g2 = c.createGain(); g2.gain.value = 0.12;
  o2.connect(g2).connect(g);
  o.connect(g).connect(out);
  o.start(when); o.stop(when + dur + 0.05); o2.start(when); o2.stop(when + dur + 0.05);
}

function washboard(when: number, vel = 0.25): void {
  const c = audio(); const out = musicOut();
  if (!c || !out) return;
  for (let i = 0; i < 3; i++) {
    const t = when + i * 0.025;
    const n = c.createBufferSource(); n.buffer = noiseBuffer(0.04);
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3500;
    const g = c.createGain(); g.gain.setValueAtTime(vel * (1 - i * 0.25), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    n.connect(f).connect(g).connect(out); n.start(t);
  }
}

function reed(midis: number[], when: number, dur: number, kind: 'harmonica' | 'fiddle'): void {
  const c = audio(); const out = musicOut();
  if (!c || !out) return;
  const g = c.createGain();
  const peak = kind === 'harmonica' ? 0.11 : 0.09;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(peak, when + (kind === 'fiddle' ? 0.12 : 0.04));
  g.gain.setValueAtTime(peak, when + dur * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, when + dur);
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'harmonica' ? 1800 : 2600; f.Q.value = 2;
  g.connect(f).connect(out);
  const lfo = c.createOscillator(); lfo.frequency.value = kind === 'fiddle' ? 5.5 : 7;
  const lfoG = c.createGain(); lfoG.gain.value = kind === 'fiddle' ? 6 : 0.0;
  lfo.connect(lfoG);
  for (const m of midis) {
    const o = c.createOscillator(); o.type = kind === 'harmonica' ? 'square' : 'sawtooth';
    o.frequency.value = midiToHz(m);
    lfoG.connect(o.detune);
    o.connect(g); o.start(when); o.stop(when + dur + 0.05);
  }
  lfo.start(when); lfo.stop(when + dur + 0.05);
}

export const CHORDS: Record<string, number[]> = {
  G: [43, 50, 55, 59, 62, 67],
  C: [48, 52, 55, 60, 64],
  D: [50, 57, 62, 66],
  Em: [40, 47, 52, 55, 59, 64],
};
const ROOT: Record<string, number> = { G: 43, C: 36, D: 38, Em: 40 };

/** Schedule one bar (4 beats) of backing. startSec is on the audio clock. */
export function backingBar(startSec: number, bpm: number, chord: keyof typeof CHORDS, layers: Set<Layer>): void {
  const beat = 60 / bpm;
  const ch = CHORDS[chord];
  for (let b = 0; b < 4; b++) {
    const t = startSec + b * beat;
    if (b % 2 === 0) {
      stomp(t, b === 0 ? 0.55 : 0.4);
      if (layers.has('jug')) jug(ROOT[chord] + (b === 2 ? 7 : 0), t, beat * 0.9);
    } else {
      strum(ch.slice(-4), t, 'guitar', 0.18, true);
    }
    if (layers.has('washboard')) washboard(t + beat / 2, b % 2 ? 0.22 : 0.16);
  }
  if (layers.has('harmonica')) reed(ch.slice(-3).map(m => m + 12), startSec, beat * 1.8, 'harmonica');
  if (layers.has('fiddle')) reed([ch[ch.length - 1] + 12], startSec + beat * 2, beat * 2, 'fiddle');
}

// --- licks ------------------------------------------------------------------
// [beat offset within the 4-beat bar, midi note]. Written for this game.
export type Lick = { notes: [number, number][]; chord: keyof typeof CHORDS };
export const LICKS: Lick[][] = [
  // tier 0: four on the floor
  [
    { chord: 'G', notes: [[0, 55], [1, 59], [2, 62], [3, 67]] },
    { chord: 'G', notes: [[0, 67], [1, 62], [2, 59], [3, 55]] },
    { chord: 'C', notes: [[0, 60], [1, 64], [2, 67], [3, 64]] },
  ],
  // tier 1: a few eighths
  [
    { chord: 'G', notes: [[0, 62], [1, 62], [1.5, 64], [2, 62], [3, 59]] },
    { chord: 'D', notes: [[0, 57], [0.5, 59], [1, 62], [2, 66], [3, 62]] },
    { chord: 'C', notes: [[0, 64], [1, 60], [1.5, 62], [2, 64], [3, 67]] },
  ],
  // tier 2: rolls and syncopation
  [
    { chord: 'G', notes: [[0, 67], [0.5, 62], [1, 59], [1.5, 67], [2, 62], [2.5, 59], [3, 67]] },
    { chord: 'Em', notes: [[0, 64], [0.5, 67], [1.5, 64], [2, 62], [2.5, 59], [3, 55]] },
    { chord: 'D', notes: [[0, 74], [0.5, 71], [1, 69], [1.75, 66], [2.5, 69], [3, 62], [3.5, 66]] },
  ],
];
