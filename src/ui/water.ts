// Painterly toon water, drawn with a small WebGL shader under the lake's SVG details.
// Gives the lake perspective (wave bands shrink toward the horizon), a sun glitter
// column, a wobbly reflection of the tree line, haze at the horizon and gentle motion.
// Falls back to the plain SVG water when WebGL isn't available.
type Zone = 'gold' | 'dusk' | 'toxic';

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

type Palette = { haze: string; near: string; mid: string; deep: string; light: string; ink: string; shore: string; sun: string; sunX: number; sunAmt: number };
const PALETTES: Record<Zone, Palette> = {
  gold: { haze: '#cfe6d2', near: '#7fb5ae', mid: '#468187', deep: '#2b4955', light: '#e9f6e4', ink: '#24313d', shore: '#3a4f4c', sun: '#ffe6a6', sunX: 0.67, sunAmt: 1 },
  dusk: { haze: '#9c88b8', near: '#7c7fa8', mid: '#4b5b82', deep: '#262c4a', light: '#f1d0e6', ink: '#1c1a2c', shore: '#2c2a40', sun: '#f3e2c8', sunX: 0.74, sunAmt: 0.5 },
  toxic: { haze: '#dfe6b0', near: '#6f9a56', mid: '#3d6b45', deep: '#1d3328', light: '#d9f59a', ink: '#14201a', shore: '#22302a', sun: '#b7e36a', sunX: 0.28, sunAmt: 0.75 },
};

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uTime;
uniform vec3 uHaze, uNear, uMid, uDeep, uLight, uInk, uShore, uSun;
uniform float uSunX, uSunAmt;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float h = 1.0 - uv.y;                       // 0 at the horizon, 1 at the bottom
  float z = 1.0 / (h + 0.07);                 // depth: big far away
  float aspect = uRes.x / uRes.y;
  float wx = (uv.x - 0.5) * z * aspect * 0.35;
  float t = uTime;
  // base colour: haze at the horizon -> near teal -> deep water under the boat
  vec3 col = mix(uHaze, uNear, smoothstep(0.0, 0.12, h));
  col = mix(col, uMid, smoothstep(0.08, 0.45, h));
  col = mix(col, uDeep, smoothstep(0.45, 1.05, h));
  // big slow swells: toon-shaded light/dark bands
  float sw = noise(vec2(wx * 0.9 + t * 0.03, z * 0.9 - t * 0.35)) * 0.65 + noise(vec2(wx * 2.1 - t * 0.05, z * 2.0 - t * 0.5)) * 0.35;
  col = mix(col, col * 0.82 + uDeep * 0.1, smoothstep(0.38, 0.32, sw) * 0.55);
  col = mix(col, col * 1.08 + uLight * 0.06, smoothstep(0.62, 0.68, sw) * 0.6);
  // crisp cartoon wave strokes (light crest over a thin dark ink line)
  float n = noise(vec2(wx * 2.6, z * 3.2 - t * 0.9)) * 0.7 + noise(vec2(wx * 5.0 + 3.0, z * 6.0 - t * 1.3)) * 0.3;
  float crest = smoothstep(0.66, 0.69, n) * (1.0 - smoothstep(0.72, 0.75, n));
  float under = smoothstep(0.62, 0.645, n) * (1.0 - smoothstep(0.66, 0.68, n));
  float fade = smoothstep(0.02, 0.2, h);
  col = mix(col, uInk, under * 0.3 * fade * (1.0 - smoothstep(0.55, 1.0, h) * 0.6));
  float nearFade = 1.0 - smoothstep(0.55, 1.0, h) * 0.65;
  col = mix(col, uLight, crest * 0.75 * fade * nearFade);
  // sun glitter column, widening toward the viewer
  float dx = (uv.x - uSunX) / (0.025 + h * 0.22);
  float column = exp(-dx * dx * 2.5) * uSunAmt;
  float g = step(0.74 - column * 0.12, noise(vec2(wx * 9.0, z * 14.0 - t * 2.2)));
  col = mix(col, uSun, g * column * (0.9 - h * 0.5));
  col += uSun * column * 0.10 * (1.0 - h);
  // wobbly reflection of the tree line just under the horizon
  float wob = 0.03 + 0.035 * noise(vec2(uv.x * 22.0, 0.5)) * noise(vec2(uv.x * 55.0, t * 0.4));
  float refl = (1.0 - smoothstep(wob - 0.012, wob, h)) * step(0.004, h);
  float breakup = step(0.35, noise(vec2(uv.x * 160.0, h * 300.0 - t * 3.0)));
  col = mix(col, uShore, refl * (0.35 + 0.3 * breakup) * (1.0 - h * 6.0));
  // horizon haze line
  col = mix(col, uHaze, (1.0 - smoothstep(0.0, 0.008, h)) * 0.7);
  // a touch of posterisation so it reads painted, not photographic
  col = floor(col * 28.0 + 0.5) / 28.0;
  gl_FragColor = vec4(col, 1.0);
}`;

export class WaterGL {
  canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0;
  private t0 = performance.now();
  private running = false;

  static create(): WaterGL | null {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' });
      if (!gl) return null;
      return new WaterGL(c, gl);
    } catch { return null; }
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    canvas.className = 'water-gl';
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
    this.prog = prog;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['uRes', 'uTime', 'uHaze', 'uNear', 'uMid', 'uDeep', 'uLight', 'uInk', 'uShore', 'uSun', 'uSunX', 'uSunAmt']) this.u[k] = gl.getUniformLocation(prog, k);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stop(); else this.start(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.stop(); });
  }

  setZone(z: Zone): void {
    const p = PALETTES[z];
    const gl = this.gl;
    gl.useProgram(this.prog);
    const set3 = (k: string, h: string) => gl.uniform3fv(this.u[k], hex(h));
    set3('uHaze', p.haze); set3('uNear', p.near); set3('uMid', p.mid); set3('uDeep', p.deep);
    set3('uLight', p.light); set3('uInk', p.ink); set3('uShore', p.shore); set3('uSun', p.sun);
    gl.uniform1f(this.u.uSunX, p.sunX); gl.uniform1f(this.u.uSunAmt, p.sunAmt);
    this.draw();
  }

  /** Backing-store size in device pixels (capped so phones stay cool). */
  resize(cssW: number, cssH: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(64, Math.round(cssW * dpr)), h = Math.max(32, Math.round(cssH * dpr));
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w; this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
    this.gl.uniform2f(this.u.uRes, w, h);
    this.draw();
  }

  private draw(): void {
    const gl = this.gl;
    gl.uniform1f(this.u.uTime, (performance.now() - this.t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    let last = 0;
    const loop = (now: number) => {
      if (!this.running) return;
      // 30 fps is plenty for water and halves the GPU cost on phones
      if (now - last > 32) { last = now; this.draw(); }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void { this.running = false; cancelAnimationFrame(this.raf); }
}
