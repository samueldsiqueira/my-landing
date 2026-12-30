import type { Region } from '../art';
import type { Game } from '../game';
import { Place, type Ctx, type Hint, type Target } from './place';

interface Flame extends Target { id: 'estudos' | 'indra' | 'tim'; label: string; life: number }

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const index = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5)) - 1;
/** Quanto dura um mês do curso e quanto dura uma chama, em segundos. */
const MONTH = 0.5;
const BURN = 6.5;

/**
 * Universidade: o tempo do curso só anda com os estudos e o trabalho acesos ao mesmo tempo. A chama da Indra
 * termina e a da TIM começa nos meses em que isso aconteceu de verdade.
 */
export class Faculdade extends Place {
  total = 10;
  reach = 128;
  hint: Hint = 'flame';
  private flames: Flame[];
  private windows: { x: number; top: number; dx: number; dy: number; w: number; h: number };
  private months: number;
  private start0: number;
  private indraUntil: number;
  private timFrom: number;
  private t = 0;

  constructor(g: Game, r: Region) {
    super(g, r);
    const { flames, windows } = r.marks as { flames: Record<string, [number, number]>; windows: Faculdade['windows'] };
    this.flames = (['indra', 'estudos', 'tim'] as const).map((id) => ({
      id, label: id === 'tim' ? 'TIM' : id === 'indra' ? 'INDRA' : 'ESTUDOS', x: this.at(flames[id][0]), cy: -flames[id][1] - 42, life: 0, ready: true, dead: true, hp: 1, aimed: 0,
    }));
    this.windows = windows;
    this.focus = this.at(flames.estudos[0]);
    const { course, indraEnd, timStart } = g.facts;
    this.start0 = index(course.start);
    this.months = index(course.end) - this.start0 + 1;
    this.indraUntil = index(indraEnd) - this.start0;
    this.timFrom = index(timStart) - this.start0;
  }

  /** Mês do curso, contado a partir do ingresso. */
  private get month() {
    return Math.min(this.months - 1, Math.floor(this.t));
  }
  private needed(f: Flame) {
    return f.id === 'estudos' || (f.id === 'indra' ? this.month <= this.indraUntil : this.month >= this.timFrom);
  }

  reset() {
    super.reset();
    this.t = 0;
    for (const f of this.flames) {
      f.life = 0;
      f.dead = true;
      f.aimed = 0;
    }
  }
  solve() {
    super.solve();
    this.t = this.months;
    for (const f of this.flames) f.life = f.id === 'indra' ? 0 : 1;
  }
  start() {
    for (const f of this.flames) {
      f.life = f.id === 'tim' ? 0 : 0.42;
      f.dead = f.id === 'tim';
    }
  }

  note() {
    const m = this.start0 + this.month;
    return `${MONTHS[m % 12]}/${Math.floor(m / 12)}`;
  }
  targets() {
    return this.flames;
  }
  pointers() {
    return this.flames.filter((f) => !f.dead && f.life < 0.45).map((f) => ({ x: f.x, label: f.label, color: '#ffcf55' }));
  }

  hit(t: Target) {
    const f = t as Flame;
    const { fx, sound } = this.g;
    f.life = 1;
    fx.burst(f.x, f.cy, 18, ['#fffbe0', '#ffe06a', '#ff9a3c'], 130, { g: -80 });
    fx.ring(f.x, f.cy, 22, '#ffe06a');
    sound.play('hit');
    if (this.g.state.hint === 'flame' && this.flames.every((v) => v.dead || v.life > 0.5)) this.g.set({ hint: null });
  }

  play(dt: number) {
    const { fx, sound } = this.g;
    const lit = this.flames.filter((f) => this.needed(f));
    for (const f of this.flames) {
      const need = this.needed(f);
      if (need && f.dead) {
        // A TIM começa: o braseiro novo pede fogo.
        f.dead = false;
        f.life = 0;
        fx.popup(f.x, f.cy - 26, 'ACENDA!', '#ffe06a');
        fx.ring(f.x, f.cy, 34, '#ffe06a');
        sound.play('alert');
      }
      if (!need && !f.dead) {
        f.dead = true;
        f.life = 0;
        fx.popup(f.x, f.cy - 26, 'JUL. 2022', '#ffffff');
        fx.burst(f.x, f.cy, 26, ['#ffe06a', '#ff9a3c', '#c9b8d8'], 120, { g: -60 });
      }
      if (f.dead || f.life <= 0) continue;
      f.life = Math.max(0, f.life - dt / BURN);
      if (f.life === 0) {
        fx.popup(f.x, f.cy - 20, 'APAGOU', '#ff9a8a');
        fx.burst(f.x, f.cy, 14, ['#c9b8d8', '#8a7a9c'], 50, { g: -50, life: 0.9 });
        sound.play('hurt');
      }
    }
    if (!lit.every((f) => f.life > 0)) return;
    const before = this.month;
    this.t += dt / MONTH;
    this.done = Math.min(this.total, Math.floor((this.t / this.months) * this.total));
    if (this.month !== before) {
      const [x, y] = this.pane(before);
      fx.burst(x + 7, y + 5, 5, ['#fff3b8', '#ffcf55'], 50, { life: 0.4 });
      if (this.month % 6 === 0) {
        this.g.reward(this.at(490), -112, 2);
        sound.play('pop', this.month / 6);
      }
    }
    if (this.t >= this.months) this.g.win();
  }

  /** Janela da torre que corresponde a um mês, de baixo para cima. */
  private pane(m: number): [number, number] {
    const w = this.windows;
    return [this.at(w.x + (m % 6) * w.dx), -w.top + (4 - Math.floor(m / 6)) * w.dy];
  }

  back(ctx: Ctx, ox: number, oy: number) {
    const w = this.windows;
    for (let m = 0; m < Math.min(this.months, Math.floor(this.t)); m++) {
      const [x, y] = this.pane(m);
      ctx.fillStyle = '#ffd471';
      ctx.fillRect(x - ox, y - oy, w.w, w.h);
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(x - ox, y - oy, w.w, 4);
      ctx.fillStyle = '#a0703c';
      ctx.fillRect(x + 6 - ox, y - oy, 1, w.h);
    }
    for (const f of this.flames) {
      const x = f.x - 11 - ox;
      if (f.life > 0) this.sprite(ctx, 'flame', (f.life > 0.6 ? 8 : f.life > 0.28 ? 4 : 0) + (Math.floor(this.g.clock * 10 + f.x) % 4), x, f.cy - 1 - 20 - oy + 4);
      if (this.g.state.stage === 'mission' && !f.dead) {
        // Quanto falta para a chama apagar
        const bw = 26;
        const by = f.cy + 58 - oy;
        ctx.fillStyle = '#1b0f33';
        ctx.fillRect(Math.round(f.x - bw / 2) - 1 - ox, by - 1, bw + 2, 5);
        ctx.fillStyle = f.life > 0.6 ? '#ffcf55' : f.life > 0.28 ? '#ff9a3c' : '#e23c58';
        ctx.fillRect(Math.round(f.x - bw / 2) - ox, by, Math.round(bw * f.life), 3);
      }
    }
  }
}
