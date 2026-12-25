import { form, HUB_NODES, PATH_STOPS, type Vec3 } from './forms';

export type Density = 'low' | 'medium' | 'high';
export type Motion = 'calm' | 'normal' | 'intense';

export interface SceneOptions {
  density: Density;
  motion: Motion;
  trails: boolean;
  onActiveChange: (index: number) => void;
}

interface Audio {
  ctx: AudioContext;
  filter: BiquadFilterNode;
  o2: OscillatorNode;
}

// Which particle form each page section shows.
const FORMS = [0, 2, 3, 6, 4, 0];
// The room each form needs, in form units, and where its visual middle sits.
// A shape is fitted into the section's [data-stage] box, so it never sits under text.
const FIT: Record<number, { w: number; h: number; cy: number }> = {
  0: { w: 2.5, h: 2.5, cy: 0 },
  2: { w: 2.4, h: 1.2, cy: 0 },
  3: { w: 2.35, h: 1.25, cy: 0 },
  4: { w: 2.8, h: 1.75, cy: 0 },
  6: { w: 0.8, h: 3, cy: -0.66 },
};
const COUNTS: Record<Density, number> = { low: 1600, medium: 3000, high: 5000 };
const SPEEDS: Record<Motion, number> = { calm: 0.5, normal: 1, intense: 1.8 };

/**
 * Scroll-driven particle background. Reads `[data-scene]` sections to know
 * where the reader is, morphs between shapes, tilts the camera with the mouse,
 * and drives an optional ambient drone.
 */
