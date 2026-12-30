import type { Region } from '../art';
import type { Game } from '../game';
import { Place, type Ctx, type Hint, type Target } from './place';

interface Form extends Target { belt: Belt; at: number }
interface Belt { id: string; label: string; x: number; y: number; forms: Form[]; hand: number; learned: number }

const SPACING = 36;
const HALF = 50;
const LESSONS = 3;

/** Torres de Transmissão: três formulários à mão ensinam o robô da esteira, e ele assume o trabalho repetido. */
export class Tim extends Place {
  total = 4;
  reach = 126;
  hint: Hint = 'teach';
  pose = 'proud' as const;
  private belts: Belt[];
  private rest = 0;

  constructor(g: Game, r: Region) {
    super(g, r);
    this.belts = (r.marks as { belts: { id: string; label: string; x: number; y: number }[] }).belts.map((b) => ({ ...b, x: this.at(b.x), y: -b.y, forms: [], hand: 0, learned: -1 }));
  }

  reset() {
    super.reset();
    this.rest = 0;
    for (const b of this.belts) {
      b.hand = 0;
      b.learned = -1;
      b.forms = [0, 1, 2].map((i) => this.form(b, HALF - 14 - i * SPACING));
    }
  }
  solve() {
    super.solve();
    for (const b of this.belts) {
      b.hand = LESSONS;
      if (b.learned < 0) b.learned = 1;
    }
  }

  private form(belt: Belt, at: number): Form {
    return { belt, at, x: belt.x + at, cy: belt.y - 28, ready: true, dead: false, hp: 1, aimed: 0 };
  }

  targets(): Target[] {
    return this.belts.filter((b) => b.learned < 0).flatMap((b) => b.forms.filter((f) => !f.dead && Math.abs(f.at) < HALF - 4));
  }
  pointers() {
    return this.belts.filter((b) => b.learned < 0).map((b) => ({ x: b.x, label: b.label, color: '#8fb4ff' }));
  }

  hit(t: Target) {
    const f = t as Form;
    const b = f.belt;
    const { fx, sound } = this.g;
    if (b.learned >= 0) return;
    f.dead = true;
    b.hand++;
    fx.burst(f.x, f.cy, 12, ['#3fbf7a', '#a8f0c4', '#ffffff'], 110);
    sound.play('pop', b.hand);
    this.g.reward(f.x, f.cy, 1);
    if (b.hand < LESSONS) return;
    b.learned = 0;
    this.done++;
    if (this.g.state.hint) this.g.set({ hint: null });
    fx.popup(b.x, b.y - 96, 'APRENDEU!', '#8ffcf0');
    fx.ring(b.x + 24, b.y - 34, 34, '#5ff2e2');
    fx.burst(b.x + 24, b.y - 34, 26, ['#5ff2e2', '#d6fffa', '#ffcf55'], 160);
    this.g.jolt(1, 0.03);
  }

  step(dt: number) {
    for (const b of this.belts) {
      if (b.learned >= 0) b.learned += dt;
      const auto = b.learned > 0.5;
      const v = auto ? 74 : 20;
      for (const f of b.forms) {
        f.at += v * dt;
        f.x = b.x + f.at;
        // O robô carimba cada formulário que passa por ele.
        if (auto && !f.dead && f.at > 14) {
          f.dead = true;
          if (this.seen(0)) this.g.fx.burst(f.x, f.cy, 4, ['#3fbf7a', '#d6fffa'], 60, { life: 0.3 });
        }
      }
      b.forms = b.forms.filter((f) => f.at < HALF);
      const last = Math.min(...b.forms.map((f) => f.at));
      if (last > -HALF + SPACING - 4) b.forms.push(this.form(b, last - SPACING));
    }
  }

  play(dt: number) {
    if (this.done < this.total) return;
    // Um respiro para ver as quatro esteiras trabalhando sozinhas.
    this.rest += dt;
    if (this.rest > 1.1) this.g.win(this.pose);
  }

  back(ctx: Ctx, ox: number, oy: number) {
    const { clock } = this.g;
    for (const b of this.belts) {
      const auto = b.learned > 0.5;
      const mood = b.learned < 0 ? (b.hand ? 1 + (Math.floor(clock * 5) % 2) : 0) : auto ? 3 + (Math.floor(clock * 10 + b.x) % 4) : 1 + (Math.floor(clock * 14) % 2);
      this.sprite(ctx, 'robot', mood, b.x + 8 - ox, b.y - 60 - oy);
      this.sprite(ctx, 'belt', auto ? clock * 26 : clock * 7, b.x - 52 - ox, b.y - 18 - oy);
      for (const f of b.forms) if (Math.abs(f.at) < HALF - 2) this.sprite(ctx, 'form', f.dead ? 1 : 0, f.x - 9 - ox, f.cy - 9 - oy);
      // Três luzes: quantas vezes o robô já viu fazer
      for (let i = 0; i < LESSONS; i++) {
        ctx.fillStyle = '#1b0f33';
        ctx.fillRect(b.x - 16 + i * 11 - ox, b.y - 12 - oy, 9, 7);
        ctx.fillStyle = i < b.hand ? (b.learned >= 0 ? '#5ff2e2' : '#ffcf55') : '#4c5a8c';
        ctx.fillRect(b.x - 15 + i * 11 - ox, b.y - 11 - oy, 7, 5);
      }
    }
  }
}
