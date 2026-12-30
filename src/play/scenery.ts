import { HOUSE_X, MAIN, SPRITE, STREAM, TIMES, type Images } from './art';
import type { Fx } from './fx';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));

const CLOUDS = [
  // [x, altura acima do horizonte, sprite, velocidade]
  [30, 128, 0, 2.2], [210, 176, 2, 3], [360, 112, 1, 1.6], [520, 196, 0, 2.6], [640, 146, 2, 2], [90, 244, 1, 3.4], [420, 268, 2, 3.8], [250, 330, 0, 4.2],
] as const;
const LOOP = 760;

/** Tudo o que fica atrás da ação: cinco camadas, três horas do dia e vida ambiente. */
export class Scenery {
  t = 0;
  private birds = [0, 1, 2].map((i) => ({ x: 120 + i * 17, y: 150 + (i % 2) * 9, p: i * 0.7 }));
  private flock = 60;

  constructor(private img: Images, private calm: boolean) {}

  /** 0 = amanhecer, 1 = dia, 2 = tarde dourada, conforme o ponto do mundo. */
  hour(x: number) {
    return ramp(x, 330, 700) + ramp(x, 1240, 1560);
  }

  step(dt: number, fx: Fx, left: number, w: number, hour: number) {
    this.t += dt;
    if (this.calm) return;
    this.flock += dt * 26;
    if (this.flock > w + 260) this.flock = -120;
    // Fumaça da chaminé
    if (left < HOUSE_X + 120 && Math.random() < dt * 7) fx.bit({ x: HOUSE_X + 72 + Math.random() * 3, y: -103, vx: 7, vy: -16, drag: 0.2, life: 2.2, size: 4, color: ['#e8c4cc', '#c99fb8', '#f4dcd8'][Math.floor(Math.random() * 3)] });
    // Pólen de manhã, pétalas de dia, folhas à tarde
    if (Math.random() < dt * 7) {
      const k = Math.round(hour);
      const x = left + Math.random() * (w + 80);
      if (k === 0) fx.bit({ x, y: -10 - Math.random() * 70, vx: 5, vy: -7, life: 2.6, size: 1, color: '#fff3b8' });
      else if (k === 1) fx.bit({ x, y: -120 - Math.random() * 40, vx: -26, vy: 22, life: 3.6, size: 2, color: Math.random() < 0.5 ? '#ffd0e0' : '#ffffff' });
      else fx.bit({ x, y: -110 - Math.random() * 50, vx: -30, vy: 26, life: 3.8, size: 3, color: ['#ffd763', '#e08a3c', '#c8582e'][Math.floor(Math.random() * 3)] });
    }
  }

  /** Camadas distantes. `gy` é a linha do chão na tela. */
  back(ctx: CanvasRenderingContext2D, left: number, w: number, gy: number, hour: number) {
    const a = Math.min(1, Math.floor(hour));
    const mixT = hour - a;
    for (const [i, alpha] of [[a, 1], [a + 1, mixT]] as const) {
      if (alpha <= 0) continue;
      const T = TIMES[i];
      ctx.globalAlpha = alpha;
      const sky = this.img[`sky-${T}`];
      const top = gy - sky.height;
      if (top > 0) ctx.drawImage(sky, 0, 0, 32, 1, 0, 0, w, top + 1);
      for (let x = 0; x < w; x += 32) ctx.drawImage(sky, x, top);
      // Sol: nasce baixo, sobe, desce do outro lado.
      const sx = lerp(w * 0.74, w * 0.6, Math.min(1, hour)) - Math.max(0, hour - 1) * w * 0.34;
      const sy = gy - (hour <= 1 ? lerp(66, 206, hour) : lerp(206, 78, hour - 1));
      ctx.drawImage(this.img.sun, i * 120, 0, 120, 120, Math.round(sx) - 60, Math.round(sy) - 60, 120, 120);
      for (const [cx, h, n, v] of CLOUDS) {
        const c = this.img[`cloud${n}-${T}`];
        const x = ((((cx - left * (0.03 + v * 0.012) + (this.calm ? 0 : this.t * v)) % LOOP) + LOOP) % LOOP) - 140;
        ctx.drawImage(c, Math.round(x), gy - h - c.height);
      }
      this.tile(ctx, `rock-${T}`, left * 0.1, w, gy - 26);
      this.tile(ctx, `hill-${T}`, left * 0.22, w, gy - 6);
      ctx.drawImage(this.img[`mid-${T}`], -Math.round(left * 0.45), gy + 4 - 170);
      ctx.globalAlpha = 1;
    }
    if (!this.calm) for (const b of this.birds) ctx.drawImage(this.img.bird, (Math.floor(this.t * 8 + b.p * 3) % 4) * 14, 0, 14, 12, Math.round(b.x + this.flock - 160), Math.round(gy - b.y + Math.sin(this.t * 2 + b.p) * 4), 14, 12);
    ctx.drawImage(this.img.near, -Math.round(left * 0.75), gy + 4 - this.img.near.height);
  }

  private tile(ctx: CanvasRenderingContext2D, name: string, off: number, w: number, bottom: number) {
    const m = this.img[name];
    for (let x = -(Math.round(off) % m.width); x < w; x += m.width) ctx.drawImage(m, x, bottom - m.height);
  }

  /** Riacho, faixa principal e subsolo. `ox`/`oy` levam o mundo para a tela. */
  ground(ctx: CanvasRenderingContext2D, ox: number, oy: number, w: number, h: number) {
    const s = SPRITE.water;
    const f = Math.floor(this.t * 5) % s.n;
    for (let x = STREAM[0]; x < STREAM[1]; x += s.w) ctx.drawImage(this.img.water, f * s.w, 0, Math.min(s.w, STREAM[1] - x), s.h, x - ox, 11 - oy, Math.min(s.w, STREAM[1] - x), s.h);
    ctx.drawImage(this.img.main, ox, 0, w, MAIN.h, 0, -MAIN.top - oy, w, MAIN.h);
    const below = MAIN.h - MAIN.top - oy;
    for (let y = below; y < h; y += 96) for (let x = -(ox % 128); x < w; x += 128) ctx.drawImage(this.img.deep, x, y);
  }
}
