// One-shot sound effects, all synthesised.
import { audio, noiseBuffer, sfxOut } from './audio';

function env(g: GainNode, t: number, peak: number, attack: number, release: number): void {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
}

function noise(t: number, dur: number, type: BiquadFilterType, freq: number, q: number, peak: number, freqEnd?: number): void {
  const c = audio(); const out = sfxOut();
  if (!c || !out) return;
  const n = c.createBufferSource(); n.buffer = noiseBuffer(dur + 0.05);
  const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
  const g = c.createGain(); env(g, t, peak, 0.005, dur);
  n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + dur + 0.05);
}

function tone(t: number, type: OscillatorType, f0: number, f1: number, dur: number, peak: number, attack = 0.005): void {
  const c = audio(); const out = sfxOut();
  if (!c || !out) return;
  const o = c.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  const g = c.createGain(); env(g, t, peak, attack, dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + attack + 0.05);
}

const now = () => audio()?.currentTime ?? 0;

export const sfx = {
  punch(heavy = false) {
    const t = now();
    tone(t, 'sine', heavy ? 140 : 180, 40, heavy ? 0.28 : 0.18, heavy ? 0.9 : 0.7);
    noise(t, heavy ? 0.18 : 0.1, 'lowpass', 2200, 0.7, heavy ? 0.7 : 0.5, 300);
  },
  whoosh() { noise(now(), 0.22, 'bandpass', 600, 1.5, 0.35, 2400); },
  swing() { noise(now(), 0.16, 'bandpass', 1800, 2, 0.3, 500); },
  hurt() {
    const t = now();
    tone(t, 'sawtooth', 220, 90, 0.3, 0.25);
    noise(t, 0.15, 'lowpass', 900, 0.5, 0.5);
  },
  splash(big = true) {
    const t = now();
    noise(t, big ? 0.9 : 0.4, 'bandpass', 1800, 0.8, big ? 0.6 : 0.35, 300);
    noise(t + 0.05, big ? 0.6 : 0.3, 'highpass', 4000, 0.5, 0.18);
    for (let i = 0; i < (big ? 6 : 3); i++) tone(t + 0.1 + Math.random() * 0.4, 'sine', 900 + Math.random() * 900, 300, 0.08, 0.06);
  },
  plop() { const t = now(); tone(t, 'sine', 600, 140, 0.16, 0.4); noise(t, 0.1, 'bandpass', 1200, 2, 0.15); },
  cast() {
    const t = now();
    noise(t, 0.35, 'bandpass', 500, 1.2, 0.3, 3000);
    const c = audio(); if (!c) return;
    for (let i = 0; i < 14; i++) tone(t + 0.05 + i * 0.03, 'square', 2400, 2000, 0.012, 0.03);
  },
  crank() { const t = now(); tone(t, 'square', 1700, 1400, 0.02, 0.05); tone(t + 0.04, 'square', 1500, 1300, 0.02, 0.04); },
  bite() { const t = now(); tone(t, 'sine', 300, 900, 0.12, 0.3); tone(t + 0.13, 'sine', 300, 900, 0.12, 0.3); },
  miss() {
    const t = now();
    tone(t, 'triangle', 196, 185, 0.25, 0.25);
    tone(t, 'triangle', 207, 196, 0.25, 0.2);
  },
  snap() { const t = now(); noise(t, 0.08, 'highpass', 2500, 1, 0.6); tone(t, 'sine', 1800, 200, 0.25, 0.2); },
  ding() { const t = now(); tone(t, 'sine', 1318, 1318, 0.5, 0.25); tone(t + 0.08, 'sine', 1760, 1760, 0.6, 0.2); },
  coin() { const t = now(); tone(t, 'square', 988, 988, 0.06, 0.12); tone(t + 0.07, 'square', 1319, 1319, 0.2, 0.12); },
  gulp() {
    const t = now();
    for (let i = 0; i < 3; i++) tone(t + i * 0.22, 'sine', 180, 420, 0.12, 0.45, 0.02);
    tone(t + 0.75, 'sawtooth', 120, 80, 0.4, 0.15, 0.05); // burp
    noise(t + 0.75, 0.35, 'bandpass', 300, 3, 0.3);
  },
  lighter() {
    const t = now();
    noise(t, 0.03, 'highpass', 5000, 1, 0.5);
    noise(t + 0.08, 0.5, 'bandpass', 700, 0.8, 0.15, 400);
    noise(t + 0.7, 0.9, 'lowpass', 500, 0.5, 0.12); // long drag
  },
  cough() { const t = now(); for (let i = 0; i < 2; i++) noise(t + i * 0.25, 0.16, 'bandpass', 500, 1.4, 0.5, 250); },
  bleep(dur = 0.3, when?: number) {
    const t = when ?? now();
    const c = audio(); const out = sfxOut(); if (!c || !out) return;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 1000;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.008);
    g.gain.setValueAtTime(0.22, t + dur - 0.01); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
  },
  /** Gibberish voice syllable. pitch ~ 80 (gruff) .. 300 (squeaky). */
  blip(pitch: number, when?: number) {
    const t = when ?? now();
    const f = pitch * (0.85 + Math.random() * 0.4);
    tone(t, 'square', f, f * (0.8 + Math.random() * 0.3), 0.06, 0.07, 0.004);
    tone(t, 'triangle', f * 2, f * 1.8, 0.05, 0.05, 0.004);
  },
  heal() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.07, 'triangle', f, f, 0.2, 0.15)); },
  bad() { const t = now(); [392, 330, 262].forEach((f, i) => tone(t + i * 0.12, 'triangle', f, f * 0.98, 0.25, 0.2)); },
  fanfare() { const t = now(); [392, 494, 587, 784].forEach((f, i) => tone(t + i * 0.1, 'square', f, f, i === 3 ? 0.5 : 0.12, 0.1)); },
  thunder() {
    const t = now();
    noise(t, 1.8, 'lowpass', 400, 0.7, 0.9, 60);
    noise(t + 0.05, 0.25, 'bandpass', 1200, 1, 0.4, 300);
    tone(t, 'sine', 60, 30, 1.2, 0.5);
  },
  tap() { tone(now(), 'sine', 900, 700, 0.04, 0.08); },
};
