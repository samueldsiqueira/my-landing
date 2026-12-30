import { LAYERS, MAIN, REGIONS, SKY, type Images, type TimeId } from './art';
import type { Fx } from './fx';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const CLOUDS = [
  // [x, altura acima do horizonte, sprite, velocidade]
  [30, 128, 0, 2.2], [210, 176, 2, 3], [360, 112, 1, 1.6], [520, 196, 0, 2.6], [640, 146, 2, 2], [90, 244, 1, 3.4], [420, 268, 2, 3.8], [250, 330, 0, 4.2],
] as const;
const LOOP = 760;
const TIMES: TimeId[] = ['night', 'dawn', 'day', 'gold', 'morning', 'sunset'];
/** Onde fica o sol em cada hora: fração da largura e altura. À noite ele está abaixo do horizonte. */
const SUN: Record<Exclude<TimeId, 'night'>, [number, number]> = { dawn: [0.74, 66], day: [0.6, 206], gold: [0.26, 78], morning: [0.7, 150], sunset: [0.62, 44] };
/** Referência das camadas repetidas: a Indra, para o desenho dela não mudar quando entra um lugar antes. */
const ORIGIN = REGIONS.find((r) => r.id === 'indra')!.x;
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Estrelas fixas no céu, sorteadas uma vez. */
const STARS = Array.from({ length: 150 }, (_, i) => {
  const h = (k: number) => mod(Math.sin(i * 127.1 + k * 311.7) * 43758.5453, 1);
  return { x: h(1), y: 40 + h(2) ** 0.8 * 440, big: h(3) > 0.86, p: h(4) * 6, c: h(5) > 0.7 ? '#ffe9c0' : h(5) > 0.4 ? '#c8d8ff' : '#8fa6e0' };
});

export interface Hour { a: TimeId; b: TimeId; t: number }

/** Tudo o que fica atrás da ação: cinco camadas, seis horas do dia e vida ambiente. */
export class Scenery {
  t = 0;
  private birds = [0, 1, 2].map((i) => ({ x: 120 + i * 17, y: 150 + (i % 2) * 9, p: i * 0.7 }));
  private flock = 60;

  constructor(private img: Images, private calm: boolean) {}

  /** As duas horas entre as quais este ponto do mundo está. */
  hour(x: number): Hour {
    let i = 0;
    while (i < SKY.length - 1 && x >= SKY[i + 1][0]) i++;
    const [x0, a] = SKY[i];
    const next = SKY[i + 1];
    if (!next || x <= x0 || next[1] === a) return { a, b: a, t: 0 };
    return { a, b: next[1], t: (x - x0) / (next[0] - x0) };
  }

  step(dt: number, fx: Fx, left: number, w: number, hour: Hour) {
    this.t += dt;
    if (this.calm) return;
    this.flock += dt * 26;
    if (this.flock > w + 260) this.flock = -120;
    // Vaga-lumes à noite, pólen de manhã, pétalas de dia, folhas à tarde
    if (Math.random() < dt * 7) {
      const k = hour.t > 0.5 ? hour.b : hour.a;
      const x = left + Math.random() * (w + 80);
      if (k === 'night') fx.bit({ x, y: -8 - Math.random() * 80, vx: Math.random() * 16 - 8, vy: -5, life: 2.4, size: 2, color: Math.random() < 0.6 ? '#ffe06a' : '#b8f08a' });
      else if (k === 'dawn' || k === 'morning') fx.bit({ x, y: -10 - Math.random() * 70, vx: 5, vy: -7, life: 2.6, size: 1, color: '#fff3b8' });
      else if (k === 'day') fx.bit({ x, y: -120 - Math.random() * 40, vx: -26, vy: 22, life: 3.6, size: 2, color: Math.random() < 0.5 ? '#ffd0e0' : '#ffffff' });
      else fx.bit({ x, y: -110 - Math.random() * 50, vx: -30, vy: 26, life: 3.8, size: 3, color: ['#ffd763', '#e08a3c', '#c8582e'][Math.floor(Math.random() * 3)] });
    }
  }

