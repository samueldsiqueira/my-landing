import type { ReactNode, Ref } from 'react';
import type { Action } from '@/play/input';
import type { Hint } from '@/play/missions/place';

interface HoldProps {
  action: Action;
  hint: boolean;
  press: (a: Action) => void;
  release: (a: Action) => void;
  className?: string;
  children: ReactNode;
}

/** Botão de toque que vale enquanto o dedo está nele. */
function Hold({ action, hint, press, release, className, children }: HoldProps) {
  const up = () => release(action);
  return (
    <button
      type="button"
      tabIndex={-1}
      className={className}
      data-action={action}
      data-hint={hint || undefined}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        press(action);
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

interface PadProps {
  ref: Ref<HTMLDivElement>;
  hint: Hint;
  /** Nome do botão de magia quando ele faz outra coisa: "Abrir", "Pegar". */
  act: string | null;
  press: (a: Action) => void;
  release: (a: Action) => void;
}

/** Os quatro botões de toque. No teclado eles não existem para leitores de tela: as teclas fazem o mesmo. */
export function Pad({ ref, hint, act, press, release }: PadProps) {
  const on = { press, release };
  const is = (...ids: Hint[]) => ids.includes(hint);
  return (
    <div className="p-pad" ref={ref} aria-hidden="true">
      <div>
        <Hold action="left" {...on} hint={is('move')}>
          <svg viewBox="0 0 12 12"><path d="M8 1v10H7v-1H6V9H5V8H4V7H3V5h1V4h1V3h1V2h1V1z" /></svg>
        </Hold>
        <Hold action="right" {...on} hint={is('move', 'go')}>
          <svg viewBox="0 0 12 12"><path d="M4 1v10h1v-1h1V9h1V8h1V7h1V5H8V4H7V3H6V2H5V1z" /></svg>
        </Hold>
      </div>
      <div>
        <Hold action="cast" className="p-magic" {...on} hint={!!act || is('cast', 'flame', 'teach')}>
          {act ?? 'Magia'}
        </Hold>
        <Hold action="jump" className="p-jump" {...on} hint={is('jump', 'collect', 'fly')}>
          Pular
        </Hold>
      </div>
    </div>
  );
}
