import { Place, type Ctx } from './place';

type Spot = 'placa' | 'estacao' | 'irrigacao' | 'colmeia' | 'pragas' | 'composteira';
/** Uma placa de sensores por projeto, ao lado de cada um. */
const BOARDS: [Spot, number][] = [['estacao', 38], ['irrigacao', -72], ['colmeia', 40], ['pragas', 44], ['composteira', -44]];

/** Campo da Pedra Negra: só passagem. Cada coisa se mexe quando o mago chega perto. */
export class PedraNegra extends Place {
  private lid = 0;
  private spin = 0;

  private get spots() {
    return (this.r.marks as { spots: Record<Spot, number> }).spots;
  }
  private by(s: Spot, d = 84) {
    return Math.abs(this.g.hero.x - this.at(this.spots[s])) < d;
  }

  caption() {
    return (Object.keys(this.spots) as Spot[]).find((s) => this.by(s)) ?? null;
  }

  step(dt: number) {
    const { fx, reduced } = this.g;
    this.spin += dt * (this.by('estacao') ? 14 : 3);
    this.lid = Math.max(0, Math.min(1, this.lid + dt * (this.by('composteira') ? 3 : -3)));
    if (this.by('irrigacao', 120) && !reduced)
      for (const x of [446, 516, 682]) for (const d of [-1, 1]) if (Math.random() < dt * 26) fx.bit({ x: this.at(x) + d * 5, y: -21, vx: d * (24 + Math.random() * 46), vy: -46 - Math.random() * 34, g: 190, life: 0.75, size: 2, color: Math.random() < 0.5 ? '#d6f2ff' : '#8fd0f4' });
    if (this.lid > 0.9 && Math.random() < dt * 6) fx.bit({ x: this.at(this.spots.composteira) + Math.random() * 24 - 12, y: -34, vy: -18, vx: Math.random() * 8 - 4, life: 1.2, size: 2, color: Math.random() < 0.5 ? '#b8f08a' : '#e8ffc0' });
  }

  back(ctx: Ctx, ox: number, oy: number) {
    const s = this.spots;
    this.sprite(ctx, 'vane', this.spin, this.at(s.estacao) - 22 - ox, -81 - oy);
    const wet = this.by('irrigacao', 120);
    for (const x of [446, 516, 682]) this.sprite(ctx, 'sprinkler', wet ? 1 + (Math.floor(this.g.clock * 9 + x) % 2) : 0, this.at(x) - 8 - ox, -23 - oy);
    this.sprite(ctx, 'pump', wet ? 1 + (Math.floor(this.g.clock * 14) % 2) : 0, this.at(s.irrigacao) - 10 - ox, -27 - oy);
    // De longe tudo vive devagar; de perto as abelhas e os insetos se agitam.
    const pace = (spot: Spot) => (this.g.reduced ? 0 : this.g.clock * (this.by(spot) ? 9 : 4));
    this.sprite(ctx, 'hive', pace('colmeia'), this.at(s.colmeia) - 24 - ox, -55 - oy);
    for (const d of [-40, 4]) this.sprite(ctx, 'trap', pace('pragas') * 0.6 + d, this.at(s.pragas) + d - ox, -47 - oy);
    for (const [spot, d] of BOARDS) this.sprite(ctx, 'esp', this.by(spot) ? 1 + (Math.floor(this.g.clock * 4) % 3) : 0, this.at(s[spot]) + d - 13 - ox, -43 - oy);
    const open = this.lid <= 0 ? 0 : this.lid < 0.6 ? 1 : 2 + (Math.floor(this.g.clock * 2) % 2);
    this.sprite(ctx, 'compost', open, this.at(s.composteira) - 24 - ox, -45 - oy);
  }
}
