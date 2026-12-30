'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Stop } from '@/content/game';
import { Assets, REGIONS, type PlaceId } from '@/play/art';
import type { Facts } from '@/play/facts';
import { Game, type PlayState } from '@/play/game';
import { Input, type Action } from '@/play/input';
import { Sound } from '@/play/sound';
import { Panel, WonCard } from './Cards';
import { Hint, Hud } from './Hud';
import { Pad } from './Pad';
import { StopMap } from './StopMap';

/** Título de um cartão: recebe o foco no instante em que entra na tela. */
const focusIn = (el: HTMLHeadingElement | null) => el?.focus();

interface Props {
  name: string;
  stops: Stop[];
  captions: Record<string, { title: string; text: string }>;
  anchors: Record<string, { place: PlaceId; panel?: string }>;
  facts: Facts;
  /** Conteúdo do acampamento, montado no servidor: grimório, mural e contato. */
  panels: Record<string, { title: string; body: ReactNode }>;
}

declare global {
  interface Window {
    /** Só com ?qa=1: o robô de teste lê o estado e aperta os botões por aqui. */
    __play?: { game: Game; input: Input };
  }
}

const SAVE = 'play';
const saved = (): { solved?: PlaceId[]; xp?: number } => {
  try {
    return JSON.parse(sessionStorage.getItem(SAVE) ?? '{}');
  } catch {
    return {};
  }
};
/** Sem movimento: pelo sistema ou pela escolha feita na página inicial. */
const calm = () => {
  let choice: string | null = null;
  try {
    choice = localStorage.getItem('stage:motion');
  } catch {
    // Sem armazenamento, vale a preferência do sistema.
  }
  return choice ? choice === 'reduced' : matchMedia('(prefers-reduced-motion: reduce)').matches;
};
const fromHash = (anchors: Props['anchors']) => {
  try {
    return anchors[decodeURIComponent(location.hash.slice(1))];
  } catch {
    return undefined;
  }
};

