import { art, type ArtName } from './art';
import { write } from './glyphs';

const SVG = 'http://www.w3.org/2000/svg';
const svg = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const el = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, String(value));
  return el;
};

/** A cena foi interrompida: a pessoa saiu da seção, pausou as animações ou mudou a janela. */
export class Interrupted extends Error {}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Pose {
  x: number;
  y: number;
  turn?: number;
}

const css = ({ x, y, turn = 0 }: Pose) => `translate(${x}px, ${y}px) rotate(${turn}deg)`;
const apart = (a: Rect, b: Rect, gap: number) => a.x > b.x + b.w + gap || b.x > a.x + a.w + gap || a.y > b.y + b.h + gap || b.y > a.y + a.h + gap;

/**
 * O palco: uma camada da largura da janela, com as bordas cortadas, por cima do conteúdo e sem capturar
 * cliques. As coordenadas são as da camada, então quem está nela rola junto com a página.
 */
export class Stage {
  readonly scale: number;
  private readonly actors = new Set<Visitor>();
  private readonly borrowed = new Set<Animation>();

  constructor(
    readonly layer: HTMLElement,
    private readonly signal: AbortSignal,
    private readonly rate: () => number,
  ) {
    this.scale = this.w < 760 ? 0.64 : this.w < 1100 ? 0.9 : 1.3;
  }

  get w() {
    return this.layer.clientWidth;
  }

  rect(el: Element): Rect {
    const [box, base] = [el.getBoundingClientRect(), this.layer.getBoundingClientRect()];
    return { x: box.left - base.left, y: box.top - base.top, w: box.width, h: box.height };
  }

  /** Toca uma animação e espera; se a cena for interrompida, lança Interrupted. */
  async play(animation: Animation) {
    animation.playbackRate = this.rate();
    if (this.signal.aborted) throw new Interrupted();
    await new Promise<void>((resolve, reject) => {
      const stop = () => reject(new Interrupted());
      this.signal.addEventListener('abort', stop, { once: true });
      animation.finished.then(
        () => (this.signal.removeEventListener('abort', stop), resolve()),
        () => reject(new Interrupted()),
      );
    });
  }

  wait(ms: number) {
    return this.play(this.layer.animate([], { duration: ms }));
  }

  enter(name: ArtName, at: Pose, options: { flip?: boolean; size?: number } = {}) {
    const visitor = new Visitor(this, name, at, options);
    this.actors.add(visitor);
    return visitor;
  }

  /** Mexe em um elemento da página (as palavras do título). No fim da cena, tudo volta ao que era. */
  borrow(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
    const animation = el.animate(frames, { fill: 'forwards', ...options });
    animation.playbackRate = this.rate();
    this.borrowed.add(animation);
    return animation;
  }

  /** Um pulso de sinal que viaja em arco de um ponto a outro. */
  async signalTo(from: Pose, to: Pose, ms: number, lift: number) {
    const dot = svg('svg', { class: 'l-signal', width: 12, height: 12, viewBox: '-6 -6 12 12' });
    dot.append(svg('path', { d: 'M0 -4L4 0L0 4L-4 0Z' }));
    this.layer.append(dot);
    const frames = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      return { transform: css({ x: from.x + (to.x - from.x) * t - 6, y: from.y + (to.y - from.y) * t - Math.sin(Math.PI * t) * lift - 6 }) };
    });
    try {
      await this.play(dot.animate(frames, { duration: ms }));
    } finally {
      dot.remove();
    }
  }

  /** Tudo o que uma fala não pode cobrir: textos, links, botões, fotos e cenas. */
  private obstacles() {
    const page = this.layer.parentElement!;
    const found = [...page.querySelectorAll('a, button, img, .l-diorama')].filter((el) => !this.layer.contains(el)).map((el) => this.rect(el));
    const base = this.layer.getBoundingClientRect();
    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT, (node) =>
      node.textContent!.trim() && !node.parentElement!.closest('.sr-only, .l-layer, script, style') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    );
    while (walker.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      for (const box of range.getClientRects()) found.push({ x: box.left - base.left, y: box.top - base.top, w: box.width, h: box.height });
    }
    return found.filter((box) => box.w > 1 && box.h > 1);
  }

  /** O lugar vazio mais perto de quem fala; null se não há nenhum por perto. */
  freeSpot(near: Rect, size: { width: number; height: number }) {
    const reach = 260;
    const area = { x: near.x - reach - size.width, y: near.y - reach, w: near.w + 2 * (reach + size.width), h: near.h + 2 * reach };
    const walls = [near, ...this.obstacles().filter((box) => !apart(box, area, 0))];
    let best: (Rect & { far: number }) | null = null;
    for (let y = near.y - size.height - 150; y <= near.y + near.h + 150; y += 8)
      for (let x = near.x - size.width - 90; x <= near.x + near.w + 90; x += 10) {
        const spot = { x, y, w: size.width, h: size.height };
        if (x < 8 || x + size.width > this.w - 8 || y < 4) continue;
        const far = Math.hypot(x + size.width / 2 - near.x - near.w / 2, (y + size.height / 2 - near.y - near.h / 2) * 1.2);
        if ((!best || far < best.far) && walls.every((wall) => apart(spot, wall, 6))) best = { ...spot, far };
      }
    return best;
  }

  /** Quem ainda está em cena sai pela borda mais próxima, e a página volta ao que era. */
  async clear(hurry: boolean) {
    const leaving = [...this.actors].map((visitor) => visitor.leave(hurry));
    for (const animation of this.borrowed) {
      const el = (animation.effect as KeyframeEffect).target as HTMLElement;
      const now = getComputedStyle(el).transform;
      animation.cancel();
      if (hurry && now !== 'none') el.animate([{ transform: now }, { transform: 'none' }], { duration: 250, easing: 'ease-out' });
    }
    this.borrowed.clear();
    await Promise.all(leaving);
    this.actors.clear();
  }
}

