import { LEDGES, REGIONS, SPRITE, WORLD_W, pixelText, pixelTextWidth, regionAt, type Assets, type PlaceId } from './art';
import type { Facts } from './facts';
import { Fx } from './fx';
import { Hero } from './hero';
import type { Input } from './input';
import type { Hint, Place, Target } from './missions/place';
import { Scenery } from './scenery';
import type { Sound } from './sound';
import { Trip } from './trip';
import { createPlaces } from './world';

export type Stage = 'walk' | 'mission' | 'won' | 'travel' | 'panel';
export interface PlayState {
  stage: Stage;
  place: PlaceId;
  done: number;
  total: number;
  /** Texto do placar no lugar de "3/6" (o mês, na universidade). */
  note: string | null;
  xp: number;
  hint: Hint;
  /** Nome da tecla de magia quando ela faz outra coisa: "Abrir", "Pegar". */
  act: string | null;
  /** O que está diante do mago, para a legenda em HTML. */
  caption: string | null;
  /** O próximo lugar ainda está carregando. */
  waiting: boolean;
  solved: PlaceId[];
  panel: string | null;
}

const STEP = 1 / 120;

interface Bolt { x: number; y: number; vx: number; vy: number; t: number; target: Target | null }
interface Coin { x: number; y: number; vx: number; vy: number; t: number; free: boolean; got?: boolean }

/** O motor: câmera, magia, moedas, portal e desenho. O que acontece em cada lugar está em `missions/`. */
export class Game {
  hero = new Hero();
  fx: Fx;
  scenery: Scenery;
  places: Place[];
  bolts: Bolt[] = [];
  coins: Coin[] = [];
  state: PlayState = { stage: 'walk', place: 'origem', done: 0, total: 0, note: null, xp: 0, hint: null, act: null, caption: null, waiting: false, solved: [], panel: null };
  view = { w: 480, h: 300, ground: 244 };
  /** Onde o chão fica sem fala aberta, quanto ele subiu, e o tamanho de um pixel do mundo em CSS. */
  private base = 244;
  private lift = 0;
  private liftTo = 0;
  private px = 3;
  camX = 0;
  clock = 0;
  trip: Trip | null = null;
  readonly reduced: boolean;
  readonly facts: Facts;
  private at = 0;
  private acc = 0;
  private freeze = 0;
  private slow = 0;
  private shake = 0;
  private cooldown = 0;
  private wonT = 0;
  private ctx: CanvasRenderingContext2D;

