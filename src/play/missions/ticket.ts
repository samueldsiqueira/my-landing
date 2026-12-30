import type { Fx } from '../fx';
import type { Target } from './place';

export type Kind = 'bug' | 'dialog' | 'mail';

/** Um chamado: nasce no guichê, sai pulando e anda pela praça até alguém resolver. */
export class Ticket implements Target {
  x: number;
  y: number;
  vx = 0;
  vy = -170;
  t = 0;
  hp: number;
  flash = 0;
  dead = false;
  /** Quantas magias já estão a caminho: a próxima procura outro alvo. */
  aimed = 0;
  private dir: number;
  private phase = Math.random() * 6;

  constructor(readonly kind: Kind, readonly from: { id: string; label: string; x: number; y: number }, private plaza: [number, number]) {
    this.x = from.x;
    this.y = from.y - 26;
    this.dir = from.x < (plaza[0] + plaza[1]) / 2 ? 1 : -1;
    this.vx = this.dir * 60;
    this.hp = kind === 'dialog' ? 2 : 1;
  }
  get cy() {
    return this.y - 12;
  }
  /** Só depois de sair do guichê ele encosta e pode ser acertado. */
  get ready() {
    return this.t > 0.35;
  }

  step(dt: number, heroX: number, heroY: number) {
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt);
    if (this.kind === 'bug') {
      this.vy += 700 * dt;
      this.y += this.vy * dt;
      if (this.y >= 0) {
        this.y = 0;
        this.vy = 0;
        this.vx += (this.dir * 44 - this.vx) * Math.min(1, dt * 6);
      }
    } else {
      // Os que voam procuram o mago devagar, balançando.
      const fast = this.kind === 'mail';
      const goalY = fast ? -46 + Math.sin(this.t * 2.6 + this.phase) * 30 : Math.min(-14, heroY - 16) + Math.sin(this.t * 2 + this.phase) * 9;
      if (Math.abs(heroX - this.x) > (fast ? 90 : 12)) this.dir = Math.sign(heroX - this.x);
      this.vx += (this.dir * (fast ? 82 : 34) - this.vx) * Math.min(1, dt * 2.4);
      this.vy += ((goalY - this.y) * 2.4 - this.vy) * Math.min(1, dt * (this.t < 0.4 ? 2 : 5));
      this.y += this.vy * dt;
    }
    this.x += this.vx * dt;
    if (this.x < this.plaza[0] + 20) this.dir = 1;
    if (this.x > this.plaza[1] - 20) this.dir = -1;
  }

  draw(ctx: CanvasRenderingContext2D, s: { img: HTMLImageElement; w: number; h: number }, ox: number, oy: number) {
    const f = (Math.floor(this.t * (this.kind === 'mail' ? 14 : 9)) % 4) + (this.flash > 0 ? 4 : 0);
    ctx.drawImage(s.img, f * s.w, 0, s.w, s.h, Math.round(this.x) - ox - s.w / 2, Math.round(this.y) - oy - s.h + 2, s.w, s.h);
  }

  pop(fx: Fx) {
    this.dead = true;
    const c = this.kind === 'bug' ? ['#ff7a78', '#e23c58', '#ffc2a8', '#ffffff'] : this.kind === 'dialog' ? ['#8aa0f8', '#ece8f8', '#4a5fd0', '#ffffff'] : ['#fff0cc', '#ffffff', '#e23c58', '#ffcf55'];
    fx.burst(this.x, this.cy, 26, c, 190);
    fx.burst(this.x, this.cy, 10, ['#5ff2e2', '#d6fffa'], 90, { g: -40, life: 0.8 });
    fx.ring(this.x, this.cy, 26, '#ffffff');
  }
}
