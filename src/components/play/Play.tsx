'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { loadImages } from '@/play/art';
import { Game, TOTAL, type PlayState } from '@/play/game';
import { Input, type Action } from '@/play/input';
import { Sound } from '@/play/sound';

interface Props {
  name: string;
  mission: { company: string; period: string; tasks: string[] };
}

declare global {
  interface Window {
    /** Só com ?qa=1: o robô de teste lê o estado e aperta os botões por aqui. */
    __play?: { game: Game; input: Input };
  }
}

const HINTS = {
  move: { keys: ['←', '→'], text: 'para andar', touch: 'Segure a seta para andar' },
  jump: { keys: ['Espaço'], text: 'para pular', touch: 'Toque em Pular' },
  cast: { keys: ['X'], text: 'para lançar magia', touch: 'Toque em Magia' },
  go: { keys: ['→'], text: 'para seguir até a universidade', touch: 'Siga para a direita' },
};

/** Clique do mouse não deixa o foco preso no botão, para o espaço voltar a ser pulo. */
const letGo = (e: React.MouseEvent<HTMLButtonElement>) => {
  if (e.detail > 0) e.currentTarget.blur();
};

/** Botão de toque que vale enquanto o dedo está nele. */
function Hold({ action, hint, press, release, className, children }: { action: Action; hint: boolean; press: (a: Action) => void; release: (a: Action) => void; className?: string; children: React.ReactNode }) {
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

export function Play({ name, mission }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const game = useRef<Game | null>(null);
  const input = useRef<Input | null>(null);
  const sound = useRef<Sound | null>(null);
  const [state, setState] = useState<PlayState | null>(null);
  const [failed, setFailed] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [more, setMore] = useState(false);
  const [card, setCard] = useState(false);

  useEffect(() => {
    let raf = 0;
    let gone = false;
    const undo: (() => void)[] = [];
    const keys = (input.current = new Input());
    const audio = (sound.current = new Sound());
    loadImages()
      .then((images) => {
        if (gone || !canvas.current || !stage.current) return;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const g = (game.current = new Game(canvas.current, images, keys, audio, { reduced, onState: setState }));
        const fit = () => {
          const box = stage.current!;
          g.resize(box.clientWidth, box.clientHeight, window.devicePixelRatio || 1, pad.current?.offsetHeight ?? 0);
        };
        fit();
        const watch = new ResizeObserver(fit);
        watch.observe(stage.current);
        if (pad.current) watch.observe(pad.current);
        undo.push(() => watch.disconnect(), keys.listen(window));
        if (new URLSearchParams(location.search).has('qa')) window.__play = { game: g, input: keys };
        let last = performance.now();
        const loop = (now: number) => {
          g.frame(Math.min(100, now - last));
          last = now;
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      })
      .catch(() => !gone && setFailed(true));
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      undo.forEach((fn) => fn());
    };
  }, []);

  // A fala final espera a comemoração: ninguém fecha sem querer apertando os botões da luta.
  const at = state?.stage;
  useEffect(() => {
    if (at !== 'won' && at !== 'end') return;
    const id = setTimeout(() => {
      setCard(true);
      requestAnimationFrame(() => title.current?.focus());
    }, at === 'won' ? 1300 : 600);
    return () => clearTimeout(id);
  }, [at]);

  const proceed = useCallback(() => {
    setCard(false);
    setMore(false);
    game.current?.proceed();
  }, []);
  const again = () => {
    setCard(false);
    input.current!.locked = false;
    game.current?.reset();
  };

  const press = useCallback((a: Action) => input.current?.press(a), []);
  const release = useCallback((a: Action) => input.current?.release(a), []);

  const playing = at === 'walk' || at === 'mission';
  const hint = state?.hint && !card ? HINTS[state.hint] : null;

  return (
    <main className="p-stage" ref={stage} data-stage={at ?? 'loading'} data-card={card || undefined}>
      <h1 className="p-sr">Jogo de {name}: fase da {mission.company}</h1>
      <canvas ref={canvas} role="img" aria-label={`Um mago de óculos e chapéu roxo em um mundo em pixel art. A fase conta o trabalho na ${mission.company}: ${mission.period}.`} />

      {!state && <p className="p-loading">{failed ? 'O jogo não carregou. Recarregue a página ou use a versão em texto.' : 'Carregando…'}</p>}

      <header className="p-bar">
        <div className="p-who">
          <span className="p-face" aria-hidden="true" />
          <span className="p-id">
            <b>{name}</b>
            <span>{state?.xp ?? 0} XP</span>
          </span>
        </div>
        {at === 'mission' && (
          <div className="p-quest">
            <p className="p-count">
              Chamados <b>{state!.done}/{TOTAL}</b>
            </p>
            <span className="p-pips" aria-hidden="true">
              {Array.from({ length: TOTAL }, (_, i) => (
                <i key={i} data-on={i < state!.done || undefined} />
              ))}
            </span>
            <p className="p-brief">Eram mais de 20 por dia. Resolva 10.</p>
          </div>
        )}
        <nav aria-label="Opções do jogo">
          {playing && (
            <button type="button" className="p-btn" onClick={(e) => { game.current?.skip(); letGo(e); }}>
              Pular fase
            </button>
          )}
          <button type="button" className="p-btn" aria-pressed={soundOn} aria-label="Som" onClick={(e) => { setSoundOn(sound.current!.toggle()); letGo(e); }}>
            <span className="p-wide">{soundOn ? 'Som ligado' : 'Som desligado'}</span>
            <svg className="p-slim" viewBox="0 0 14 12" aria-hidden="true">
              <path d={`M0 4h3v4H0zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z${soundOn ? 'M8 4h1v4H8zM10 2h1v1h-1zM11 3h1v6h-1zM10 9h1v1h-1z' : 'M8 4h1v1H8zM9 5h1v2H9zM10 4h1v1h-1zM8 7h1v1H8zM10 7h1v1h-1z'}`} />
            </svg>
          </button>
          <a className="p-btn" href="/jogo?modo=leitura">
            <span className="p-wide">Versão em texto</span>
            <span className="p-slim">Texto</span>
          </a>
        </nav>
      </header>

      {hint && (
        <p className="p-hint">
          <span className="p-keys">
            {hint.keys.map((k) => (
              <kbd key={k}>{k}</kbd>
            ))}{' '}
            {hint.text}
          </span>
          <span className="p-touch">{hint.touch}</span>
        </p>
      )}

      <p className="p-sr" role="status">
        {at === 'mission' ? `Chamados resolvidos: ${state!.done} de ${TOTAL}` : ''}
      </p>

      {card && at === 'won' && (
        <section className="p-card" aria-labelledby="p-card-title" onKeyDown={(e) => e.key === 'Enter' && e.target === title.current && proceed()}>
          <h2 id="p-card-title" ref={title} tabIndex={-1}>
            Missão cumprida
          </h2>
          <p>
            <strong>{mission.company}:</strong> suporte de {mission.period}, para usuários no Brasil, na América Latina, nos EUA e na Europa.
          </p>
          {more && (
            <ul>
              {mission.tasks.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          <div className="p-row">
            <button type="button" className="p-btn p-gold" onClick={proceed}>
              Continuar
            </button>
            <button type="button" className="p-btn" aria-expanded={more} onClick={() => setMore(!more)}>
              {more ? 'Ver menos' : 'Ver mais'}
            </button>
          </div>
        </section>
      )}
      {card && at === 'end' && (
        <section className="p-card" aria-labelledby="p-card-title">
          <h2 id="p-card-title" ref={title} tabIndex={-1}>
            Próxima parada: universidade
          </h2>
          <p>A prévia termina aqui. As outras fases entram depois que esta for aprovada.</p>
          <div className="p-row">
            <button type="button" className="p-btn p-gold" onClick={again}>
              Jogar de novo
            </button>
            <a className="p-btn" href="/">
              Voltar ao site
            </a>
          </div>
        </section>
      )}

      <div className="p-pad" ref={pad} aria-hidden="true">
        <div>
          <Hold action="left" press={press} release={release} hint={state?.hint === 'move'}>
            <svg viewBox="0 0 12 12"><path d="M8 1v10H7v-1H6V9H5V8H4V7H3V5h1V4h1V3h1V2h1V1z" /></svg>
          </Hold>
          <Hold action="right" press={press} release={release} hint={state?.hint === 'move' || state?.hint === 'go'}>
            <svg viewBox="0 0 12 12"><path d="M4 1v10h1v-1h1V9h1V8h1V7h1V5H8V4H7V3H6V2H5V1z" /></svg>
          </Hold>
        </div>
        <div>
          <Hold action="cast" className="p-magic" press={press} release={release} hint={state?.hint === 'cast'}>
            Magia
          </Hold>
          <Hold action="jump" className="p-jump" press={press} release={release} hint={state?.hint === 'jump'}>
            Pular
          </Hold>
        </div>
      </div>
    </main>
  );
}
