import type { Stop } from '@/content/game';
import type { PlayState } from '@/play/game';

/** Clique do mouse não deixa o foco preso no botão, para o espaço voltar a ser pulo. */
export const letGo = (e: React.MouseEvent<HTMLButtonElement>) => {
  if (e.detail > 0) e.currentTarget.blur();
};

export function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 14 12" aria-hidden="true">
      <path d={`M0 4h3v4H0zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z${on ? 'M8 4h1v4H8zM10 2h1v1h-1zM11 3h1v6h-1zM10 9h1v1h-1z' : 'M8 4h1v1H8zM9 5h1v2H9zM10 4h1v1h-1zM8 7h1v1H8zM10 7h1v1h-1z'}`} />
    </svg>
  );
}

interface HudProps {
  name: string;
  state: PlayState | null;
  stop?: Stop;
  caption?: { title: string; text: string } | null;
  soundOn: boolean;
  onMap: () => void;
  onSkip: () => void;
  onSound: () => void;
}

/** Topo da tela: quem é, o placar da missão (ou a legenda do lugar) e as opções. */
export function Hud({ name, state, stop, caption, soundOn, onMap, onSkip, onSound }: HudProps) {
  const fight = state?.stage === 'mission' && stop?.mission;
  const skippable = !!state?.total && !state.solved.includes(state.place) && (state.stage === 'walk' || state.stage === 'mission');
  return (
    <>
      <header className="p-bar">
        <div className="p-who">
          <span className="p-face" aria-hidden="true" />
          <span className="p-id">
            <b>{name}</b>
            <span>{state?.xp ?? 0} XP</span>
          </span>
        </div>
        {fight && (
          <div className="p-quest">
            <p className="p-count">
              {fight.label} <b>{state.note ?? `${state.done}/${state.total}`}</b>
            </p>
            <span className="p-pips" aria-hidden="true">
              {Array.from({ length: state.total }, (_, i) => (
                <i key={i} data-on={i < state.done || undefined} />
              ))}
            </span>
            <p className="p-brief">{fight.brief}</p>
          </div>
        )}
        {caption && (
          <div className="p-quest p-caption">
            <p className="p-count">{caption.title}</p>
            <p>{caption.text}</p>
          </div>
        )}
        <nav aria-label="Opções do jogo">
          {skippable && (
            <button type="button" className="p-btn" onClick={(e) => { onSkip(); letGo(e); }}>
              Pular fase
            </button>
          )}
          <button type="button" className="p-btn" disabled={!state || state.stage === 'travel'} onClick={(e) => { onMap(); letGo(e); }}>
            Mapa
          </button>
          <button type="button" className="p-btn p-sound" aria-pressed={soundOn} aria-label="Som" onClick={(e) => { onSound(); letGo(e); }}>
            <SoundIcon on={soundOn} />
          </button>
          <a className="p-btn" href="/jogo/texto">
            <span className="p-wide">Versão em texto</span>
            <span className="p-slim">Texto</span>
          </a>
        </nav>
      </header>
      <p className="p-sr" role="status">
        {fight ? `${fight.label}: ${state.note ?? `${state.done} de ${state.total}`}` : caption ? `${caption.title}: ${caption.text}` : ''}
      </p>
    </>
  );
}

const HINTS = {
  move: { keys: ['←', '→'], text: 'para andar', touch: 'Segure a seta para andar' },
  jump: { keys: ['Espaço'], text: 'para pular', touch: 'Toque em Pular' },
  collect: { keys: ['Espaço'], text: 'para subir e pegar os pedaços de código', touch: 'Suba e pegue os pedaços de código' },
  cast: { keys: ['X'], text: 'para lançar magia', touch: 'Toque em Magia' },
  flame: { keys: ['X'], text: 'perto de uma chama, para avivar', touch: 'Toque em Magia perto da chama' },
  teach: { keys: ['X'], text: 'perto da esteira, para preencher', touch: 'Toque em Magia perto da esteira' },
  link: { keys: ['X'], text: 'perto de um cristal, para pegar o fio', touch: 'Chegue num cristal e toque em Pegar' },
  carry: { keys: [], text: 'Agora leve o fio até o cristal igual', touch: 'Leve o fio até o cristal igual' },
  fly: { keys: ['Espaço'], text: 'segure para subir, solte para descer', touch: 'Segure Pular para subir' },
  go: { keys: ['→'], text: 'para seguir até', touch: 'Siga para a direita' },
  open: { keys: ['X'], text: 'para abrir', touch: 'Toque em Abrir' },
};

/** A dica do momento, embaixo. No toque, diz o nome do botão em vez da tecla. */
export function Hint({ state, next }: { state: PlayState | null; next: string }) {
  const id = state?.hint ?? (state?.act === 'Abrir' ? 'open' : null);
  if (!id || state?.waiting) return null;
  const hint = HINTS[id];
  return (
    <p className="p-hint">
      <span className="p-keys">
        {hint.keys.map((k) => (
          <kbd key={k}>{k}</kbd>
        ))}{' '}
        {hint.text}
        {id === 'go' && ` ${next}`}
      </span>
      <span className="p-touch">{hint.touch}</span>
    </p>
  );
}
