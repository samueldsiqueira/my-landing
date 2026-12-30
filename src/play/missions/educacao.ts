import type { Region } from '../art';
import type { Game } from '../game';
import { Place, type Ctx, type Hint } from './place';

interface Ring { x: number; y: number; state: 'next' | 'got' | 'lost'; t: number }

const SPEED = 168;
const GAP = 192;
/** Altura do centro de cada argola, na ordem em que chegam. */
const PATH = [-86, -118, -78, -58, -104, -136, -96, -70, -112, -128, -84, -62];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Céu do simulador, pontilhado como o resto do jogo, com o sol em faixas. Desenhado uma vez só. */
function backdrop(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const ramp = (colors: string[], t: number, x: number, y: number) => colors[Math.max(0, Math.min(colors.length - 1, Math.floor(t * (colors.length - 1) + (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16)))];
  const sx = Math.round(w * 0.7);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const j = y - (h - 24);
      const sun = Math.hypot(x - sx, j) < 34 && !(j > 0 && j % 9 > 5 - j / 14);
      ctx.fillStyle = sun ? ramp(['#fff0a8', '#ffd76a', '#ff9a8a', '#ff6ab0', '#e24aa8'], (j + 34) / 62, x, y) : ramp(['#0b0828', '#140d40', '#221458', '#38196e', '#582488', '#8a3298'], y / h, x, y);
      ctx.fillRect(x, y, 1, 1);
    }
  return c;
}

/** Laboratório Virtual: o mago põe os óculos, o mundo vira um simulador e ele voa pelas argolas. */
export class Educacao extends Place {
  total = 8;
  hint: Hint = 'fly';
  private phase: 'idle' | 'enter' | 'fly' | 'exit' = 'idle';
  private wipe = 0;
  private run = 0;
  private count = 0;
  private rings: Ring[] = [];
  private stand: number;
  private sky: HTMLCanvasElement | null = null;

  constructor(g: Game, r: Region) {
    super(g, r);
    this.stand = this.at((r.marks as { headset: number }).headset);
  }

  reset() {
    super.reset();
    this.phase = 'idle';
    this.wipe = 0;
    this.run = 0;
    this.count = 0;
    this.rings = [];
  }
  solve() {
    super.solve();
    this.phase = 'idle';
    this.wipe = 0;
    this.rings = [];
  }
  start() {
    this.phase = 'enter';
    this.g.hero.pose = 'fly';
    this.g.hero.grounded = false;
    this.g.hero.vy = -120;
    this.g.sound.play('win');
  }

  get covers() {
    return this.wipe >= 1;
  }

  steer(dt: number) {
    if (this.phase === 'idle') return false;
    const { hero, input, view, fx } = this.g;
    hero.rest(dt);
    hero.vx = 0;
    hero.face = 1;
    hero.x += (this.stand - hero.x) * Math.min(1, dt * 3);
    this.wipe = Math.max(0, Math.min(1, this.wipe + dt * (this.phase === 'exit' ? -1.7 : 1.5)));
    this.run += dt;
    if (this.phase === 'exit') {
      hero.vy = Math.min(140, hero.vy + 260 * dt);
      hero.y = Math.min(0, hero.y + hero.vy * dt);
      if (hero.y >= 0 && this.wipe <= 0) {
        this.phase = 'idle';
        this.rings = [];
        this.g.win();
      }
      return true;
    }
    if (this.phase === 'enter') {
      // Sobe sozinho até a altura da primeira argola enquanto o simulador liga.
      hero.vy += ((-64 - hero.y) * 4 - hero.vy) * Math.min(1, dt * 6);
      if (this.wipe >= 1) {
        this.phase = 'fly';
        this.spawn(view.w * 0.62);
      }
    } else {
      const up = input.held.has('jump');
      hero.vy += (up ? -620 : input.held.has('down') ? 620 : 390) * dt;
      hero.vy = Math.max(-165, Math.min(165, hero.vy));
      if (up && this.count > 2 && this.g.state.hint) this.g.set({ hint: null });
    }
    hero.y += hero.vy * dt;
    const top = -Math.min(178, view.ground - 58);
    if (hero.y > -10 || hero.y < top) {
      hero.y = Math.max(top, Math.min(-10, hero.y));
      hero.vy = 0;
    }
    if (Math.random() < dt * 40) fx.bit({ x: hero.x - 26, y: hero.y - 9 + Math.random() * 6, vx: -120, vy: Math.random() * 20 - 10, life: 0.5, size: 3, color: Math.random() < 0.5 ? '#5ff2e2' : '#ff8fd0' });
    return true;
  }