  constructor(
    private canvas: HTMLCanvasElement,
    private assets: Assets,
    readonly input: Input,
    readonly sound: Sound,
    private opt: { reduced: boolean; facts: Facts; start: PlaceId; panel?: string; solved?: PlaceId[]; xp?: number; onState: (s: PlayState) => void },
  ) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.reduced = opt.reduced;
    this.facts = opt.facts;
    this.fx = new Fx(opt.reduced ? 0.25 : 1);
    this.scenery = new Scenery(assets.img, opt.reduced);
    this.places = createPlaces(this);
    this.reset(opt.start, opt.solved, opt.xp);
    if (opt.panel) this.place.visit(opt.panel);
    this.camX = this.goalX();
  }

  /** Começa a jornada em uma parada, com os lugares já feitos como estavam. */
  reset(start: PlaceId = 'origem', solved: PlaceId[] = [], xp = 0) {
    this.bolts = [];
    this.coins = REGIONS.flatMap((r) =>
      r.coins.flatMap(([x, y, n, w, h]) =>
        Array.from({ length: n }, (_, i) => ({ x: x + (i * w) / Math.max(1, n - 1), y: y - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * h, vx: 0, vy: 0, t: i * 0.12, free: false })),
      ),
    );
    for (const p of this.places) {
      p.reset();
      if (solved.includes(p.r.id)) p.solve();
    }
    this.at = REGIONS.findIndex((r) => r.id === start);
    this.hero = new Hero();
    this.hero.x = REGIONS[this.at].entry;
    this.camX = this.goalX();
    this.set({ stage: 'walk', place: start, xp, hint: start === 'origem' ? 'move' : null, solved: this.solvedIds(), panel: null });
    this.sync();
  }

  get place() {
    return this.places[this.at];
  }
  private solvedIds() {
    return this.places.filter((p) => p.total && p.solved).map((p) => p.r.id);
  }

  set(p: Partial<PlayState>) {
    this.state = { ...this.state, ...p };
    this.opt.onState(this.state);
  }

  /** Leva ao HTML o que mudou neste passo. Só avisa quando algo mudou de verdade. */
  private sync() {
    const p = this.place;
    const free = this.state.stage === 'walk' || this.state.stage === 'mission';
    const now: Partial<PlayState> = { place: p.r.id, done: p.done, total: p.total, note: p.note(), act: free ? p.near() : null, caption: this.state.stage === 'walk' ? p.caption() : null, waiting: this.waiting };
    if ((Object.keys(now) as (keyof PlayState)[]).some((k) => this.state[k] !== now[k])) this.set(now);
  }

  sprite(name: string) {
    const img = this.assets.img[name];
    return img ? { img, ...SPRITE[name] } : null;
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
    this.base = h - Math.max(portrait ? 70 : 46, Math.round((band * dpr) / scale));
    this.px = scale / dpr;
    this.view = { w, h, ground: this.base - Math.round(this.lift) };
    this.camX = this.goalX();
    this.draw();
  }

  /* ------------------------------------------------------------------ até onde o mundo já chegou */

  private waiting = false;
  private paused = false;

  /** O pedaço do mundo já carregado em volta do mago. */
  private loaded(): [number, number] {
    let a = this.at;
    let b = this.at;
    while (a > 0 && this.assets.ready(a - 1)) a--;
    while (b < REGIONS.length - 1 && this.assets.ready(b + 1)) b++;
    return [REGIONS[a].x, REGIONS[b].end];
  }

  private goalX() {
    const { w } = this.view;
    const { arena } = this.place.r;
    const fight = this.state.stage === 'mission' || this.state.stage === 'won';
    const lead = fight ? 0 : this.hero.face * w * 0.07;
    let x = this.hero.x - w * 0.46 + lead;
    if (fight && arena) {
      const pad = 26;
      const lo = arena[0] - pad;
      const hi = arena[1] + pad - w;
      x = lo < hi ? Math.max(lo, Math.min(hi, x)) : (lo + hi) / 2;
    }
    // Na vitória a câmera mostra o que ficou pronto, sem perder o mago.
    const { focus } = this.place;
    if (this.state.stage === 'won' && focus !== null) x = Math.max(this.hero.x - w + 28, Math.min(this.hero.x - 28, focus - w / 2));
    const [lo, hi] = this.loaded();
    return Math.max(lo, Math.min(hi - w, x));
  }

  private bounds(): [number, number] {
    const { arena } = this.place.r;
    if (this.state.stage === 'mission' && arena) return [arena[0] + 8, arena[1] - 8];
    const [lo, hi] = this.loaded();
    return [lo ? lo + 60 : 18, hi === WORLD_W ? hi - 40 : hi - 60];
  }

  /** A fala ocupa `css` pixels embaixo: a câmera desce para o cenário caber inteiro acima dela. */
  makeRoom(css: number) {
    const { h } = this.view;
    this.liftTo = css ? Math.max(0, Math.min(this.base - h * 0.45, css / this.px - (h - this.base))) : 0;
    if (this.reduced) this.lift = this.liftTo;
  }

  /** Com o mapa aberto, o mundo para. */
  pause(on: boolean) {
    this.paused = on;
    this.input.muted = on;
    this.input.clear();
  }

  frame(ms: number) {
    if (this.paused) return;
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
    const { hero, input, fx } = this;

    if (this.trip) this.travelStep(dt);
    if (!this.place.steer(dt)) {
      const [lo, hi] = this.bounds();
      hero.step(dt, input, fx, this.sound, [lo, hi]);
      // Chegou na beira do que já carregou: espera ali, com o portal girando.
      this.waiting = this.trip ? this.trip.stuck : this.state.stage === 'walk' && ((hi < WORLD_W - 60 && hero.x >= hi - 1) || (lo > 60 && hero.x <= lo + 1));
    }
    this.cast(dt);
    if (!this.trip) this.enter();
    for (const p of this.places) if (p.seen(200)) p.step(dt);
    if (this.state.stage === 'mission') this.place.play(dt);
    if (this.state.stage === 'won') this.party(dt);
    this.stepCoins(dt);
    fx.step(dt);
    if (!this.place.covers) this.scenery.step(dt, fx, this.camX, this.view.w, this.scenery.hour(this.camX + this.view.w / 2));
    this.camX += (this.goalX() - this.camX) * (1 - Math.exp(-dt * (this.state.stage === 'mission' ? 5 : 6.5)));

    this.lift += (this.liftTo - this.lift) * (1 - Math.exp(-dt * 9));
    this.view.ground = this.base - Math.round(this.lift);

    // Dicas: somem quando a pessoa faz.
    const { hint } = this.state;
    if (hint === 'move' && hero.x > REGIONS[0].entry + 44) this.set({ hint: input.used.has('jump') ? null : 'jump' });
    if (hint === 'jump' && input.used.has('jump')) this.set({ hint: null });
    if (hint === 'go' && this.state.stage === 'walk' && this.place.r.arena && hero.x > this.place.r.arena[1] + 60) this.set({ hint: null });
    this.sync();
  }

  /** Percebe em que lugar o mago está, pede a arte do próximo e começa a missão quando ele entra na praça. */
  private enter() {
    const i = regionAt(this.hero.x);
    if (i !== this.at && this.state.stage === 'walk') this.at = i;
    for (const k of [this.at, this.at + 1, this.at - 1]) this.assets.want(k);
    const { r, total, solved } = this.place;
    if (this.state.stage !== 'walk' || !total || solved || !r.arena) return;
    if (this.hero.x > r.arena[0] + 56 && this.hero.x < r.arena[1] - 30) {
      this.set({ stage: 'mission', hint: this.place.hint });
      this.place.start();
    }
  }

  /* ------------------------------------------------------------------ magia */

  private cast(dt: number) {
    const { hero, input } = this;
    this.cooldown -= dt;
    const free = !hero.pose && hero.hurtT <= 0 && this.cooldown <= 0 && !input.locked;
    if (free && this.place.near()) {
      if (input.take('cast')) {
        this.cooldown = 0.35;
        this.place.act();
      }
    } else if (free && (input.take('cast') || input.held.has('cast'))) {
      this.cooldown = 0.27;
      const target = this.aim();
      if (target) {
        hero.face = Math.sign(target.x - hero.x) || hero.face;
        target.aimed++;
      }
      hero.castT = 0.3;
      const { x, y } = hero.tip;
      this.bolts.push({ x, y, vx: hero.face * 330, vy: (Math.random() - 0.5) * 120 - 30, t: 0, target });
      this.fx.burst(x, y, 8, ['#d6fffa', '#5ff2e2', '#ffffff'], 90, { g: 0, life: 0.3 });
      this.sound.play('cast');
    }
    if (!this.bolts.length) return;
    const targets = this.place.targets();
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
      const hit = targets.find((t) => t.ready && !t.dead && Math.hypot(t.x - b.x, t.cy - b.y) < 15);
      if (hit) {
        b.t = 9;
        if (b.target) b.target.aimed--;
        this.place.hit(hit);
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
    let best: Target | null = null;
    let score = this.place.reach;
    for (const t of this.place.targets()) {
      if (t.dead) continue;
      const dx = t.x - this.hero.x;
      const d = Math.hypot(dx, t.cy - (this.hero.y - 24)) + (Math.sign(dx) !== this.hero.face ? this.place.reach * 0.18 : 0) + Math.max(0, t.aimed + 1 - t.hp) * this.place.reach * 0.5;
      if (d < score) [best, score] = [t, d];
    }
    return best;
  }

  /* ------------------------------------------------------------------ o que as missões pedem ao motor */

  /** Tremor curto da tela. */
  jolt(k = 1, stop = 0) {
    if (this.reduced) return;
    this.shake = k;
    this.freeze = stop;
  }
  /** Solta orbes de XP que voam até o mago. */
  reward(x: number, y: number, n = 3) {
    for (let i = 0; i < n; i++) this.coins.push({ x, y, vx: (i - (n - 1) / 2) * 70, vy: -140 - Math.random() * 50, t: 0, free: true });
  }

  /** A última parte foi feita: comemora e chama a fala final. */
  win(pose: Hero['pose'] = 'win') {
    this.wonT = 0;
    this.bolts = [];
    this.place.done = this.place.total;
    this.place.solved = true;
    this.hero.pose = pose;
    this.input.clear();
    this.input.locked = true;
    if (!this.reduced) this.slow = 0.55;
    this.set({ stage: 'won', hint: null, solved: this.solvedIds() });
    this.sound.play('win');
  }

  private party(dt: number) {
    this.wonT += dt;
    if (Math.random() > dt * 9) return;
    const x = this.camX + Math.random() * this.view.w;
    const y = -90 - Math.random() * 90;
    this.fx.burst(x, y, 16, [['#ffcf55', '#fff3b8'], ['#5ff2e2', '#d6fffa'], ['#ff8fb0', '#ffd0e0'], ['#9266f0', '#c4a4ff']][Math.floor(Math.random() * 4)], 120);
  }

  /** Pular a fase: uma magia só resolve tudo, e a fala final aparece do mesmo jeito. */
  skip() {
    const { place, hero } = this;
    const { stage } = this.state;
    if ((stage !== 'walk' && stage !== 'mission') || !place.total || place.solved) return;
    if (stage === 'walk') {
      [hero.x, hero.y] = place.r.spot;
      hero.vx = 0;
      hero.vy = 0;
      this.state.stage = 'mission';
      this.camX = this.goalX();
    }
    place.solve();
    this.fx.ring(hero.x, hero.y - 24, 120, '#d6fffa');
    this.fx.burst(hero.x, hero.y - 24, 60, ['#5ff2e2', '#d6fffa', '#c4a4ff', '#ffffff'], 260);
    this.win(place.pose);
  }

  /** Fecha a fala final (ou um painel) e libera o caminho. */
  proceed() {
    this.hero.pose = null;
    this.cooldown = 0;
    this.input.locked = false;
    this.input.clear();
    if (this.state.stage === 'won') this.place.leave();
    this.set({ stage: 'walk', hint: this.state.stage === 'won' ? 'go' : null, panel: null });
  }

  /** Abre um painel em HTML: grimório, mural ou contato. */
  open(panel: string) {
    this.input.clear();
    this.input.locked = true;
    this.set({ stage: 'panel', panel, hint: null });
    this.sound.play('orb');
  }

  /* ------------------------------------------------------------------ portal */

  /** Abre um portal na frente do mago e o leva até outra parada. `fresh` recomeça a jornada. */
  travel(to: PlaceId, fresh = false) {
    if (this.trip) return;
    if (this.state.stage === 'mission') this.place.reset();
    if (this.state.stage === 'won') this.place.leave();
    this.hero.pose = null;
    this.input.clear();
    this.input.locked = true;
    this.bolts = [];
    this.set({ stage: 'travel', hint: null, panel: null });
    this.trip = new Trip(this, REGIONS.findIndex((r) => r.id === to), fresh);
    this.sound.play('cast');
  }

  private travelStep(dt: number) {
    const trip = this.trip!;
    for (const k of [trip.to, trip.to - 1, trip.to + 1]) this.assets.want(k);
    const ready = [trip.to, trip.to - 1, trip.to + 1].every((k) => !REGIONS[k] || this.assets.ready(k));
    const step = trip.step(dt, ready);
    if (step === 'arrive') {
      if (trip.fresh) {
        const { x } = this.hero;
        this.reset(REGIONS[trip.to].id);
        this.hero.hidden = true;
        this.hero.x = x;
        this.state.stage = 'travel';
      }
      this.at = trip.to;
      this.hero.x = trip.land();
      this.hero.y = 0;
      this.camX = this.goalX();
    }
    if (step === 'done') {
      this.trip = null;
      this.input.locked = false;
      this.input.clear();
      this.set({ stage: 'walk', hint: this.at === 0 ? 'move' : null });
    }
  }

  private stepCoins(dt: number) {
    const { hero } = this;
    let got = 0;
    for (const c of this.coins) {
      c.t += dt;
      const dx = hero.x - c.x;
      const dy = hero.y - 22 - c.y;
      const d = Math.hypot(dx, dy) || 1;
      if (c.free) {
        if (c.t < 0.4) c.vy += 420 * dt;
        else {
          c.vx += ((dx / d) * 420 - c.vx) * Math.min(1, dt * 9);
          c.vy += ((dy / d) * 420 - c.vy) * Math.min(1, dt * 9);
        }
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      }
      if (!hero.hidden && d < (c.free ? 14 : 22) && (!c.free || c.t > 0.4)) {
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
    const { ctx, view, hero, fx } = this;
    const { img } = this.assets;
    const { w, h, ground } = view;
    const jolt = this.shake > 0 ? Math.round(Math.sin(this.clock * 90) * this.shake * 2) : 0;
    const ox = Math.max(0, Math.min(WORLD_W - w, Math.round(this.camX) + jolt));
    const oy = -ground;
    const covered = this.place.covers;
    const near = this.places.filter((p) => p.seen());

    if (!covered) {
      this.scenery.back(ctx, ox, w, ground, this.scenery.hour(this.camX + w / 2));
      for (const p of near) p.under(ctx, ox, oy);
      this.scenery.ground(ctx, ox, oy, w, h);
    }
    for (const p of near) p.back(ctx, ox, oy);
    if (this.waiting && !this.trip) {
      const [lo, hi] = this.bounds();
      this.portal(ctx, (hero.x > (lo + hi) / 2 ? hi + 34 : lo - 34) - ox, -oy, 1);
    }
    this.trip?.back(ctx, ox, oy);
    for (const c of this.coins) {
      if ((covered && !c.free) || c.x < ox - 20 || c.x > ox + w + 20) continue;
      ctx.drawImage(img.orb, (Math.floor(c.t * 11) % 8) * 12, 0, 12, 12, Math.round(c.x) - 6 - ox, Math.round(c.y + (c.free ? 0 : Math.sin(c.t * 3) * 2)) - 6 - oy, 12, 12);
    }

    // Sombra e mago: a posição na tela vem da câmera contínua, para o mago não tremer.
    if (!hero.hidden) {
      const sx = Math.round(hero.x - this.camX) - jolt;
      if (!covered) {
        const under = this.floorUnder();
        ctx.fillStyle = 'rgba(27, 15, 51, 0.28)';
        const r = Math.max(5, 13 - (under - hero.y) * 0.1);
        ctx.fillRect(Math.round(sx - r), under - oy, Math.round(r * 2), 1);
        ctx.fillRect(Math.round(sx - r + 3), under + 1 - oy, Math.round(r * 2 - 6), 1);
      }
      hero.draw(ctx, img.hero, sx, oy);
    }
    for (const p of near) p.front(ctx, ox, oy);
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
    if (this.state.stage === 'mission') this.pointers(ox, oy);
    this.trip?.front(ctx, w, h, (hero.x - this.camX) / w, this.reduced);
  }

  /** Portal com a base em (x, y) na tela; `k` é a abertura, de 0 a 1. */
  portal(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
    const s = this.sprite('portal');
    if (!s || k <= 0) return;
    const w = Math.max(2, Math.round(s.w * k));
    const h = Math.max(4, Math.round(s.h * (0.4 + 0.6 * k)));
    ctx.drawImage(s.img, (Math.floor(this.clock * 9) % s.n) * s.w, 0, s.w, s.h, Math.round(x - w / 2), Math.round(y - 32 - h / 2), w, h);
  }

  /** O piso logo abaixo do mago. */
  floorUnder() {
    const { hero } = this;
    let y = 0;
    for (const [a, b, l] of LEDGES) if (hero.x > a && hero.x < b && l >= hero.y - 0.5 && l < y) y = l;
    return y;
  }

  /** Setas na borda para o que está fora da tela (importa no celular em pé). */
  private pointers(ox: number, oy: number) {
    const { ctx, view } = this;
    const seen = { l: 0, r: 0 };
    for (const t of this.place.pointers()) {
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
        ctx.fillStyle = t.color ?? '#ff7a78';
        ctx.fillRect(px + d * (i + pulse), py - i + 1, 1, i * 2 - 1);
      }
      if (t.label) pixelText(ctx, t.label, left ? px + 11 : px - 11 - pixelTextWidth(t.label), py - 3, '#ffffff', '#1b0f33');
    }
  }
}
