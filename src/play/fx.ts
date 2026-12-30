import { pixelText, pixelTextWidth } from './art';

interface Bit { x: number; y: number; vx: number; vy: number; g: number; drag: number; t: number; life: number; size: number; color: string; add?: boolean }
interface Popup { x: number; y: number; t: number; text: string; color: string; big?: boolean }
interface Ring { x: number; y: number; t: number; r: number; color: string }

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Faíscas, anéis e números que sobem. Tudo em pixels do mundo, sem antisserrilhado. */
export class Fx {
  bits: Bit[] = [];
  popups: Popup[] = [];
  rings: Ring[] = [];
  /** Com movimento reduzido, sobra um quarto das partículas. */
  constructor(private density = 1) {}

  bit(b: Partial<Bit> & { x: number; y: number }) {
    if (this.bits.length < 420) this.bits.push({ vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: 0.5, size: 1, color: '#fff', ...b });
  }
  burst(x: number, y: number, n: number, colors: string[], speed = 130, o: Partial<Bit> = {}) {
    for (let i = 0; i < n * this.density; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(0.25, 1) * speed;
      this.bit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 220, drag: 2.2, life: rand(0.25, 0.7), size: Math.random() < 0.35 ? 3 : 2, color: colors[i % colors.length], ...o });
    }
  }
  dust(x: number, y: number, dir: number, n = 4) {
    for (let i = 0; i < n * this.density; i++)
      this.bit({ x: x + rand(-4, 4), y: y - 1, vx: dir * rand(8, 46), vy: rand(-34, -6), g: 30, drag: 3, life: rand(0.2, 0.5), size: Math.random() < 0.5 ? 3 : 2, color: Math.random() < 0.5 ? '#f2e2cc' : '#cdb7a6' });
  }
  ring(x: number, y: number, r: number, color: string) {
    this.rings.push({ x, y, r, color, t: 0 });
  }
  popup(x: number, y: number, text: string, color: string, big = false) {
    this.popups.push({ x, y, text, color, big, t: 0 });
  }

  step(dt: number) {
    for (const b of this.bits) {
      b.t += dt;
      b.vy += b.g * dt;
      const k = Math.exp(-b.drag * dt);
      b.vx *= k;
      b.vy *= k;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    this.bits = this.bits.filter((b) => b.t < b.life);
    for (const p of this.popups) {
      p.t += dt;
      p.y -= 26 * Math.max(0, 1 - p.t * 1.2) * dt * 1.6;
    }
    this.popups = this.popups.filter((p) => p.t < 1.15);
    for (const r of this.rings) r.t += dt;
    this.rings = this.rings.filter((r) => r.t < 0.32);
  }

  draw(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
    for (const r of this.rings) {
      const k = r.t / 0.32;
      const rad = r.r * (1 - (1 - k) ** 3);
      ctx.fillStyle = r.color;
      const n = Math.max(12, Math.round(rad * 3));
      const s = k < 0.4 ? 3 : k < 0.75 ? 2 : 1;
      for (let i = 0; i < n; i++) if (k < 0.7 || i % 3) ctx.fillRect(Math.round(r.x + Math.cos((i / n) * Math.PI * 2) * rad) - ox, Math.round(r.y + Math.sin((i / n) * Math.PI * 2) * rad) - oy, s, s);
    }
    for (const b of this.bits) {
      const s = Math.max(1, Math.ceil(b.size * (1 - b.t / b.life)));
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.round(b.x) - ox, Math.round(b.y) - oy, s, s);
    }
  }
  drawPopups(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
    for (const p of this.popups) {
      if (p.t > 0.85 && Math.floor(p.t * 24) % 2) continue;
      pixelText(ctx, p.text, Math.round(p.x - pixelTextWidth(p.text) / 2) - ox, Math.round(p.y) - oy, p.color, '#1b0f33');
    }
  }
}