  private spawn(ahead: number) {
    this.rings.push({ x: this.g.hero.x + ahead, y: PATH[this.count % PATH.length], state: 'next', t: 0 });
    this.count++;
  }

  play(dt: number) {
    if (this.phase !== 'fly') return;
    const { hero, fx, sound } = this.g;
    for (const r of this.rings) {
      r.x -= SPEED * dt;
      r.t += dt;
      if (r.state !== 'next' || r.x > hero.x + 4) continue;
      const ok = Math.abs(hero.y - 24 - r.y) < 34;
      r.state = ok ? 'got' : 'lost';
      r.t = 0;
      if (!ok) {
        fx.popup(hero.x, hero.y - 66, 'QUASE!', '#ffffff');
        continue;
      }
      this.done++;
      fx.burst(r.x, r.y, 24, ['#ffcf55', '#fff3b8', '#5ff2e2'], 190, { g: 0 });
      fx.ring(r.x, r.y, 40, '#fff3b8');
      sound.play('pop', this.done);
      this.g.reward(r.x, r.y, 2);
    }
    this.rings = this.rings.filter((r) => r.x > this.g.camX - 40);
    if (this.done >= this.total) {
      this.phase = 'exit';
      this.rings = this.rings.filter((r) => r.state === 'got');
      hero.vy = 0;
      return;
    }
    const last = Math.max(...this.rings.map((r) => r.x), hero.x);
    if (last < hero.x + this.g.view.w * 0.62) this.spawn(last - hero.x + GAP);
  }

  back(ctx: Ctx, ox: number, oy: number) {
    if (this.phase === 'idle') this.sprite(ctx, 'headset', this.g.clock * 5, this.stand - 15 - ox, -52 - oy);
    if (this.wipe <= 0) return;
    const { w, h } = this.g.view;
    const half = Math.ceil((w * this.wipe * 1.1) / 2 / 8) * 8;
    const mid = Math.round(this.g.hero.x - this.g.camX);
    ctx.save();
    if (this.wipe < 1) {
      ctx.beginPath();
      ctx.rect(mid - half, 0, half * 2, h);
      ctx.clip();
    }
    this.sim(ctx, w, h, -oy);
    ctx.restore();
    if (this.wipe < 1) {
      ctx.fillStyle = '#d6fffa';
      ctx.fillRect(mid - half - 2, 0, 3, h);
      ctx.fillRect(mid + half - 1, 0, 3, h);
    }
    for (const r of this.rings) this.ring(ctx, r, ox, oy, false);
  }
  front(ctx: Ctx, ox: number, oy: number) {
    for (const r of this.rings) this.ring(ctx, r, ox, oy, true);
  }

