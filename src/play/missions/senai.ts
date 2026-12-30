import type { Region } from '../art';
import type { Game } from '../game';
import { Place, type Ctx, type Hint } from './place';

interface Crystal { x: number; y: number; kind: number; on: boolean }

const COLORS = [['#2cc7d6', '#d6fffa'], ['#f0608c', '#ffd8e4'], ['#ffb83c', '#fff0a8'], ['#7fcf4a', '#e8ffc0']];

/** Santuário da Saúde: um fio de luz sai de um cristal, passa pelo coração e chega ao par dele. */
export class Senai extends Place {
  total = 4;
  hint: Hint = 'link';
  private crystals: Crystal[];
  private heart: [number, number];
  private carry: Crystal | null = null;
  private beat = 0;
  private rest = 0;

  constructor(g: Game, r: Region) {
    super(g, r);
    const { crystals, heart } = r.marks as { crystals: number[][]; heart: [number, number] };
    this.crystals = crystals.map(([x, y, kind]) => ({ x: this.at(x), y: -y, kind, on: false }));
    this.heart = [this.at(heart[0]), -heart[1]];
    this.focus = this.heart[0];
  }

  reset() {
    super.reset();
    this.carry = null;
    this.rest = 0;
    for (const c of this.crystals) c.on = false;
  }
  solve() {
    super.solve();
    this.carry = null;
    for (const c of this.crystals) c.on = true;
  }

  private pair(c: Crystal) {
    return this.crystals.find((o) => o !== c && o.kind === c.kind)!;
  }
  /** Cristal ao alcance da mão. */
  private touching() {
    const { hero } = this.g;
    return this.crystals.find((c) => !c.on && Math.abs(c.x - hero.x) < 24 && Math.abs(c.y - hero.y) < 30);
  }

  near() {
    if (this.g.state.stage !== 'mission') return null;
    const c = this.touching();
    return c && c !== this.carry && (!this.carry || c !== this.pair(this.carry)) ? 'Pegar' : null;
  }
  act() {
    const c = this.touching();
    if (!c) return;
    this.carry = c;
    this.g.hero.castT = 0.25;
    this.g.fx.burst(c.x, c.y - 24, 14, COLORS[c.kind], 100);
    this.g.sound.play('cast');
    if (this.done < 1) this.g.set({ hint: 'carry' });
  }

  pointers() {
    if (this.carry) {
      const p = this.pair(this.carry);
      return [{ x: p.x, color: COLORS[p.kind][0] }];
    }
    return this.crystals.filter((c) => !c.on).map((c) => ({ x: c.x, color: COLORS[c.kind][0] }));
  }

  step(dt: number) {
    if (this.solved) this.beat += dt;
  }

  play(dt: number) {
    if (this.done >= this.total) {
      this.beat += dt;
      this.rest += dt;
      if (this.rest > 0.7) this.g.win();
      return;
    }
    const c = this.touching();
    if (!this.carry || !c || c !== this.pair(this.carry)) return;
    // Chegou ao par: a ligação fecha.
    const { fx, sound } = this.g;
    c.on = true;
    this.carry.on = true;
    this.done++;
    for (const q of [c, this.carry]) fx.burst(q.x, q.y - 24, 18, COLORS[q.kind], 140);
    fx.ring(this.heart[0], this.heart[1], 44, COLORS[c.kind][1]);
    fx.burst(this.heart[0], this.heart[1], 20, COLORS[c.kind], 120);
    fx.popup(c.x, c.y - 52, 'LIGADO!', '#ffffff');
    this.g.reward(c.x, c.y - 30, 3);
    this.g.jolt(0.9, 0.03);
    sound.play('pop', this.done * 2);
    this.carry = null;
    this.g.set({ hint: null });
  }

  /** Fio de luz entre dois pontos, com uma barriga e pulsos que correm. */
  private wire(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, kind: number, live: boolean) {
    const [md, hi] = COLORS[kind];
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2);
    const sag = Math.min(26, n * 0.16);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag + (live ? 0 : Math.sin(t * 9 - this.g.clock * 12) * 2 * Math.sin(t * Math.PI)));
      const pulse = (((i * 2 - this.g.clock * 90) % 46) + 46) % 46 < 7;
      ctx.fillStyle = pulse ? '#ffffff' : md;
      ctx.fillRect(x - 1, y - (pulse ? 2 : 1), 3, pulse ? 4 : 3);
      if (!pulse) {
        ctx.fillStyle = hi;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  back(ctx: Ctx, ox: number, oy: number) {
    const [hx, hy] = this.heart;
    for (const c of this.crystals) if (c.on) this.wire(ctx, c.x - ox, c.y - 30 - oy, hx + Math.sign(c.x - hx) * 14 - ox, hy + 4 - oy, c.kind, true);
    const alive = this.solved || this.done >= this.total;
    const f = alive ? 1 + [0, 1, 2, 3, 0, 3, 3, 3][Math.floor(this.beat * 9) % 8] : 0;
    this.sprite(ctx, 'heart', f, hx - 28 - ox, hy - 27 - oy + Math.sin(this.g.clock * 1.6) * 2);
    // Pontos em volta do coração: quantas ligações já fecharam
    if (!alive) for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + (i - 1.5) * 0.5;
      const k = [...new Set(this.crystals.filter((c) => c.on).map((c) => c.kind))][i];
      ctx.fillStyle = '#4a6a78';
      ctx.fillRect(Math.round(hx + Math.cos(a) * 34) - 3 - ox, Math.round(hy + Math.sin(a) * 34) - 3 - oy, 7, 7);
      ctx.fillStyle = k === undefined ? '#c4dcdc' : COLORS[k][0];
      ctx.fillRect(Math.round(hx + Math.cos(a) * 34) - 2 - ox, Math.round(hy + Math.sin(a) * 34) - 2 - oy, 5, 5);
    }
    const goal = this.carry && this.pair(this.carry);
    for (const c of this.crystals) {
      const lit = c.on || c === this.carry || (c === goal && Math.floor(this.g.clock * 5) % 2 === 0);
      this.sprite(ctx, 'crystal', c.kind * 3 + (lit ? 1 + (Math.floor(this.g.clock * 6) % 2) : 0), c.x - 12 - ox, c.y - 41 + Math.round(Math.sin(this.g.clock * 2.4 + c.x) * 2) - oy);
    }
  }

  front(ctx: Ctx, ox: number, oy: number) {
    if (!this.carry) return;
    const { hero, camX } = this.g;
    this.wire(ctx, this.carry.x - ox, this.carry.y - 26 - oy, Math.round(hero.x - camX) + hero.face * 12, hero.y - 30 - oy, this.carry.kind, false);
  }
}
