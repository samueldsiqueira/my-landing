import { LEDGES, MAIN, PLAZA, SPRITE, STATIONS, TOWER_X, pixelText, pixelTextWidth, type Images, type StationId } from './art';
import { Fx } from './fx';
import { Hero, WORLD_END } from './hero';
import type { Input } from './input';
import { Scenery } from './scenery';
import type { Sound } from './sound';
import { Ticket, type Kind } from './tickets';

export type Stage = 'walk' | 'mission' | 'won' | 'after' | 'end';
export interface PlayState {
  stage: Stage;
  done: number;
  xp: number;
  /** Dica do momento: muda conforme o que a pessoa já fez. */
  hint: 'move' | 'jump' | 'cast' | 'go' | null;
}
export const TOTAL = 10;

/** Ondas de chamados: uma para aprender, depois duas, três e quatro. */
const WAVES: [StationId, Kind][][] = [
  [['brasil', 'bug']],
  [['latam', 'dialog'], ['eua', 'mail']],
  [['europa', 'bug'], ['brasil', 'dialog'], ['latam', 'mail']],
  [['eua', 'bug'], ['brasil', 'mail'], ['europa', 'dialog'], ['latam', 'bug']],
];
const STEP = 1 / 120;

interface Bolt { x: number; y: number; vx: number; vy: number; t: number; target: Ticket | null }
interface Coin { x: number; y: number; vx: number; vy: number; t: number; free: boolean; got?: boolean }

export class Game {
  hero = new Hero();
  fx: Fx;
  scenery: Scenery;
  tickets: Ticket[] = [];
  bolts: Bolt[] = [];
  coins: Coin[] = [];
  state: PlayState = { stage: 'walk', done: 0, xp: 0, hint: 'move' };
  view = { w: 480, h: 300, ground: 244 };
  camX = 0;
  private wave = 0;
  private queue: [number, StationId, Kind][] = [];
  private waveT = 0;
  private glad: Record<string, number> = {};
  private clock = 0;
  private acc = 0;
  private freeze = 0;
  private slow = 0;
  private shake = 0;
  private cooldown = 0;
  private combo = 0;
  private comboT = 0;
  private wonT = 0;
  private ctx: CanvasRenderingContext2D;