export function Play({ name, stops, captions, anchors, facts, panels }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const game = useRef<Game | null>(null);
  const input = useRef<Input | null>(null);
  const sound = useRef<Sound | null>(null);
  const [state, setState] = useState<PlayState | null>(null);
  const [failed, setFailed] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [card, setCard] = useState(false);
  const [map, setMap] = useState(false);

  useEffect(() => {
    let raf = 0;
    let gone = false;
    const undo: (() => void)[] = [];
    const keys = (input.current = new Input());
    const audio = (sound.current = new Sound());
    const assets = new Assets();
    const go = fromHash(anchors);
    const start = go?.place ?? 'origem';
    const load = (tries = 0): Promise<void> =>
      assets.region(REGIONS.findIndex((r) => r.id === start)).catch((e) => {
        if (gone || tries > 2) throw e;
        return new Promise((r) => setTimeout(r, 900)).then(() => load(tries + 1));
      });
    load()
      .then(() => {
        if (gone || !canvas.current || !stage.current) return;
        const reduced = calm();
        stage.current.dataset.motion = reduced ? 'reduced' : 'full';
        const g = (game.current = new Game(canvas.current, assets, keys, audio, { reduced, facts, start, panel: go?.panel, ...saved(), onState: setState }));
        const fit = () => {
          const box = stage.current!;
          g.resize(box.clientWidth, box.clientHeight, window.devicePixelRatio || 1, pad.current?.offsetHeight ?? 0);
        };
        fit();
        const watch = new ResizeObserver(fit);
        watch.observe(stage.current);
        if (pad.current) watch.observe(pad.current);
        // Endereço digitado ou link antigo com a página aberta: vai por portal.
        const onHash = () => {
          const to = fromHash(anchors);
          if (!to || g.state.stage === 'travel') return;
          if (to.place !== g.state.place) g.travel(to.place);
          else if (to.panel && g.state.stage === 'walk') g.place.visit(to.panel);
        };
        addEventListener('hashchange', onHash);
        undo.push(() => watch.disconnect(), keys.listen(window), () => removeEventListener('hashchange', onHash));
        if (new URLSearchParams(location.search).has('qa')) window.__play = { game: g, input: keys };
        let last = performance.now();
        const loop = (now: number) => {
          // O próximo quadro é pedido antes: um erro ao desenhar este não pode parar o jogo.
          raf = requestAnimationFrame(loop);
          g.frame(Math.min(100, now - last));
          last = now;
        };
        raf = requestAnimationFrame(loop);
      })
      .catch(() => !gone && setFailed(true));
    const onHide = () => audio.hide(document.hidden);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', onHide);
      audio.close();
      cancelAnimationFrame(raf);
      undo.forEach((fn) => fn());
    };
  }, [anchors, facts]);

  const at = state?.stage;
  const place = state?.place;
  const { solved, xp, panel: open } = state ?? {};

  // O endereço acompanha a parada, ou o painel aberto: dá para compartilhar e recarregar sem perder o que já foi feito.
  useEffect(() => {
    if (!place || at === 'travel') return;
    const hash = `#${open ?? place}`;
    if (location.hash !== hash && !(place === 'origem' && !location.hash)) history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);
    try {
      sessionStorage.setItem(SAVE, JSON.stringify({ solved, xp }));
    } catch {
      // Sem armazenamento: recarregar volta à parada, mas sem o placar.
    }
  }, [place, open, at, solved, xp]);

  useEffect(() => {
    if (place) sound.current?.scene(place, card || map);
  }, [place, card, map]);

  // A fala final espera a comemoração: ninguém fecha sem querer apertando os botões da luta.
  useEffect(() => {
    if (at !== 'won' && at !== 'panel') return;
    const id = setTimeout(() => setCard(true), at === 'won' ? 1300 : 60);
    return () => clearTimeout(id);
  }, [at]);

  const proceed = useCallback(() => {
    setCard(false);
    game.current?.proceed();
  }, []);
  const makeRoom = useCallback((css: number) => game.current?.makeRoom(css), []);
  const openMap = useCallback((on: boolean) => {
    if (!game.current) return;
    game.current.pause(on);
    setMap(on);
  }, []);
  const travel = useCallback((to: PlaceId, fresh = false) => {
    setCard(false);
    setMap(false);
    game.current?.pause(false);
    game.current?.travel(to, fresh);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === 'KeyM' && at !== 'travel') openMap(!map);
      if (e.code === 'Escape') {
        if (map) openMap(false);
        else if (card) proceed();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [map, card, at, openMap, proceed]);

  const press = useCallback((a: Action) => input.current?.press(a), []);
  const release = useCallback((a: Action) => input.current?.release(a), []);

  const i = stops.findIndex((s) => s.id === place);
  const stop = stops[i];
  const over = card || map;
  const panel = at === 'panel' && state?.panel ? panels[state.panel] : null;

  return (
    <main className="p-stage" ref={stage} data-stage={at ?? 'loading'} data-place={place} data-card={over || undefined}>
      <h1 className="p-sr">Jogo de {name}: a carreira em fases</h1>
      <canvas ref={canvas} role="img" aria-label={`Um mago de óculos e chapéu roxo em um mundo em pixel art.${stop ? ` Agora: ${stop.place}. ${stop.what}.` : ''}`} />

      {!state && <p className="p-loading">{failed ? 'O jogo não carregou. Recarregue a página ou use a versão em texto.' : 'Carregando…'}</p>}
      {state?.waiting && <p className="p-hint p-wait" role="status">Abrindo o próximo lugar…</p>}

      <Hud
        name={name}
        state={state}
        stop={stop}
        caption={!over && state?.caption ? captions[state.caption] : null}
        soundOn={soundOn}
        onMap={() => openMap(true)}
        onSkip={() => game.current?.skip()}
        onSound={() => setSoundOn(sound.current!.toggle())}
      />
      {!over && <Hint state={state} next={stop?.next ?? ''} />}

      {card && at === 'won' && stop?.card && <WonCard card={stop.card} titleRef={focusIn} onClose={proceed} onRoom={makeRoom} />}
      {card && panel && (
        <Panel
          key={state!.panel}
          title={panel.title}
          titleRef={focusIn}
          onClose={proceed}
          onAgain={state!.panel === 'contato' ? () => travel('origem', true) : undefined}
        >
          {panel.body}
        </Panel>
      )}
      {map && (
        <StopMap stops={stops} here={place} solved={state?.solved ?? []} titleRef={focusIn} soundOn={soundOn} onSound={() => setSoundOn(sound.current!.toggle())} onGo={travel} onClose={() => openMap(false)} />
      )}

      <Pad ref={pad} hint={state?.hint ?? null} act={state?.act ?? null} press={press} release={release} />
    </main>
  );
}
