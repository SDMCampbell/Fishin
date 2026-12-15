// Looping background music for fights, bosses and the dock. All original:
// bluegrass progressions in G with a banjo forward-roll on top.
import { audio, musicOut } from './audio';
import { expose, TEST } from '../debug';
import { backingBar, bandOutput, CHORDS, Layer, pluck, setBandOutput, strum } from './banjo';

export type Song = 'fight' | 'boss' | 'earl' | 'dock';
type SongDef = { bpm: number; prog: string[]; layers: Layer[]; roll: number[]; vol: number; lead?: number };

const SONGS: Record<Song, SongDef> = {
  // forward roll over a I-I-IV-V turnaround
  fight: { bpm: 126, prog: ['G', 'G', 'C', 'G', 'G', 'Em', 'D', 'D'], layers: ['jug', 'washboard'], roll: [0, 2, 4, 1, 3, 4, 2, 4], vol: 0.5 },
  // darker, faster, fiddle on top
  boss: { bpm: 140, prog: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'D', 'D'], layers: ['jug', 'washboard', 'fiddle'], roll: [0, 3, 4, 0, 3, 4, 2, 4], vol: 0.55 },
  // Earl: everything, harmonica wailing, breakneck
  earl: { bpm: 152, prog: ['Em', 'C', 'Em', 'D', 'Em', 'C', 'D', 'Em'], layers: ['jug', 'washboard', 'fiddle', 'harmonica'], roll: [0, 2, 4, 3, 1, 4, 2, 4], vol: 0.55 },
  // lazy porch tune at the shack and on the title
  dock: { bpm: 88, prog: ['G', 'C', 'G', 'D', 'G', 'C', 'D', 'G'], layers: ['jug'], roll: [0, 2, 3, 2], vol: 0.4 },
};

let bus: GainNode | null = null;
let timer = 0;
let playing: Song | null = null;
let nextBar = 0;
let barIdx = 0;
let extra: Layer[] = [];

/** Run instruments join the band in fights too. */
export function setMusicExtras(layers: Iterable<Layer>): void { extra = [...layers]; }
export function currentSong(): Song | null { return playing; }

function scheduleBar(def: SongDef, t: number, i: number): void {
  const chord = def.prog[i % def.prog.length];
  const prev = bandOutput();
  setBandOutput(bus);
  backingBar(t, def.bpm, chord, new Set([...def.layers, ...extra]));
  setBandOutput(prev);
  // banjo roll in eighths over the chord's upper notes
  const tones = CHORDS[chord].slice(-5);
  const eighth = 60 / def.bpm / 2;
  const n = def.roll.length === 4 ? 4 : 8;
  const step = def.roll.length === 4 ? eighth * 2 : eighth;
  for (let k = 0; k < n; k++) {
    // every 4th bar the roll drops out for a breath
    if (i % 4 === 3 && k >= 4) break;
    const m = tones[def.roll[k] % tones.length] + (tones[0] < 50 ? 12 : 0);
    pluck(m, t + k * step, 'banjo', k % 4 === 0 ? 0.42 : 0.28, bus);
  }
}

export function playMusic(song: Song, fadeIn = 0.6): void {
  const c = audio();
  if (!c || playing === song) return;
  stopMusic(0.4);
  const def = SONGS[song];
  bus = c.createGain();
  bus.gain.setValueAtTime(0.0001, c.currentTime);
  bus.gain.exponentialRampToValueAtTime(def.vol, c.currentTime + fadeIn);
  bus.connect(musicOut()!);
  playing = song;
  nextBar = c.currentTime + 0.12;
  barIdx = 0;
  const barLen = (60 / def.bpm) * 4;
  const tick = () => {
    while (nextBar < c.currentTime + 0.6) { scheduleBar(def, nextBar, barIdx++); nextBar += barLen; }
  };
  tick();
  timer = window.setInterval(tick, 150);
}

/** Fades out whatever is playing. Already-scheduled notes die with the bus. */
export function stopMusic(fade = 0.8): void {
  const c = audio();
  window.clearInterval(timer); timer = 0;
  playing = null;
  if (!c || !bus) return;
  const b = bus; bus = null;
  b.gain.cancelScheduledValues(c.currentTime);
  b.gain.setValueAtTime(Math.max(0.0001, b.gain.value), c.currentTime);
  b.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + fade);
  window.setTimeout(() => { try { b.disconnect(); } catch { /* gone */ } }, fade * 1000 + 3000);
}

/** Quietly dips the music, e.g. while a fish is talking. */
export function duckMusic(on: boolean): void {
  const c = audio();
  if (!c || !bus || !playing) return;
  const v = SONGS[playing].vol * (on ? 0.45 : 1);
  bus.gain.cancelScheduledValues(c.currentTime);
  bus.gain.setTargetAtTime(v, c.currentTime, 0.12);
}

// Stop timers when the tab is hidden so we don't queue a pile of notes.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) { const s = playing; stopMusic(0.1); resumeOnShow = s; }
  else if (!document.hidden && resumeOnShow) { const s = resumeOnShow; resumeOnShow = null; playMusic(s); }
});
let resumeOnShow: Song | null = null;

// Test hook: which song is on, and how loud the music bus is right now.
if (TEST) {
  let an: AnalyserNode | null = null;
  expose('music', {
    song: () => playing,
    level: () => {
      const c = audio();
      if (!c) return -1;
      if (!an) { an = c.createAnalyser(); an.fftSize = 2048; musicOut()!.connect(an); }
      const d = new Float32Array(an.fftSize);
      an.getFloatTimeDomainData(d);
      return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length);
    },
  });
}

/** A short "we won" banjo tag: run up the G chord, a roll, and a big strum. */
export function victoryLick(): void {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.08, e = 60 / 150 / 2;
  const notes = [55, 59, 62, 67, 71, 74, 79, 74, 79, 83];
  notes.forEach((m, i) => pluck(m, t + i * e, 'banjo', 0.75));
  strum([43, 50, 55, 59, 62, 67], t + notes.length * e, 'guitar', 0.5, true);
  strum([55, 59, 62, 67, 71, 79], t + notes.length * e + 0.02, 'banjo', 0.55, true);
}
