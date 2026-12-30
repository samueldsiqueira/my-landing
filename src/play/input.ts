export type Action = 'left' | 'right' | 'down' | 'jump' | 'cast';

const KEYS: Record<string, Action> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyX: 'cast', KeyJ: 'cast', KeyK: 'cast', ControlLeft: 'cast',
};

/** Teclado e botões de toque viram as mesmas cinco ações. `pressed` guarda o toque até o jogo consumir. */
export class Input {
  held = new Set<Action>();
  private edge = new Map<Action, number>();
  locked = false;
  /** Mapa aberto: as teclas são da página. */
  muted = false;
  used = new Set<Action>();

  press(a: Action) {
    if (this.locked || this.muted) return;
    if (!this.held.has(a)) this.edge.set(a, performance.now());
    this.held.add(a);
    this.used.add(a);
  }
  release(a: Action) {
    this.held.delete(a);
  }
  /** Verdadeiro uma vez por toque, com 130 ms de tolerância: pular um pouco antes de pousar também vale. */
  take(a: Action, tolerance = 130) {
    const at = this.edge.get(a);
    if (at === undefined || performance.now() - at > tolerance) return false;
    this.edge.delete(a);
    return true;
  }
  clear() {
    this.held.clear();
    this.edge.clear();
  }

  listen(target: Window) {
    const onKey = (e: KeyboardEvent) => {
      const a = KEYS[e.code];
      if (!a || e.altKey || e.metaKey || (e.ctrlKey && e.code !== 'ControlLeft')) return;
      // Com o foco em um botão ou link, espaço e Enter são dele.
      const el = document.activeElement;
      if (e.code === 'Space' && el instanceof HTMLElement && el.matches('button, a, summary, input')) return;
      if (this.locked || this.muted) return;
      e.preventDefault();
      if (e.type === 'keyup') this.release(a);
      else if (!e.repeat) this.press(a);
    };
    const onBlur = () => this.clear();
    target.addEventListener('keydown', onKey);
    target.addEventListener('keyup', onKey);
    target.addEventListener('blur', onBlur);
    return () => {
      target.removeEventListener('keydown', onKey);
      target.removeEventListener('keyup', onKey);
      target.removeEventListener('blur', onBlur);
    };
  }
}