export class Visitor {
  readonly el: SVGSVGElement;
  readonly w: number;
  readonly h: number;
  private readonly body: SVGGElement;
  private readonly parts = new Map<string, SVGPathElement>();
  private speech: SVGSVGElement | null = null;

  constructor(
    private readonly stage: Stage,
    name: ArtName,
    private at: Pose,
    { flip = false, size = 1 }: { flip?: boolean; size?: number },
  ) {
    const drawing = art[name];
    this.w = drawing.w * stage.scale * size;
    this.h = drawing.h * stage.scale * size;
    this.el = svg('svg', { class: 'l-visitor', width: this.w, height: this.h, viewBox: `0 0 ${drawing.w} ${drawing.h}` });
    this.el.dataset.visitor = name;
    this.body = svg('g', flip ? { transform: `translate(${drawing.w} 0) scale(-1 1)` } : {});
    for (const [part, d] of Object.entries(drawing.parts)) this.add(part, d);
    this.el.append(this.body);
    this.el.style.transform = css(at);
    stage.layer.append(this.el);
  }

  add(name: string, d: string) {
    const path = svg('path', { d, 'data-part': name });
    this.parts.set(name, path);
    this.body.append(path);
    return path;
  }

  part(name: string) {
    return this.parts.get(name)!;
  }

  get rect(): Rect {
    return this.stage.rect(this.el);
  }

  /** Uma peça que se repete enquanto o visitante está em cena (hélice, chama, roda). */
  loop(part: string, frames: Keyframe[], ms: number, easing = 'linear') {
    return this.part(part).animate(frames, { duration: ms, iterations: Infinity, easing });
  }

  async to(pose: Pose, ms: number, easing = 'cubic-bezier(0.3, 0, 0.2, 1)') {
    await this.along([this.at, pose], ms, easing);
  }

  /** Percorre as poses em tempos iguais. */
  async along(poses: Pose[], ms: number, easing = 'linear') {
    const animation = this.el.animate(
      poses.map((pose) => ({ transform: css(pose) })),
      { duration: ms, easing, fill: 'forwards' },
    );
    try {
      await this.stage.play(animation);
      this.at = poses.at(-1)!;
      this.el.style.transform = css(this.at);
    } catch (error) {
      animation.commitStyles();
      throw error;
    } finally {
      animation.cancel();
    }
  }

  /** Fala: as letras são escritas uma a uma no lugar vazio mais próximo e ficam um pouco. */
  async say(text: string, hold = 1500) {
    const unit = this.stage.w < 760 ? 2.1 : 3;
    const stacked = text.replaceAll(' ', '\n');
    const near = this.rect;
    // Sem lugar para a frase inteira, tenta uma palavra por linha e, por fim, letras menores.
    const [fit] = [write(text, unit), write(stacked, unit), write(stacked, unit * 0.84)].flatMap((size) => {
      const spot = this.stage.freeSpot(near, size);
      return spot ? [{ ...size, spot }] : [];
    });
    if (!fit) return this.stage.wait(hold);
    const { letters, width, height, spot } = fit;
    const speech = svg('svg', { class: 'l-speech', width, height });
    speech.dataset.speech = text;
    speech.style.transform = css(spot);
    this.stage.layer.append(speech);
    this.speech = speech;
    try {
      for (const d of letters) {
        if (!d) continue;
        const letter = svg('path', { d, pathLength: 1 });
        speech.append(letter);
        await this.stage.play(letter.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 55, fill: 'forwards' }));
      }
      await this.stage.wait(hold);
      await this.stage.play(speech.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards', easing: 'steps(3)' }));
    } finally {
      speech.remove();
      this.speech = null;
    }
  }

  /** Sai da página. Com pressa, vai reto para a borda mais próxima. */
  async leave(hurry: boolean) {
    this.speech?.remove();
    const { x, w } = this.rect;
    const gone = x >= this.stage.w || x + w <= 0;
    if (hurry && !gone) {
      const distance = x + w / 2 > this.stage.w / 2 ? this.stage.w - x + 20 : -(x + w + 20);
      await this.el.animate([{ translate: '0 0' }, { translate: `${distance}px 0` }], { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => undefined);
    }
    this.el.remove();
  }
}