  constructor(
    private canvas: HTMLCanvasElement,
    private img: Images,
    private input: Input,
    private sound: Sound,
    private opt: { reduced: boolean; onState: (s: PlayState) => void },
  ) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.fx = new Fx(opt.reduced ? 0.25 : 1);
    this.scenery = new Scenery(img, opt.reduced);
    this.reset();
  }

  reset() {
    this.hero = new Hero();
    this.tickets = [];
    this.bolts = [];
    this.queue = [];
    this.wave = 0;
    this.combo = 0;
    this.glad = {};
    this.coins = [];
    const arc = (x: number, y: number, n: number, w: number, h: number) => {
      for (let i = 0; i < n; i++) this.coins.push({ x: x + (i * w) / (n - 1), y: y - Math.sin((i / (n - 1)) * Math.PI) * h, vx: 0, vy: 0, t: i * 0.12, free: false });
    };
    arc(304, -42, 3, 44, 5);
    arc(376, -68, 3, 44, 5);
    arc(560, -22, 5, 72, 20);
    arc(1420, -22, 5, 110, 24);
    this.camX = 0;
    this.set({ stage: 'walk', done: 0, xp: 0, hint: 'move' });
  }

  private set(p: Partial<PlayState>) {
    this.state = { ...this.state, ...p };
    this.opt.onState(this.state);
  }

  /** Dimensiona a tela em pixels do mundo; cada um vira um quadrado inteiro de pixels do aparelho. */
  resize(cssW: number, cssH: number, dpr: number, band: number) {
    const dw = cssW * dpr;
    const dh = cssH * dpr;
    const portrait = cssH > cssW;
    const scale = Math.max(1, Math.round(Math.min(dh / (portrait ? 380 : 272), dw / (portrait ? 232 : 400))));
    const w = Math.ceil(dw / scale);
    const h = Math.ceil(dh / scale);
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = `${(w * scale) / dpr}px`;
    this.canvas.style.height = `${(h * scale) / dpr}px`;
    this.ctx.imageSmoothingEnabled = false;
    // `band` é a faixa dos botões de toque: o chão sobe para os dedos não cobrirem o mago.
    this.view = { w, h, ground: h - Math.max(portrait ? 70 : 46, Math.round((band * dpr) / scale)) };
    this.camX = this.goalX();
    this.draw();
  }

  private goalX() {
    const { w } = this.view;
    const lead = this.state.stage === 'mission' ? 0 : this.hero.face * w * 0.07;
    let x = this.hero.x - w * 0.46 + lead;
    if (this.state.stage === 'mission') {
      const pad = 26;
      const lo = PLAZA[0] - pad;
      const hi = PLAZA[1] + pad - w;
      x = lo < hi ? Math.max(lo, Math.min(hi, x)) : (lo + hi) / 2;
    }
    return Math.max(0, Math.min(MAIN.w - w, x));
  }

  frame(ms: number) {
    this.acc = Math.min(0.06, this.acc + ms / 1000);
    while (this.acc >= STEP) {
      this.acc -= STEP;
      this.tick(STEP);
    }
    this.draw();
  }

  private tick(real: number) {
    this.shake = Math.max(0, this.shake - real * 9);
    if (this.freeze > 0) {
      this.freeze -= real;
      return;
    }
    if (this.slow > 0) this.slow -= real;
    const dt = this.slow > 0 ? real * 0.3 : real;
    this.clock += dt;
    const { hero, input, fx, state } = this;

    const bounds: [number, number] = state.stage === 'mission' ? [PLAZA[0] + 8, PLAZA[1] - 8] : [18, WORLD_END];
    hero.step(dt, input, fx, this.sound, bounds);
    this.cast(dt);
    this.mission(dt);
    this.stepCoins(dt);
    fx.step(dt);
    const hour = this.scenery.hour(this.camX + this.view.w / 2);
    this.scenery.step(dt, fx, this.camX, this.view.w, hour);
    this.camX += (this.goalX() - this.camX) * (1 - Math.exp(-dt * (state.stage === 'mission' ? 5 : 6.5)));

    // Dicas: somem quando a pessoa faz.
    if (state.hint === 'move' && hero.x > 212) this.set({ hint: input.used.has('jump') ? null : 'jump' });
    if (state.hint === 'jump' && (input.used.has('jump') || hero.x > 470)) this.set({ hint: null });
    if (state.stage === 'after' && hero.x > TOWER_X + 118) {
      this.set({ stage: 'end', hint: null });
      input.clear();
      hero.hidden = true;
      fx.burst(TOWER_X + 128, -30, 40, ['#5ff2e2', '#d6fffa', '#9266f0', '#c4a4ff'], 170);
      fx.ring(TOWER_X + 128, -30, 40, '#d6fffa');
      this.sound.play('win');
    }
  }

  /* ------------------------------------------------------------------ magia */

  private cast(dt: number) {
    const { hero, input } = this;
    this.cooldown -= dt;
    if (!hero.cheer && hero.hurtT <= 0 && this.cooldown <= 0 && (input.take('cast') || input.held.has('cast'))) {
      this.cooldown = 0.27;
      const target = this.aim();
      if (target) {
        const side = Math.sign(target.x - hero.x) || hero.face;
        hero.face = side;
        target.aimed++;
      }
      hero.castT = 0.3;
      const { x, y } = hero.tip;
      this.bolts.push({ x, y, vx: hero.face * 330, vy: (Math.random() - 0.5) * 120 - 30, t: 0, target });
      this.fx.burst(x, y, 8, ['#d6fffa', '#5ff2e2', '#ffffff'], 90, { g: 0, life: 0.3 });
      this.sound.play('cast');
    }
    for (const b of this.bolts) {
      b.t += dt;
      const g = b.target;
      if (g && !g.dead) {
        const dx = g.x - b.x;
        const dy = g.cy - b.y;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, dt * (7 + b.t * 26));
        b.vx += ((dx / d) * 380 - b.vx) * k;
        b.vy += ((dy / d) * 380 - b.vy) * k;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (Math.random() < dt * 90) this.fx.bit({ x: b.x, y: b.y, vx: -b.vx * 0.06, vy: -b.vy * 0.06, drag: 2, life: 0.34, size: 3, color: Math.random() < 0.5 ? '#5ff2e2' : '#c4a4ff' });
      const hit = this.tickets.find((t) => t.ready && !t.dead && Math.hypot(t.x - b.x, t.cy - b.y) < 15);
      if (hit) {
        b.t = 9;
        if (b.target) b.target.aimed--;
        this.damage(hit);
      } else if (b.t > (g && !g.dead ? 1.6 : 0.55) || b.y > 0) {
        if (g) g.aimed--;
        b.t = 9;
        this.fx.burst(b.x, b.y, 6, ['#5ff2e2', '#d6fffa'], 60, { g: 0, life: 0.25 });
      }
    }
    this.bolts = this.bolts.filter((b) => b.t < 9);
  }

  /** O alvo mais perto, com preferência para quem está na frente e ainda não tem magia a caminho. */
  private aim() {
    let best: Ticket | null = null;
    let score = 330;
    for (const t of this.tickets) {
      const dx = t.x - this.hero.x;
      const d = Math.hypot(dx, t.cy - (this.hero.y - 24)) + (Math.sign(dx) !== this.hero.face ? 60 : 0) + Math.max(0, t.aimed + 1 - t.hp) * 160;
      if (d < score) [best, score] = [t, d];
    }
    return best;
  }

  private damage(t: Ticket) {
    t.hp--;
    t.flash = 0.09;
    t.vx += Math.sign(t.x - this.hero.x) * 90;
    if (t.hp > 0) {
      this.fx.burst(t.x, t.cy, 9, ['#ffffff', '#5ff2e2'], 120);
      this.sound.play('hit');
      return;
    }
    this.resolve(t);
  }

  private resolve(t: Ticket) {
    t.pop(this.fx);
    this.combo = this.comboT > 0 ? this.combo + 1 : 1;
    this.comboT = 2.4;
    this.glad[t.from] = 2.2;
    const done = this.state.done + 1;
    this.set({ done, hint: null });
    // Curto de propósito: a região já responde no guichê, e texto longo cobria a placa e o rosto dela.
    this.fx.popup(t.x, t.cy - 14, this.combo > 1 ? `X${this.combo}` : 'RESOLVIDO', this.combo > 1 ? '#ffe06a' : '#ffffff');
    for (let i = 0; i < 3; i++) this.coins.push({ x: t.x, y: t.cy, vx: (i - 1) * 70, vy: -140 - Math.random() * 50, t: 0, free: true });
    this.sound.play('pop', this.combo);
    if (!this.opt.reduced) {
      this.shake = 1;
      this.freeze = 0.035;
    }
    if (done >= TOTAL) {
      this.tickets = [];
      this.win();
    }
  }

  /* ------------------------------------------------------------------ missão */

  private mission(dt: number) {
    const { hero, state } = this;
    this.comboT -= dt;
    for (const k in this.glad) this.glad[k] = Math.max(0, this.glad[k] - dt);
    if (state.stage === 'walk' && hero.x > PLAZA[0] + 56) {
      this.set({ stage: 'mission', hint: 'cast' });
      this.wave = 0;
      this.launch(0.7);
    }
    if (state.stage === 'won') {
      this.wonT += dt;
      if (Math.random() < dt * 9) {
        const x = this.camX + Math.random() * this.view.w;
        const y = -90 - Math.random() * 90;
        this.fx.burst(x, y, 16, [['#ffcf55', '#fff3b8'], ['#5ff2e2', '#d6fffa'], ['#ff8fb0', '#ffd0e0'], ['#9266f0', '#c4a4ff']][Math.floor(Math.random() * 4)], 120);
      }
      return;
    }
    if (state.stage !== 'mission') return;
    this.waveT += dt;
    for (const q of this.queue) q[0] -= dt;
    for (const [, from, kind] of this.queue.filter((q) => q[0] <= 0)) {
      this.tickets.push(new Ticket(kind, from));
      const s = STATIONS.find((v) => v.id === from)!;
      this.fx.burst(s.x, -s.y - 30, 12, ['#ff7a78', '#ffffff'], 100);
      this.sound.play('alert');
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
          this.damage(t);
        } else if (hero.hurt(t.x, this.fx, this.sound)) {
          this.combo = 0;
          if (!this.opt.reduced) this.shake = 1.6;
        }
      }
    }
    this.tickets = this.tickets.filter((t) => !t.dead);
    if (!this.queue.length && this.wave < WAVES.length - 1 && (!this.tickets.length || this.waveT > 7)) {
      this.wave++;
      this.launch(0.45);
    }
  }

  private launch(delay: number) {
    this.waveT = 0;
    this.queue.push(...WAVES[this.wave].map(([from, kind], i): [number, StationId, Kind] => [delay + i * 0.42, from, kind]));
  }

  private win() {
    this.wonT = 0;
    this.queue = [];
    this.set({ stage: 'won', hint: null });
    this.hero.cheer = true;
    this.input.clear();
    this.input.locked = true;
    if (!this.opt.reduced) this.slow = 0.55;
    for (const s of STATIONS) this.glad[s.id] = 99;
    this.sound.play('win');
  }

  /** Pular: uma magia só resolve tudo e a fala final aparece do mesmo jeito. */
  skip() {
    const { stage } = this.state;
    if (stage !== 'walk' && stage !== 'mission') return;
    const hero = this.hero;
    if (hero.x < PLAZA[0] + 60) {
      hero.x = 1010;
      hero.y = -31;
      hero.vx = 0;
      hero.vy = 0;
      this.state.stage = 'mission';
      this.camX = this.goalX();
    }
    for (const t of this.tickets) t.pop(this.fx);
    this.tickets = [];
    this.fx.ring(hero.x, hero.y - 24, 120, '#d6fffa');
    this.fx.burst(hero.x, hero.y - 24, 60, ['#5ff2e2', '#d6fffa', '#c4a4ff', '#ffffff'], 260);
    this.set({ done: TOTAL });
    this.win();
  }

  /** Fecha a fala final e libera o caminho até a universidade. */
  proceed() {
    this.hero.cheer = false;
    this.input.locked = false;
    this.input.clear();
    this.glad = {};
    this.set({ stage: 'after', hint: 'go' });
  }

  private stepCoins(dt: number) {
    const { hero } = this;
    let got = 0;
    for (const c of this.coins) {
      c.t += dt;
      const dx = hero.x - c.x;
      const dy = hero.y - 22 - c.y;
      const d = Math.hypot(dx, dy);
      if (c.free) {
        if (c.t < 0.4) c.vy += 420 * dt;
        else {
          c.vx += ((dx / d) * 420 - c.vx) * Math.min(1, dt * 9);
          c.vy += ((dy / d) * 420 - c.vy) * Math.min(1, dt * 9);
        }
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      }
      if (d < (c.free ? 14 : 22) && (!c.free || c.t > 0.4)) {
        c.got = true;
        got++;
        this.fx.burst(c.x, c.y, 6, ['#fff3b8', '#ffcf55'], 80, { life: 0.3 });
      }
    }
    if (got) {
      this.coins = this.coins.filter((c) => !c.got);
      this.set({ xp: this.state.xp + got * 30 });
      this.sound.play('orb');
    }
  }

  /* ------------------------------------------------------------------ desenho */

  draw() {
    const { ctx, view, img, hero, fx } = this;
    const { w, h, ground } = view;
    const jolt = this.shake > 0 ? Math.round(Math.sin(this.clock * 90) * this.shake * 2) : 0;
    const ox = Math.max(0, Math.min(MAIN.w - w, Math.round(this.camX) + jolt));
    const oy = -ground;
    const hour = this.scenery.hour(this.camX + w / 2);

    this.scenery.back(ctx, ox, w, ground, hour);
    this.scenery.ground(ctx, ox, oy, w, h);
    this.people(ox, oy);

    if (this.state.stage === 'after' || this.state.stage === 'end') {
      const p = SPRITE.portal;
      ctx.drawImage(img.portal, (Math.floor(this.clock * 9) % p.n) * p.w, 0, p.w, p.h, TOWER_X + 128 - 22 - ox, -66 - oy, p.w, p.h);
    }
    for (const c of this.coins) ctx.drawImage(img.orb, (Math.floor(c.t * 11) % 8) * 12, 0, 12, 12, Math.round(c.x) - 6 - ox, Math.round(c.y + (c.free ? 0 : Math.sin(c.t * 3) * 2)) - 6 - oy, 12, 12);
    for (const t of this.tickets) t.draw(ctx, img, ox, oy);

    // Sombra e mago: a posição na tela vem da câmera contínua, para o mago não tremer.
    if (!hero.hidden) {
      const sx = Math.round(hero.x - this.camX) - jolt;
      const under = this.shadowY();
      ctx.fillStyle = 'rgba(27, 15, 51, 0.28)';
      const r = Math.max(5, 13 - (under - hero.y) * 0.1);
      ctx.fillRect(Math.round(sx - r), under - oy, Math.round(r * 2), 1);
      ctx.fillRect(Math.round(sx - r + 3), under + 1 - oy, Math.round(r * 2 - 6), 1);
      hero.draw(ctx, img.hero, sx, oy);
    }
    for (const b of this.bolts) {
      const x = Math.round(b.x) - ox;
      const y = Math.round(b.y) - oy;
      ctx.fillStyle = '#1ea3b8';
      ctx.fillRect(x - 4, y - 2, 9, 5);
      ctx.fillRect(x - 2, y - 4, 5, 9);
      ctx.fillStyle = '#5ff2e2';
      ctx.fillRect(x - 3, y - 2, 7, 5);
      ctx.fillRect(x - 2, y - 3, 5, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 1, y - 1, 3, 3);
    }
    fx.draw(ctx, ox, oy);
    fx.drawPopups(ctx, ox, oy);
    this.pointers(ox, oy);
  }

  private shadowY() {
    const { hero } = this;
    const tops = LEDGES.filter(([a, b, l]) => hero.x > a && hero.x < b && -l >= hero.y - 0.5).map(([, , l]) => -l);
    return tops.length ? Math.min(...tops) : 0;
  }

  /** Quem está em cada guichê: calmo, aflito com chamado aberto ou comemorando. */
  private people(ox: number, oy: number) {
    const { ctx, img } = this;
    const s = SPRITE.people;
    STATIONS.forEach((st, i) => {
      const open = this.tickets.some((t) => t.from === st.id);
      const glad = (this.glad[st.id] ?? 0) > 0;
      const mood = open ? 2 : glad ? 4 : 0;
      const f = i * 6 + mood + (Math.floor(this.clock * (mood ? 6 : 1.6) + i * 0.4) % 2);
      const x = st.x - 12 - ox;
      const y = -st.y - 41 - oy;
      if (x < -40 || x > this.view.w + 40) return;
      ctx.drawImage(img.people, f * s.w, 0, s.w, 26, x, y, s.w, 26);
      if (open || glad) {
        const b = SPRITE.bubble;
        ctx.drawImage(img.bubble, (open ? 0 : 1) * b.w, 0, b.w, b.h, x + 2, -st.y - 86 - oy + Math.round(Math.sin(this.clock * 7 + i) * 2), b.w, b.h);
      }
    });
  }

  /** Setas na borda para chamados fora da tela (importa no celular em pé). */
  private pointers(ox: number, oy: number) {
    const { ctx, view } = this;
    const seen = { l: 0, r: 0 };
    for (const t of this.tickets) {
      const x = t.x - ox;
      if (x > -8 && x < view.w + 8) continue;
      const left = x < 0;
      const n = left ? seen.l++ : seen.r++;
      const px = left ? 5 : view.w - 6;
      const py = Math.round(-52 - n * 17) - oy;
      const d = left ? 1 : -1;
      const pulse = Math.round(Math.abs(Math.sin(this.clock * 7)) * 2);
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = '#1b0f33';
        ctx.fillRect(px + d * (i + pulse) - (d < 0 ? 1 : 0), py - i - 1, 2, i * 2 + 3);
      }
      for (let i = 1; i < 6; i++) {
        ctx.fillStyle = '#ff7a78';
        ctx.fillRect(px + d * (i + pulse), py - i + 1, 1, i * 2 - 1);
      }
      const name = STATIONS.find((s) => s.id === t.from)!.label;
      const tw = pixelTextWidth(name);
      pixelText(ctx, name, left ? px + 11 : px - 11 - tw, py - 3, '#ffffff', '#1b0f33');
    }
  }
}
