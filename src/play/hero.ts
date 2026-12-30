import { HERO, LEDGES, type Anim } from './art';
import type { Fx } from './fx';
import type { Input } from './input';
import type { Sound } from './sound';

const RUN = 124;
const JUMP = 292;
const RISE = 790;
const FALL = 1050;

export class Hero {
  x = 168;
  y = 0;
  vx = 0;
  vy = 0;
  face = 1;
  grounded = true;
  /** Pose fixa: comemorar, cruzar os braços, sentar perto do fogo ou voar. Enquanto dura, os comandos não valem. */
  pose: 'win' | 'proud' | 'fly' | null = null;
  hidden = false;
  castT = 0;
  hurtT = 0;
  inv = 0;
  private landT = 0;
  private coyote = 0;
  private t = 0;
  private stride = 0;
  private lastFoot = 0;
  private drop = 0;

  /** Ponta do cajado na pose de conjurar. */
  get tip() {
    return { x: this.x + this.face * 34, y: this.y - 25 };
  }

  /** Passa o tempo das poses, sem mover o mago. */
  rest(dt: number) {
    this.t += dt;
    for (const k of ['castT', 'hurtT', 'inv', 'landT', 'coyote', 'drop'] as const) this[k] = Math.max(0, this[k] - dt);
  }

  step(dt: number, input: Input, fx: Fx, sound: Sound, bounds: [number, number]) {
    this.rest(dt);
    const dir = this.hurtT > 0 || this.pose ? 0 : (input.held.has('right') ? 1 : 0) - (input.held.has('left') ? 1 : 0);
    if (dir && dir !== this.face && this.castT <= 0) {
      if (this.grounded && Math.abs(this.vx) > 60) fx.dust(this.x, this.y, this.face, 5);
      this.face = dir;
    }
    const goal = dir * RUN;
    const acc = (dir ? (this.grounded ? 980 : 700) : this.grounded ? 1150 : 320) * (this.hurtT > 0 ? 0.25 : 1);
    this.vx += Math.max(-acc * dt, Math.min(acc * dt, goal - this.vx));

    if (this.grounded) this.coyote = 0.09;
    if (!this.pose && this.hurtT <= 0 && input.held.has('down') && this.grounded && this.y < 0) {
      this.drop = 0.18;
      this.grounded = false;
      this.coyote = 0;
    }
    if (!this.pose && this.hurtT <= 0 && this.coyote > 0 && input.take('jump')) {
      this.vy = -JUMP;
      this.grounded = false;
      this.coyote = 0;
      fx.dust(this.x, this.y, -this.face, 6);
      sound.play('jump');
    }
    // Soltar o botão cedo encurta o pulo.
    if (this.vy < -90 && !input.held.has('jump') && this.hurtT <= 0) this.vy += 1500 * dt;
    const before = this.y;
    if (!this.grounded) {
      this.vy = Math.min(420, this.vy + (this.vy < 0 ? RISE : FALL) * dt);
      this.y += this.vy * dt;
    }
    this.x = Math.max(bounds[0], Math.min(bounds[1], this.x + this.vx * dt));

    const floor = this.floorAt(before);
    if (this.vy >= 0 && this.y >= floor) {
      if (!this.grounded) {
        if (this.vy > 150) {
          this.landT = 0.13;
          fx.dust(this.x, floor, 1, 3);
          fx.dust(this.x, floor, -1, 3);
          sound.play('land');
        }
      }
      this.y = floor;
      this.vy = 0;
      this.grounded = true;
    } else if (this.y < floor) this.grounded = false;

    if (this.grounded && Math.abs(this.vx) > 20) {
      this.stride += (Math.abs(this.vx) * dt) / 5.9;
      const foot = Math.floor(this.stride / 4);
      if (foot !== this.lastFoot) {
        this.lastFoot = foot;
        fx.dust(this.x - this.face * 5, this.y, -this.face, 2);
      }
    } else this.stride = 0;
  }

  private floorAt(before: number) {
    if (this.drop <= 0) {
      const over = LEDGES.filter(([a, b, h]) => this.x > a - 5 && this.x < b + 5 && before <= h + 0.5);
      if (over.length) return Math.min(...over.map(([, , h]) => h));
    }
    return 0;
  }

  hurt(from: number, fx: Fx, sound: Sound) {
    if (this.inv > 0 || this.pose) return false;
    this.inv = 1.3;
    this.hurtT = 0.34;
    this.vx = (this.x < from ? -1 : 1) * 150;
    this.vy = -150;
    this.grounded = false;
    fx.burst(this.x, this.y - 22, 12, ['#ffffff', '#ff7a78', '#ffcf55'], 110);
    sound.play('hurt');
    return true;
  }

  private frame(): number {
    const at = (a: Anim, i: number) => HERO.anims[a][0] + Math.max(0, Math.min(HERO.anims[a][1] - 1, Math.floor(i)));
    const loop = (a: Anim, i: number) => at(a, Math.floor(i) % HERO.anims[a][1]);
    if (this.pose === 'fly') return at('fly', (this.vy < -40 ? 0 : this.vy > 60 ? 2 : 1) * 2 + (Math.floor(this.t * 8) % 2));
    if (this.hurtT > 0) return at('hurt', 0);
    if (!this.grounded) return this.castT > 0 ? at('airCast', 0) : at('jump', this.vy < -170 ? 1 : this.vy < -40 ? 2 : this.vy < 90 ? 3 : 4);
    if (this.pose === 'proud') return loop('proud', this.t * 5);
    if (this.pose) return loop('win', this.t * 9);
    if (Math.abs(this.vx) > 20) return loop(this.castT > 0 ? 'runCast' : 'run', this.stride);
    if (this.castT > 0) return at('cast', this.castT > 0.27 ? 0 : this.castT > 0.15 ? 1 : this.castT > 0.07 ? 2 : 3);
    if (this.landT > 0) return at('land', this.landT > 0.06 ? 0 : 1);
    return loop('idle', this.t * 7);
  }

  draw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, sx: number, oy: number) {
    if (this.hidden || (this.inv > 0 && this.hurtT <= 0 && Math.floor(this.t * 22) % 2)) return;
    const { w, h, cx, floor } = HERO;
    const y = Math.round(this.y) - oy - floor;
    ctx.save();
    ctx.translate(sx, 0);
    if (this.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, this.frame() * w, 0, w, h, -cx, y, w, h);
    ctx.restore();
  }
}
