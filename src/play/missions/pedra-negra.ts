import { Place, type Ctx } from './place';

type Spot = 'placa' | 'estacao' | 'irrigacao' | 'composteira';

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
      for (const x of [446, 516, 668]) for (const d of [-1, 1]) if (Math.random() < dt * 26) fx.bit({ x: this.at(x) + d * 5, y: -21, vx: d * (24 + Math.random() * 46), vy: -46 - Math.random() * 34, g: 190, life: 0.75, size: 2, color: Math.random() < 0.5 ? '#d6f2ff' : '#8fd0f4' });
    if (this.lid > 0.9 && Math.random() < dt * 6) fx.bit({ x: this.at(this.spots.composteira) + Math.random() * 24 - 12, y: -34, vy: -18, vx: Math.random() * 8 - 4, life: 1.2, size: 2, color: Math.random() < 0.5 ? '#b8f08a' : '#e8ffc0' });
  }

  back(ctx: Ctx, ox: number, oy: number) {
    const s = this.spots;
    this.sprite(ctx, 'vane', this.spin, this.at(s.estacao) - 22 - ox, -81 - oy);
    const wet = this.by('irrigacao', 120);
    for (const x of [446, 516, 668]) this.sprite(ctx, 'sprinkler', wet ? 1 + (Math.floor(this.g.clock * 9 + x) % 2) : 0, this.at(x) - 8 - ox, -23 - oy);
    const open = this.lid <= 0 ? 0 : this.lid < 0.6 ? 1 : 2 + (Math.floor(this.g.clock * 2) % 2);
    this.sprite(ctx, 'compost', open, this.at(s.composteira) - 24 - ox, -45 - oy);
  }
}
