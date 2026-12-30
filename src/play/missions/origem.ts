import type { Region } from '../art';
import type { Game } from '../game';
import { Place, type Ctx, type Hint } from './place';

interface Piece { x: number; y: number; t: number; got: number }
const FLY = 0.4;

/** Taverna dos Jogadores: cada pedaço de código acende mais uma parte da tela, até o jogo rodar. */
export class Origem extends Place {
  total = 6;
  hint: Hint = 'collect';
  private pieces: Piece[] = [];
  private screen: [number, number, number, number];
  /** Quantas partes do jogo já aparecem na tela. */
  private level = 0;
  private flash = 0;

  constructor(g: Game, r: Region) {
    super(g, r);
    const [x, top, w, h] = (r.marks as { screen: number[] }).screen;
    this.screen = [this.at(x), -top, w, h];
    this.focus = this.at(x + w / 2);
  }

  reset() {
    super.reset();
    this.level = 0;
    this.pieces = (this.r.marks as { pieces: number[][] }).pieces.map(([x, y], i) => ({ x: this.at(x), y: -y, t: i * 0.7, got: -1 }));
  }
  solve() {
    super.solve();
    this.level = 6;
    this.pieces = [];
  }

  pointers() {
    return this.pieces.filter((p) => p.got < 0).map((p) => ({ x: p.x, color: '#8ffcf0' }));
  }

  step(dt: number) {
    this.flash = Math.max(0, this.flash - dt * 3);
    for (const p of this.pieces) p.t += dt;
  }

  play(dt: number) {
    const { hero, fx, sound } = this.g;
    const [sx, sy, sw, sh] = this.screen;
    for (const p of this.pieces) {
      if (p.got < 0) {
        if (Math.abs(p.x - hero.x) > 20 || Math.abs(p.y - (hero.y - 22)) > 26) continue;
        p.got = 0;
        this.done++;
        if (this.g.state.hint) this.g.set({ hint: null });
        fx.burst(p.x, p.y, 16, ['#8ffcf0', '#ffe06a', '#ff8fb0', '#ffffff'], 140);
        fx.ring(p.x, p.y, 20, '#d6fffa');
        this.g.reward(p.x, p.y, 2);
        sound.play('pop', this.done);
        continue;
      }
      // O pedaço voa até a tela e acende a próxima parte do jogo.
      p.got += dt;
      const k = Math.min(1, p.got / FLY);
      fx.bit({ x: p.x + (sx + sw / 2 - p.x) * k, y: p.y + (sy + sh / 2 - p.y) * k - Math.sin(k * Math.PI) * 26, life: 0.35, size: 4, color: k > 0.5 ? '#8ffcf0' : '#ffe06a' });
      if (k < 1) continue;
      this.level++;
      this.flash = 1;
      fx.burst(sx + sw / 2, sy + sh / 2, 22, ['#8ffcf0', '#ffffff', '#7f9cff'], 170);
      this.g.jolt(0.8);
    }
    this.pieces = this.pieces.filter((p) => p.got < FLY);
    if (this.level >= this.total) this.g.win();
  }

  back(ctx: Ctx, ox: number, oy: number) {
    this.game(ctx, this.screen[0] - ox, this.screen[1] - oy);
    for (const x of [276, 288, 768]) this.sprite(ctx, 'mug', this.g.clock * 2 + x, this.at(x) - ox, -34 - oy);
    for (const p of this.pieces) if (p.got < 0) this.sprite(ctx, 'code', p.t * 7, p.x - 10 - ox, p.y - 10 + Math.sin(p.t * 3) * 2 - oy);
  }

  /** A tela da taverna: terminal, céu, chão, castelo, herói, monstro e, por fim, o jogo andando. */
  private game(ctx: Ctx, x: number, y: number) {
    const [, , w, h] = this.screen;
    const { level } = this;
    const t = level >= 6 ? this.g.clock : 0;
    const box = (a: number, b: number, c: number, d: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + a, y + b, c, d);
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    box(0, 0, w, h, '#0c1030');
    if (level < 1) {
      [40, 58, 30].forEach((n, i) => box(8, 10 + i * 8, n, 2, '#2f4a8c'));
      if (Math.floor(this.g.clock * 2) % 2) box(8, 34, 5, 7, '#8ffcf0');
    } else ['#3f7fe0', '#5a9cf0', '#7fbcf8', '#a8dcfc'].forEach((c, i) => box(0, i * 11, w, 11 + (i === 3 ? 20 : 0), c));
    if (level >= 1) for (const [a, b] of [[14, 8], [62, 14], [98, 6]]) box(((a + t * 5) % (w + 24)) - 20, b, 18, 4, '#ffffff');
    if (level >= 3) {
      box(66, 22, 26, 26, '#7a7fa8');
      for (const a of [62, 88]) box(a, 16, 8, 32, '#9aa0c8');
      for (const a of [62, 65, 68, 88, 91, 94]) box(a, 13, 2, 3, '#9aa0c8');
      box(75, 36, 8, 12, '#3a2a50');
      box(78, 8, 1, 14, '#5a4a70');
      box(79, 8, 8, 5, '#ff7a78');
    }
    if (level >= 2) {
      box(0, 46, w, h - 46, '#3f9a4c');
      box(0, 46, w, 2, '#a8e868');
      box(0, 54, w, h - 54, '#8a5c3c');
      for (let a = -(Math.floor(t * 0) % 12); a < w; a += 12) box(a, 56, 5, 2, '#6a442c');
    }
    const swing = level >= 6 && Math.floor(t * 3) % 2 === 0;
    const slain = level >= 6 && Math.floor(t / 1.6) % 2 === 1 && (t / 1.6) % 1 < 0.35;
    if (level >= 4) {
      const b = level >= 6 ? Math.round(Math.abs(Math.sin(t * 5)) * -2) : 0;
      box(24, 34 + b, 8, 9, '#6a3ad2');
      box(25, 28 + b, 7, 6, '#ffdcb8');
      box(22, 27 + b, 13, 2, '#4a229c');
      box(25, 21 + b, 7, 6, '#6a3ad2');
      box(26, 43 + b, 2, 3 - b, '#22305c');
      box(30, 43 + b, 2, 3 - b, '#22305c');
      if (swing) box(33, 32, 10, 2, '#8ffcf0');
      else box(33, 24, 2, 12, '#b57c46');
    }
    if (level >= 5 && !slain) {
      const q = level >= 6 ? Math.round(Math.sin(t * 6)) : 0;
      box(48 - q, 38 + q, 14 + q * 2, 8 - q, '#e23c58');
      box(50, 36 + q, 10, 2, '#ff7a78');
      box(51, 40 + q, 2, 2, '#ffffff');
      box(57, 40 + q, 2, 2, '#ffffff');
    }
    if (level >= 6) {
      box(4, 4, 34, 5, '#1b0f33');
      box(5, 5, 30, 3, '#3fbf7a');
      box(4, 10, 24, 4, '#1b0f33');
      box(5, 11, 12 + (Math.floor(t * 4) % 10), 2, '#4a82d8');
    }
    if (this.flash > 0) {
      ctx.globalAlpha = Math.min(1, this.flash);
      box(0, 0, w, h, '#ffffff');
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = 0.1;
    for (let b = 0; b < h; b += 2) box(0, b, w, 1, '#000000');
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
