import type { Game } from '../game';
import type { Region } from '../art';
import { Place, type Ctx, type Hint, type Target } from './place';
import { Ticket, type Kind } from './ticket';

interface Station { id: string; label: string; x: number; y: number }

/** Ondas de chamados: uma para aprender, depois duas, três e quatro. */
const WAVES: [string, Kind][][] = [
  [['brasil', 'bug']],
  [['latam', 'dialog'], ['eua', 'mail']],
  [['europa', 'bug'], ['brasil', 'dialog'], ['latam', 'mail']],
  [['eua', 'bug'], ['brasil', 'mail'], ['europa', 'dialog'], ['latam', 'bug']],
];

/** Guilda do Suporte: chamados saem dos guichês de quatro regiões, e a magia resolve. */
export class Indra extends Place {
  total = 10;
  hint: Hint = 'cast';
  tickets: Ticket[] = [];
  private stations: Station[];
  private stream: [number, number];
  private chimney: number;
  private wave = 0;
  private waveT = 0;
  private queue: [number, string, Kind][] = [];
  private glad: Record<string, number> = {};
  private combo = 0;
  private comboT = 0;

  constructor(g: Game, r: Region) {
    super(g, r);
    const { stations, stream, houseX } = r.marks as { stations: Station[]; stream: [number, number]; houseX: number };
    this.stations = stations.map((s) => ({ ...s, x: this.at(s.x), y: -s.y }));
    this.stream = [this.at(stream[0]), this.at(stream[1])];
    this.chimney = this.at(houseX) + 72;
  }

  reset() {
    super.reset();
    this.tickets = [];
    this.queue = [];
    this.glad = {};
    this.combo = 0;
    this.wave = 0;
  }
  solve() {
    super.solve();
    for (const t of this.tickets) t.pop(this.g.fx);
    this.tickets = [];
    this.queue = [];
    this.party();
  }
  start() {
    this.launch(0.7);
  }
  leave() {
    this.glad = {};
  }

  targets(): Target[] {
    return this.tickets;
  }
  pointers() {
    return this.tickets.map((t) => ({ x: t.x, label: t.from.label }));
  }

  hit(target: Target) {
    const t = target as Ticket;
    const { g } = this;
    t.hp--;
    t.flash = 0.09;
    t.vx += Math.sign(t.x - g.hero.x) * 90;
    if (t.hp > 0) {
      g.fx.burst(t.x, t.cy, 9, ['#ffffff', '#5ff2e2'], 120);
      g.sound.play('hit');
      return;
    }
    t.pop(g.fx);
    this.combo = this.comboT > 0 ? this.combo + 1 : 1;
    this.comboT = 2.4;
    this.glad[t.from.id] = 2.2;
    this.done++;
    if (g.state.hint) g.set({ hint: null });
    // Curto de propósito: a região já responde no guichê, e texto longo cobria a placa e o rosto dela.
    g.fx.popup(t.x, t.cy - 14, this.combo > 1 ? `X${this.combo}` : 'RESOLVIDO', this.combo > 1 ? '#ffe06a' : '#ffffff');
    g.reward(t.x, t.cy);
    g.sound.play('pop', this.combo);
    g.jolt(1, 0.035);
    if (this.done >= this.total) {
      this.tickets = [];
      this.party();
      g.win();
    }
  }

  private party() {
    this.queue = [];
    for (const s of this.stations) this.glad[s.id] = 99;
  }

  step(dt: number) {
    for (const k in this.glad) this.glad[k] = Math.max(0, this.glad[k] - dt);
    if (!this.g.reduced && Math.random() < dt * 7) this.g.fx.bit({ x: this.chimney + Math.random() * 3, y: -103, vx: 7, vy: -16, drag: 0.2, life: 2.2, size: 4, color: ['#e8c4cc', '#c99fb8', '#f4dcd8'][Math.floor(Math.random() * 3)] });
  }

  play(dt: number) {
    const { hero, fx, sound } = this.g;
    this.comboT -= dt;
    this.waveT += dt;
    for (const q of this.queue) q[0] -= dt;
    for (const [, from, kind] of this.queue.filter((q) => q[0] <= 0)) {
      const s = this.stations.find((v) => v.id === from)!;
      this.tickets.push(new Ticket(kind, s, this.r.arena!));
      fx.burst(s.x, s.y - 30, 12, ['#ff7a78', '#ffffff'], 100);
      sound.play('alert');
    }
    this.queue = this.queue.filter((q) => q[0] > 0);
    for (const t of [...this.tickets]) {
      t.step(dt, hero.x, hero.y);
      if (t.dead || !t.ready) continue;
      const dx = Math.abs(t.x - hero.x);
      const dy = t.cy - (hero.y - 20);
      if (dx < 19 && Math.abs(dy) < 28) {
        // Cair em cima também resolve.
        if (hero.vy > 60 && hero.y - 4 < t.cy) {
          hero.vy = -230;
          t.hp = 1;
          this.hit(t);
        } else if (hero.hurt(t.x, fx, sound)) {
          this.combo = 0;
          this.g.jolt(1.6);
        }
      }
    }
    this.tickets = this.tickets.filter((t) => !t.dead);
    if (!this.solved && !this.queue.length && this.wave < WAVES.length - 1 && (!this.tickets.length || this.waveT > 7)) {
      this.wave++;
      this.launch(0.45);
    }
  }

  private launch(delay: number) {
    this.waveT = 0;
    this.queue.push(...WAVES[this.wave].map(([from, kind], i): [number, string, Kind] => [delay + i * 0.42, from, kind]));
  }

  /** Riacho sob a ponte. */
  under(ctx: Ctx, ox: number, oy: number) {
    const s = this.g.sprite('water');
    if (!s) return;
    const [a, b] = this.stream;
    const f = Math.floor(this.g.clock * 5) % s.n;
    for (let x = a; x < b; x += s.w) ctx.drawImage(s.img, f * s.w, 0, Math.min(s.w, b - x), s.h, x - ox, 11 - oy, Math.min(s.w, b - x), s.h);
  }

  back(ctx: Ctx, ox: number, oy: number) {
    this.people(ctx, ox, oy);
    for (const t of this.tickets) {
      const s = this.g.sprite(t.kind);
      if (s) t.draw(ctx, s, ox, oy);
    }
  }

  /** Quem está em cada guichê: calmo, aflito com chamado aberto ou comemorando. */
  private people(ctx: Ctx, ox: number, oy: number) {
    const { clock, view } = this.g;
    const s = this.g.sprite('people');
    const b = this.g.sprite('bubble');
    if (!s || !b) return;
    this.stations.forEach((st, i) => {
      const x = st.x - 12 - ox;
      if (x < -40 || x > view.w + 40) return;
      const open = this.tickets.some((t) => t.from.id === st.id);
      const glad = (this.glad[st.id] ?? 0) > 0;
      const mood = open ? 2 : glad ? 4 : 0;
      const f = i * 6 + mood + (Math.floor(clock * (mood ? 6 : 1.6) + i * 0.4) % 2);
      ctx.drawImage(s.img, f * s.w, 0, s.w, 26, x, st.y - 41 - oy, s.w, 26);
      if (open || glad) ctx.drawImage(b.img, (open ? 0 : 1) * b.w, 0, b.w, b.h, x + 2, st.y - 86 - oy + Math.round(Math.sin(clock * 7 + i) * 2), b.w, b.h);
    });
  }
}
