import type { Region } from '../art';
import type { Game } from '../game';
import type { Hero } from '../hero';

/** Algo em que a magia mira. */
export interface Target {
  x: number;
  cy: number;
  ready: boolean;
  dead: boolean;
  hp: number;
  /** Quantas magias já estão a caminho: a próxima procura outro alvo. */
  aimed: number;
}
export type Ctx = CanvasRenderingContext2D;
export type Hint = 'move' | 'jump' | 'cast' | 'collect' | 'flame' | 'teach' | 'link' | 'carry' | 'fly' | 'go' | null;

/** Um lugar do caminho. Os que têm missão dizem quanto falta e o que acontece quando a magia acerta. */
export class Place {
  /** Quantas partes a missão tem. Zero: é só um lugar por onde se passa. */
  total = 0;
  done = 0;
  solved = false;
  /** Alcance da magia. */
  reach = 330;
  /** Dica que aparece quando a missão começa. */
  hint: Hint = null;
  /** Pose do mago na vitória. */
  pose: Hero['pose'] = 'win';

  /** O que a câmera enquadra na vitória, além do mago. */
  focus: number | null = null;

  constructor(protected g: Game, readonly r: Region) {}

  /** Volta ao começo: a missão ainda não foi feita. */
  reset() {
    this.done = 0;
    this.solved = false;
  }
  /** Deixa tudo como fica depois da vitória (pular a fase, voltar a um lugar já feito). */
  solve() {
    this.done = this.total;
    this.solved = true;
  }
  /** A praça fechou e a missão começou. */
  start() {}
  /** A pessoa fechou a fala final. */
  leave() {}
  /** Todo passo, com ou sem missão, enquanto o lugar está perto. */
  step(_dt: number) {}
  /** Só durante a missão. */
  play(_dt: number) {}
  targets(): Target[] {
    return [];
  }
  hit(_t: Target) {}
  /** Nome da tecla de magia quando o mago está perto de algo que se abre ou se pega. */
  near(): string | null {
    return null;
  }
  /** A tecla de magia foi usada com `near()` valendo. */
  act() {}
  /** Chegou por um link que já aponta para um painel. */
  visit(_panel: string) {}
  /** O que está diante do mago: a tela mostra a legenda dele em HTML. */
  caption(): string | null {
    return null;
  }
  /** Este lugar move o mago por conta própria (voo)? */
  steer(_dt: number) {
    return false;
  }
  /** Este lugar desenha a tela inteira agora (simulador)? */
  get covers() {
    return false;
  }
  /** Coisas importantes fora da tela viram setas na borda. */
  pointers(): { x: number; label?: string; color?: string }[] {
    return [];
  }
  /** Por trás da faixa do chão (água). */
  under(_ctx: Ctx, _ox: number, _oy: number) {}
  back(_ctx: Ctx, _ox: number, _oy: number) {}
  front(_ctx: Ctx, _ox: number, _oy: number) {}
  /** Texto curto do placar no lugar de "3/6". */
  note(): string | null {
    return null;
  }

  /** Está à vista (com folga)? */
  seen(margin = 80) {
    const { camX, view } = this.g;
    return this.r.end > camX - margin && this.r.x < camX + view.w + margin;
  }
  /** Coordenada do lugar → do mundo. */
  protected at(x: number) {
    return this.r.x + x;
  }
  protected sprite(ctx: Ctx, name: string, frame: number, x: number, y: number) {
    const s = this.g.sprite(name);
    if (s) ctx.drawImage(s.img, (Math.floor(frame) % s.n) * s.w, 0, s.w, s.h, Math.round(x), Math.round(y), s.w, s.h);
  }
}
