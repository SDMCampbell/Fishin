// Speech bubbles with gibberish voices. Swears (runs of #) become black censor
// bars in the text and a 1 kHz bleep in the audio.
import { duckMusic } from '../audio/music';
import { audio } from '../audio/audio';
import { sfx } from '../audio/sfx';
import { el } from './lure';
import { scene, wait } from './scene';

type Piece = { text: string; bleep: boolean };

function parse(line: string): Piece[] {
  const out: Piece[] = [];
  const re = /#+/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), bleep: false });
    out.push({ text: m[0], bleep: true });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last), bleep: false });
  return out;
}

const escape = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** Static HTML for a line (used in logs and choices). */
export function bleepHtml(line: string): string {
  return parse(line).map(p => p.bleep ? `<span class="censor" aria-label="bleep">${'&#9608;'.repeat(Math.max(2, p.text.length))}</span>` : escape(p.text)).join('');
}

let current: HTMLDivElement | null = null;

/** Every bleep goes in the swear jar. The jar pays out after the fight. */
export const swearJar = { count: 0, onBleep: null as null | (() => void) };

/** Show a speech bubble from the enemy, type it out with a voice, and wait until it's read. */
let speaking = false;

export async function say(line: string, voice: number, opts: { hold?: number; side?: 'enemy' | 'narrator' } = {}): Promise<void> {
  current?.remove();
  speaking = true;
  duckMusic(true);
  const bubble = el('div', 'bubble', '');
  scene.ui.appendChild(bubble);
  current = bubble;
  place(bubble);
  const pieces = parse(line);
  const charMs = 28;
  const c = audio();
  scene.talk(Math.min(2600, line.length * charMs + 200));
  let bleeps = 0;
  let glue: HTMLSpanElement | null = null; // keeps "BLEEP-ing" on one line
  for (const p of pieces) {
    if (p.bleep) {
      const span = document.createElement('span');
      span.className = 'censor';
      span.setAttribute('aria-label', 'bleep');
      glue = document.createElement('span');
      glue.className = 'nowrap';
      glue.appendChild(span);
      bubble.appendChild(glue);
      const dur = Math.max(0.18, p.text.length * 0.065);
      if (c) sfx.bleep(dur);
      bleeps++;
      swearJar.count++;
      swearJar.onBleep?.();
      for (let i = 0; i < Math.max(2, p.text.length); i++) { span.textContent += '█'; await wait(dur * 1000 / Math.max(2, p.text.length)); }
      bubble.classList.remove('jolt'); void bubble.offsetWidth; bubble.classList.add('jolt');
    } else {
      const node = document.createTextNode('');
      let text = p.text;
      if (glue) {
        const m = /^[\w'-]+/.exec(text);
        if (m) { const suf = document.createTextNode(m[0]); glue.appendChild(suf); text = text.slice(m[0].length); }
        glue = null;
      }
      bubble.appendChild(node);
      p.text = text;
      for (let i = 0; i < p.text.length; i++) {
        const ch = p.text[i];
        node.data += ch;
        if (/[a-z]/i.test(ch) && i % 2 === 0 && c) sfx.blip(voice);
        await wait(/[.!?,]/.test(ch) ? charMs * 4 : charMs);
      }
    }
  }
  scene.stopTalking();
  scene.setFace('idle');
  await wait(opts.hold ?? Math.min(1600, 500 + line.length * 18 + bleeps * 150));
  speaking = false;
  duckMusic(false);
}

/** A short muttered aside in a small bubble that doesn't block play. */
export async function mutter(line: string, voice: number): Promise<void> {
  if (speaking || document.querySelector('.bubble.mutter')) return;
  clearBubble();
  const b = el('div', 'bubble mutter', '');
  scene.ui.appendChild(b);
  place(b);
  const c = audio();
  for (const p of parse(line)) {
    if (p.bleep) {
      const span = document.createElement('span'); span.className = 'censor';
      span.textContent = '\u2588'.repeat(Math.max(2, p.text.length));
      b.appendChild(span);
      const dur = Math.max(0.18, p.text.length * 0.065);
      if (c) sfx.bleep(dur);
      swearJar.count++; swearJar.onBleep?.();
      scene.setFace('talk');
      await wait(dur * 1000);
      scene.setFace('idle');
    } else {
      b.appendChild(document.createTextNode(p.text));
      for (let i = 0; i < p.text.length; i += 2) if (/[a-z]/i.test(p.text[i]) && c) sfx.blip(voice);
      await wait(p.text.length * 22);
    }
  }
  await wait(900);
  b.classList.add('gone');
  await wait(300);
  b.remove();
}

export function clearBubble(): void {
  current?.remove();
  current = null;
}

function place(b: HTMLDivElement): void {
  const sr = scene.stage.getBoundingClientRect();
  const art = scene.enemyEl()?.querySelector('.enemy-art');
  if (!art) { b.style.left = '50%'; b.style.top = '18%'; return; }
  const r = art.getBoundingClientRect();
  const left = r.right - sr.left - r.width * 0.12;
  b.style.left = `${Math.min(left, sr.width * 0.62)}px`;
  b.style.top = `${Math.max(8, r.top - sr.top + r.height * 0.02)}px`;
}
