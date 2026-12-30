import { Place, type Ctx } from './place';

type Spot = 'grimorio' | 'projetos' | 'contato';

/** Acampamento: tecnologias, projetos e contato. A tecla de magia abre o que está diante do mago. */
export class Contato extends Place {
  /** A fogueira se abre sozinha na primeira vez: é o fim da jornada. */
  private greeted = false;

  private get spots() {
    return (this.r.marks as { spots: Record<Spot, number> }).spots;
  }
  private here(d = 36) {
    const { hero } = this.g;
    return (Object.keys(this.spots) as Spot[]).find((s) => Math.abs(hero.x - this.at(this.spots[s])) < d) ?? null;
  }

  reset() {
    super.reset();
    this.greeted = false;
  }

  caption() {
    return this.here(44);
  }
  near() {
    return this.here() ? 'Abrir' : null;
  }
  act() {
    const s = this.here();
    if (!s) return;
    if (s === 'contato') this.greeted = true;
    this.g.hero.castT = 0.25;
    this.g.open(s);
  }

  visit(panel: string) {
    const x = this.spots[panel as Spot];
    if (!x) return;
    this.g.hero.x = this.at(x) - 26;
    this.act();
  }

  step(dt: number) {
    const x = this.at(this.spots.contato);
    if (this.seen(0) && !this.g.reduced && Math.random() < dt * 12) this.g.fx.bit({ x: x + Math.random() * 16 - 8, y: -30, vx: Math.random() * 14 - 7, vy: -34 - Math.random() * 20, life: 1.3, size: 2, color: Math.random() < 0.6 ? '#ffcf55' : '#ff9a3c' });
    if (this.greeted || this.g.state.stage !== 'walk' || Math.abs(this.g.hero.x - x) > 26) return;
    this.greeted = true;
    this.g.hero.vx = 0;
    this.g.open('contato');
  }

  back(ctx: Ctx, ox: number, oy: number) {
    this.sprite(ctx, 'book', this.g.clock * 5, this.at(this.spots.grimorio) - 22 - ox, -64 - oy);
  }
  /** O fogo fica na frente do mago, como uma roda de conversa. */
  front(ctx: Ctx, ox: number, oy: number) {
    this.sprite(ctx, 'fire', this.g.clock * 10, this.at(this.spots.contato) - 20 - ox, -40 - oy);
  }
}