  /** Meia argola: a metade de trás passa por trás do mago, a da frente por cima. */
  private ring(ctx: Ctx, r: Ring, ox: number, oy: number, near: boolean) {
    if (r.state === 'got' && r.t > 0.25) return;
    const grow = r.state === 'got' ? 1 + r.t * 2 : 1;
    const next = r === this.rings.find((q) => q.state === 'next');
    const [lo, md, hi] = r.state === 'lost' ? ['#4a4478', '#6a62a0', '#8a82c0'] : next ? ['#b8742a', '#ffcf55', '#fff3b8'] : ['#157f93', '#2cc7d6', '#b8fff6'];
    for (let a = -90; a <= 90; a += 3) {
      const q = (a * Math.PI) / 180;
      const x = Math.round(r.x + Math.cos(q) * 12 * grow * (near ? 1 : -1)) - ox;
      const y = Math.round(r.y + Math.sin(q) * 37 * grow) - oy;
      ctx.fillStyle = lo;
      ctx.fillRect(x - 2, y - 1, 5, 4);
      ctx.fillStyle = near ? md : lo;
      ctx.fillRect(x - 1, y - 1, 3, 3);
      if (a < 0) {
        ctx.fillStyle = near ? hi : md;
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  }

  /** O simulador: céu em faixas, sol em linhas, objetos vazados e o chão em grade. */
  private sim(ctx: Ctx, w: number, h: number, ground: number) {
    const horizon = ground - 26;
    if (this.sky?.width !== w || this.sky.height !== horizon) this.sky = backdrop(w, horizon);
    ctx.drawImage(this.sky, 0, 0);
    const px = (x: number, y: number, a: number, b: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), a, b);
    };
    const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 1, 1, c);
    };
    for (let i = 0; i < 46; i++) px((((i * 97.3 - this.run * (8 + (i % 3) * 9)) % w) + w) % w, (i * 53.7) % (horizon * 0.8), i % 7 ? 1 : 2, i % 7 ? 1 : 2, i % 3 ? '#8fa6ff' : '#ffffff');
    // Montanhas em linha
    for (let k = -1; k < w / 90 + 2; k++) {
      const x = k * 90 - ((this.run * 22) % 90);
      const top = horizon - 34 - ((k * 37) % 3) * 9;
      line(x, horizon, x + 45, top, '#7a6cf0');
      line(x + 45, top, x + 90, horizon, '#7a6cf0');
      line(x + 45, top, x + 38, horizon, '#4a42a8');
    }
    // Objetos do laboratório, só contorno: cubo, capelo e óculos
    const span = w + 260;
    [0, 1, 2].forEach((k) => {
      const x = span - ((this.run * 46 + (k * span) / 3) % span) - 100;
      const y = horizon * (0.2 + k * 0.13) + Math.sin(this.run * 1.4 + k) * 5;
      const c = ['#5ff2e2', '#ff8fd0', '#ffcf55'][k];
      const L = (pts: number[][]) => pts.forEach((p, i) => i && line(x + pts[i - 1][0], y + pts[i - 1][1], x + p[0], y + p[1], c));
      if (k === 0) {
        L([[0, 8], [18, 0], [36, 8], [18, 16], [0, 8], [0, 28], [18, 36], [36, 28], [36, 8]]);
        L([[18, 16], [18, 36]]);
      } else if (k === 1) {
        L([[0, 10], [22, 0], [44, 10], [22, 20], [0, 10]]);
        L([[10, 15], [10, 26], [22, 31], [34, 26], [34, 15]]);
        L([[44, 10], [44, 26]]);
      } else {
        L([[4, 0], [40, 0], [40, 18], [28, 18], [22, 12], [16, 18], [4, 18], [4, 0]]);
        L([[8, 4], [36, 4], [36, 12]]);
      }
    });
    // Chão em grade
    px(0, horizon, w, h - horizon, '#140b3c');
    px(0, horizon, w, 2, '#ff8fd0');
    const deep = h - horizon;
    for (let k = -14; k <= 14; k++) {
      const shift = ((this.run * SPEED * 0.35) % 34) / 34;
      const x = w / 2 + (k - shift) * 34;
      line(w / 2 + (x - w / 2) * 0.55, horizon + 1, w / 2 + (x - w / 2) * (0.55 + deep / 46), h, '#7a3ad0');
    }
    for (let k = 0; k < 9; k++) {
      const y = horizon + 3 + k * k * 2.1 + k * 3;
      if (y < h) px(0, y, w, 1, k < 2 ? '#ff8fd0' : '#9a4ae0');
    }
  }
}