export class ParticleScene {
  private canvas: HTMLCanvasElement;
  private opts: SceneOptions;
  private ctx: CanvasRenderingContext2D | null = null;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private N = 0;
  private r = new Float32Array(0);
  private sceneF = 0;
  private target = 0;
  private active = 0;
  private mx = 0;
  private my = 0;
  private tmx = 0;
  private tmy = 0;
  private t = 0;
  private vel = 0;
  private lastY = 0;
  private raf = 0;
  private reduced: boolean;
  private audio: Audio | null = null;
  private timers: number[] = [];
  private disposed = false;
  private stages: HTMLElement[] = [];
  private focus = -1;
  private glow = 0;
  private intro = 0;
  private sizer: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, opts: SceneOptions) {
    this.canvas = canvas;
    this.opts = opts;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.lastY = window.scrollY;
    if (this.reduced) this.intro = 1;
    this.stages = [...document.querySelectorAll<HTMLElement>('[data-stage]')];
    this.seed();

    // Watch the canvas box rather than the window: on mobile the window
    // height changes with the address bar, the canvas (100lvh) does not.
    if (window.ResizeObserver) {
      this.sizer = new ResizeObserver(this.onResize);
      this.sizer.observe(canvas);
    } else {
      addEventListener('resize', this.onResize);
    }
    addEventListener('mousemove', this.onMove);
    addEventListener('scroll', this.onScroll, { passive: true });
    this.resize();
    this.readScroll();
    this.sceneF = this.target;

    // Layout can shift after first paint (fonts, images), so re-read scroll.
    const resync = () => { if (!this.disposed) this.readScroll(); };
    requestAnimationFrame(resync);
    this.timers.push(window.setTimeout(resync, 300));
    document.fonts?.ready.then(resync);

    let prev = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      this.frame(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  setOptions(next: Partial<SceneOptions>) {
    const densityChanged = next.density !== undefined && next.density !== this.opts.density;
    this.opts = { ...this.opts, ...next };
    if (densityChanged) this.seed();
  }

  /** Lights up one node of the team hub (-1 for none). */
  setFocus(node: number) {
    if (node >= 0) this.focus = node;
    this.glowTarget = node >= 0 ? 1 : 0;
  }
  private glowTarget = 0;

  private place(k: number) {
    const r = this.stages[k].getBoundingClientRect(), f = FIT[FORMS[k]];
    const fov = Math.min(r.width / f.w, r.height / f.h) * 3;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 + f.cy * fov / 3, fov };
  }

  get soundOn() {
    return this.audio !== null;
  }

  toggleSound(): boolean {
    if (this.audio) {
      this.audio.ctx.close();
      this.audio = null;
      return false;
    }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 200; filter.Q.value = 6;
    const g = ctx.createGain();
    g.gain.value = 0; g.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.5);
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 55;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 82.5;
    o1.connect(filter); o2.connect(filter); filter.connect(g); g.connect(ctx.destination);
    o1.start(); o2.start();
    this.audio = { ctx, filter, o2 };
    return true;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.timers.forEach(clearTimeout);
    this.sizer?.disconnect();
    removeEventListener('resize', this.onResize);
    removeEventListener('mousemove', this.onMove);
    removeEventListener('scroll', this.onScroll);
    this.audio?.ctx.close();
    this.audio = null;
  }

  private onResize = () => this.resize();

  private onMove = (e: MouseEvent) => {
    this.tmx = e.clientX / innerWidth * 2 - 1;
    this.tmy = e.clientY / innerHeight * 2 - 1;
  };

  private onScroll = () => this.readScroll();

  private seed() {
    const N = COUNTS[this.opts.density] ?? 3000;
    this.N = N;
    this.r = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) this.r[i] = Math.random();
  }

  private resize() {
    const c = this.canvas;
    this.dpr = Math.min(2, devicePixelRatio || 1);
    this.w = c.clientWidth || innerWidth; this.h = c.clientHeight || innerHeight;
    c.width = this.w * this.dpr; c.height = this.h * this.dpr;
    this.ctx = c.getContext('2d');
    if (!this.ctx) return;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.w, this.h);
  }

  private readScroll() {
    const secs = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
    if (secs.length === 0) return;
    const y = scrollY, vh = innerHeight;
    // The next shape forms while its own box rises from the bottom edge to just
    // below the middle of the screen, then holds until the box after it arrives.
    let f = 0;
    for (let i = 1; i < this.stages.length; i++) {
      const r = this.stages[i].getBoundingClientRect();
      f += Math.max(0, Math.min(1, (vh * 0.98 - r.top - r.height / 2) / (vh * 0.36)));
    }
    this.target = f;
    this.vel += Math.abs(y - this.lastY) / innerHeight;
    this.lastY = y;
    const a = secs.filter(sec => sec.getBoundingClientRect().top < vh * 0.5).length - 1;
    if (a !== this.active) {
      this.active = a;
      this.opts.onActiveChange(a);
    }
  }

  private frame(dt: number) {
    const cv = this.canvas;
    if (!this.ctx || cv.width === 0) this.resize();
    const ctx = this.ctx;
    if (!ctx) return;

    const mot = (SPEEDS[this.opts.motion] ?? 1) * (this.reduced ? 0.3 : 1);
    this.vel *= 0.92;
    // Scrolling speeds the animation up a little, capped so a fast fling
    // does not send the particles racing.
    this.t += dt * mot * (1 + Math.min(this.vel * 3, 1));
    this.sceneF += (this.target - this.sceneF) * Math.min(1, dt * 3.5);
    this.mx += (this.tmx - this.mx) * dt * 2;
    this.my += (this.tmy - this.my) * dt * 2;

    const w = this.w, h = this.h, t = this.t, S = FORMS.length;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.opts.trails ? 'rgba(0,0,0,0.35)' : '#000';
    ctx.fillRect(0, 0, w, h);

    // Blend from the current section's form to the next one.
    const k = Math.min(S - 2, Math.floor(this.sceneF)), fr = this.sceneF - k;
    const e0 = Math.max(0, Math.min(1, (fr - 0.15) / 0.7)), m = e0 * e0 * (3 - 2 * e0);
    const k2 = Math.min(S - 1, k + 1);
    const fa = FORMS[k], fb = FORMS[k2];
    const P = this.place(k), Q = this.place(k2);
    // Quieter while travelling between two places, since it may cross text on the way.
    const dim = 1 - 0.55 * Math.sin(Math.PI * m);
    this.intro = Math.min(1, this.intro + dt / 1.6);
    const grow = this.intro >= 1 ? 1 : 1 - Math.pow(2, -9 * this.intro);
    this.glow += (this.glowTarget - this.glow) * Math.min(1, dt * 9);
    const camZ = 3;
    const yaw = this.mx * 0.4 + Math.sin(t * 0.07) * 0.35, pitch = 0.18 + this.my * 0.25;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const A: Vec3 = [0, 0, 0], B: Vec3 = [0, 0, 0];

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.N; i++) {
      form(fa, i, t, this.r, A);
      form(fb, i, t, this.r, B);
      const lag = Math.max(0, Math.min(1, m * 1.25 - this.r[i * 4 + 3] * 0.25));
      const x = (A[0] + (B[0] - A[0]) * lag) * grow, y = (A[1] + (B[1] - A[1]) * lag) * grow, z = (A[2] + (B[2] - A[2]) * lag) * grow;
      const cx = P.x + (Q.x - P.x) * lag, cy = P.y + (Q.y - P.y) * lag, fov = P.fov + (Q.fov - P.fov) * lag;
      const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const dz = camZ - z2;
      if (dz < 0.25) continue;
      const pr = fov / dz, px = cx + x1 * pr, py = cy - y2 * pr;
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
      const near = 3 / dz;
      let s = Math.max(0.7, Math.min(3.4, near * 1.2));
      let alpha = Math.max(0.07, Math.min(0.5, near * 0.27)) * dim;
      // A bigger drawing spreads the same dots thinner, so each one is brighter.
      alpha *= Math.max(1, Math.min(1.6, fov / 520));
      // The closing spark keeps to its sun: no loose dust drifting over the text.
      if (k2 === S - 1 && i % 3 === 2) alpha *= 1 - m;
      let hot = i % 17 === 0;
      const cur = lag < 0.5 ? fa : fb;
      if (cur === 3 && this.glow > 0.01) {
        if (i % 3 !== 2 && Math.floor(this.r[i * 4] * HUB_NODES) === this.focus) {
          hot = true; s *= 1 + this.glow * 0.7; alpha = Math.min(1, alpha * (1 + this.glow * 2));
        } else alpha *= 1 - this.glow * 0.35;
      } else if (cur === 4 && i % 3 === 2 && Math.floor(this.r[i * 4 + 1] * PATH_STOPS) >= PATH_STOPS - 2) {
        hot = true; alpha = Math.min(1, alpha * 1.7);
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = hot ? '#EE8463' : '#F2F0EC';
      ctx.fillRect(px, py, s, s);
    }
    ctx.globalAlpha = 1;

    if (this.audio) {
      const now = this.audio.ctx.currentTime, v = Math.min(this.vel * 6, 4);
      this.audio.filter.frequency.setTargetAtTime(180 + this.sceneF * 80 + v * 500, now, 0.2);
      this.audio.o2.frequency.setTargetAtTime(82.5 * (1 + this.sceneF * 0.05), now, 0.4);
    }
  }
}