  /** Camadas distantes. `gy` é a linha do chão na tela. */
  back(ctx: CanvasRenderingContext2D, left: number, w: number, gy: number, hour: Hour) {
    const { a, b, t } = hour;
    // A hora do lugar vizinho pode ainda estar baixando: até lá, vale a que já chegou inteira.
    const list = (t > 0 ? [a, b] : [a]).filter(this.has);
    if (!list.length) list.push(TIMES.find(this.has)!);
    for (const [i, T] of list.entries()) {
      const alpha = i ? t : 1;
      ctx.globalAlpha = alpha;
      const sky = this.img[`sky-${T}`];
      const top = gy - sky.height;
      if (top > 0) ctx.drawImage(sky, 0, 0, 32, 1, 0, 0, w, top + 1);
      for (let x = 0; x < w; x += 32) ctx.drawImage(sky, x, top);
      if (T === 'night') this.stars(ctx, w, gy, alpha);
      this.bodies(ctx, w, gy, hour, T);
      for (const [cx, h, n, v] of CLOUDS) {
        const c = this.img[`cloud${n}-${T}`];
        const x = mod(cx - (left - ORIGIN) * (0.03 + v * 0.012) + (this.calm ? 0 : this.t * v), LOOP) - 140;
        ctx.drawImage(c, Math.round(x), gy - h - c.height);
      }
      this.tile(ctx, `rock-${T}`, (left - ORIGIN) * 0.1, w, gy - 26);
      this.tile(ctx, `hill-${T}`, (left - ORIGIN) * 0.22, w, gy - 6);
      this.mids(ctx, T, left, w, gy);
      ctx.globalAlpha = 1;
    }
    if (!this.calm && a !== 'night') for (const q of this.birds) ctx.drawImage(this.img.bird, (Math.floor(this.t * 8 + q.p * 3) % 4) * 14, 0, 14, 12, Math.round(q.x + this.flock - 160), Math.round(gy - q.y + Math.sin(this.t * 2 + q.p) * 4), 14, 12);
    for (const r of REGIONS) {
      const n = this.img[`near-${r.id}`];
      const x = r.nearX - Math.round(left * 0.75);
      if (n && x < w && x + n.width > 0) ctx.drawImage(n, x, gy + 4 - n.height);
    }
  }

  private has = (T: TimeId) => LAYERS.every((l) => this.img[`${l}-${T}`]);

  private mids(ctx: CanvasRenderingContext2D, T: TimeId, left: number, w: number, gy: number) {
    for (const r of REGIONS) {
      // Se o trecho não tem esta luz, usa a que tem: na borda de um lugar a diferença é pequena.
      const m = this.img[`mid-${r.id}-${T}`] ?? this.img[`mid-${r.id}-${r.midTimes[0]}`];
      const x = r.midX - Math.round(left * 0.45);
      if (m && x < w && x + m.width > 0) ctx.drawImage(m, x, gy + 4 - m.height);
    }
  }

  /** Sol e lua: cada um sobe ou desce atrás das montanhas na passagem de uma hora para a outra. */
  private bodies(ctx: CanvasRenderingContext2D, w: number, gy: number, { a, b, t }: Hour, T: TimeId) {
    const pos = (k: TimeId, other: TimeId): [number, number] => (k !== 'night' ? SUN[k] : other !== 'night' ? [SUN[other][0], -80] : [0.5, -80]);
    const [x0, y0] = pos(a, b);
    const [x1, y1] = pos(b, a);
    const disc = (i: number, x: number, y: number) => y > -60 && ctx.drawImage(this.img.sun, i * 120, 0, 120, 120, Math.round(w * x) - 60, Math.round(gy - y) - 60, 120, 120);
    const moon = lerp(a === 'night' ? 1 : 0, b === 'night' ? 1 : 0, t);
    if (T === 'night') disc(0, 0.8 - moon * 0.08, lerp(-80, 214, moon));
    disc(TIMES.indexOf(T === 'night' ? (a === 'night' ? b : a) : T) || 1, lerp(x0, x1, t), lerp(y0, y1, t));
  }

  private stars(ctx: CanvasRenderingContext2D, w: number, gy: number, alpha: number) {
    for (const s of STARS) {
      const tw = this.calm ? 1 : 0.55 + 0.45 * Math.sin(this.t * 1.7 + s.p);
      ctx.globalAlpha = alpha * tw;
      ctx.fillStyle = s.c;
      const x = Math.round(s.x * w);
      const y = Math.round(gy - s.y);
      ctx.fillRect(x, y, 1, 1);
      if (s.big) {
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    ctx.globalAlpha = alpha;
  }

  private tile(ctx: CanvasRenderingContext2D, name: string, off: number, w: number, bottom: number) {
    const m = this.img[name];
    for (let x = -mod(Math.round(off), m.width); x < w; x += m.width) ctx.drawImage(m, x, bottom - m.height);
  }

  /** Faixa principal e subsolo. `ox`/`oy` levam o mundo para a tela. */
  ground(ctx: CanvasRenderingContext2D, ox: number, oy: number, w: number, h: number) {
    for (const r of REGIONS) {
      const m = this.img[`main-${r.id}`];
      if (!m || r.x - ox >= w || r.end - ox <= 0) continue;
      ctx.drawImage(m, r.x - ox, -MAIN.top - oy);
    }
    const below = MAIN.h - MAIN.top - oy;
    for (let y = below; y < h; y += 96) for (let x = -mod(ox - ORIGIN, 128); x < w; x += 128) ctx.drawImage(this.img.deep, x, y);
  }
}
