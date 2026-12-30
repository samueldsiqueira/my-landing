import { REGIONS } from './art';
import type { Game } from './game';

const OPEN = 0.45;
const ENTER = 0.35;
const COVER = 0.28;
const REVEAL = 0.3;
const EXIT = 0.45;

/** Viagem por portal: conjura, entra, o redemoinho cobre a troca de lugar, e o mago sai do outro lado. */
export class Trip {
  private t = 0;
  private phase: 'open' | 'enter' | 'cover' | 'wait' | 'reveal' | 'exit' = 'open';
  private x: number;
  private face: number;
  private from: number;
  /** A arte do destino ainda não chegou. */
  stuck = false;

  constructor(private g: Game, readonly to: number, readonly fresh: boolean) {
    const { hero, camX, view } = g;
    this.from = hero.x;
    // O portal abre na frente dele, sempre dentro da tela.
    if (hero.x + hero.face * 48 < camX + 26 || hero.x + hero.face * 48 > camX + view.w - 26) hero.face *= -1;
    this.face = hero.face;
    this.x = hero.x + hero.face * 48;
  }

  /** Onde o mago aparece no destino. */
  land() {
    const { entry } = REGIONS[this.to];
    this.face = 1;
    this.g.hero.face = 1;
    this.x = entry - 6;
    this.from = this.x;
    return this.x;
  }

  step(dt: number, ready: boolean): 'arrive' | 'done' | null {
    const { hero, fx } = this.g;
    this.t += dt;
    const next = (phase: Trip['phase']) => {
      this.phase = phase;
      this.t = 0;
    };
    const spark = (n: number) => fx.burst(this.x, -32, n, ['#5ff2e2', '#d6fffa', '#9266f0', '#c4a4ff'], 150, { g: 0 });
    if (this.phase === 'open') {
      hero.castT = 0.2;
      hero.vx = 0;
      if (this.t > OPEN) next('enter');
    } else if (this.phase === 'enter') {
      const k = Math.min(1, this.t / ENTER);
      hero.x = this.from + (this.x - this.from) * k;
      if (k >= 1) {
        hero.hidden = true;
        spark(30);
        fx.ring(this.x, -32, 40, '#d6fffa');
        next('cover');
      }
    } else if (this.phase === 'cover' && this.t > COVER) next('wait');
    else if (this.phase === 'wait') {
      this.stuck = !ready && this.t > 0.5;
      if (ready) {
        this.stuck = false;
        next('reveal');
        return 'arrive';
      }
    } else if (this.phase === 'reveal' && this.t > REVEAL) {
      next('exit');
      hero.hidden = false;
      spark(24);
      this.g.sound.play('orb');
    } else if (this.phase === 'exit') {
      hero.x = this.from + 40 * Math.min(1, this.t / EXIT);
      hero.vx = 90;
      if (this.t > EXIT) return 'done';
    }
    return null;
  }

  /** Quanto a tela está coberta. */
  private get cover() {
    if (this.phase === 'cover') return Math.min(1, this.t / COVER);
    if (this.phase === 'wait') return 1;
    if (this.phase === 'reveal') return Math.max(0, 1 - this.t / REVEAL);
    return 0;
  }

  back(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
    const k = this.phase === 'open' ? Math.min(1, (this.t / OPEN) * 1.4) : this.phase === 'exit' ? Math.max(0, 1 - Math.max(0, this.t - 0.15) / (EXIT - 0.15)) : 1;
    this.g.portal(ctx, this.x - ox, -oy, k);
  }

  /** Redemoinho em blocos: fecha em volta do portal e abre no destino. Sem movimento, é só um escurecer. */
  front(ctx: CanvasRenderingContext2D, w: number, h: number, cx: number, calm: boolean) {
    const k = this.cover;
    if (k <= 0) return;
    if (calm) {
      ctx.globalAlpha = k;
      ctx.fillStyle = '#2c1460';
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      return;
    }
    const s = 8;
    const x0 = w * cx;
    const y0 = this.g.view.ground - 32;
    const far = Math.hypot(Math.max(x0, w - x0), Math.max(y0, h - y0)) * 1.2;
    const spin = this.g.clock * 9;
    for (let y = 0; y < h; y += s)
      for (let x = 0; x < w; x += s) {
        const dx = x + 4 - x0;
        const dy = y + 4 - y0;
        const d = Math.hypot(dx, dy) / far;
        const a = Math.atan2(dy, dx) * 3 + d * 11 - spin;
        const wave = Math.sin(a);
        if (d < (1 - k) * 1.15 + wave * 0.09 * (1 - k)) continue;
        ctx.fillStyle = wave > 0.86 ? '#5ff2e2' : wave > 0.45 ? '#6a3ad2' : wave > -0.3 ? '#4a229c' : '#2c1460';
        ctx.fillRect(x, y, s, s);
      }
  }
}
