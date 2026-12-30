'use client';

import { useEffect, useRef } from 'react';
import { motionOn, onMotionChange } from '../motion';
import { scenes, type SceneId } from './scenes';
import { Interrupted, Stage } from './stage';

/** Altura do cabeçalho fixo. */
const HEADER = 72;
/** A mesma cena só volta depois deste tempo. */
const REST_MS = 45_000;
/** Pausa depois de a pessoa parar de rolar, para a cena não atropelar a leitura. */
const SETTLE_MS = 450;

/**
 * Visitantes em linha vetorial: entram pelas laterais da página, fazem uma cena ligada à seção, falam
 * e saem. Um de cada vez, quando a seção chega ao meio da tela. Ninguém entra com as animações
 * pausadas, com movimento reduzido ou com a aba escondida.
 */
export function Visitors() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current!;
    const lastRun = new Map<SceneId, number>();
    let running: { id: SceneId; anchor: Element; stop: AbortController; over: Promise<void> } | null = null;
    let rate = 1;
    let settle = 0;

    /** Quanto a âncora está longe do meio da tela; Infinity se não está à vista. */
    const distance = (anchor: Element) => {
      const box = anchor.getBoundingClientRect();
      const middle = box.top + Math.min(box.height, window.innerHeight * 0.5) / 2;
      return middle < HEADER || middle > window.innerHeight * 0.92 ? Infinity : Math.abs(middle - window.innerHeight * 0.45);
    };

    const run = async (id: SceneId) => {
      const scene = scenes.find((item) => item.id === id)!;
      const anchor = document.querySelector(scene.anchor);
      if (!anchor) return;
      running?.stop.abort();
      await running?.over;
      const stop = new AbortController();
      const stage = new Stage(el, stop.signal, () => rate);
      const over = (async () => {
        let hurry = false;
        try {
          await scene.run(stage, anchor);
        } catch (error) {
          if (!(error instanceof Interrupted)) throw error;
          hurry = true;
        } finally {
          await stage.clear(hurry);
          running = null;
        }
      })();
      running = { id, anchor, stop, over };
      lastRun.set(id, performance.now());
      await over;
    };

    const consider = () => {
      if (running && distance(running.anchor) === Infinity) running.stop.abort();
      if (running || !motionOn() || document.hidden) return;
      const [next] = scenes
        .map((scene) => ({ id: scene.id, anchor: document.querySelector(scene.anchor) }))
        .filter(({ id, anchor }) => anchor && distance(anchor) < Infinity && performance.now() - (lastRun.get(id) ?? -Infinity) > REST_MS / rate)
        .sort((a, b) => distance(a.anchor!) - distance(b.anchor!));
      if (next) void run(next.id);
    };

    const later = () => {
      if (running && distance(running.anchor) === Infinity) running.stop.abort();
      window.clearTimeout(settle);
      settle = window.setTimeout(consider, SETTLE_MS);
    };
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      running?.stop.abort();
      later();
    };
    const onHide = () => document.hidden && running?.stop.abort();

    const first = window.setTimeout(consider, 1200);
    const again = window.setInterval(consider, 4000);
    const unwatch = onMotionChange(() => (motionOn() ? later() : running?.stop.abort()));
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onHide);
    if (new URLSearchParams(window.location.search).has('qa'))
      Object.assign(window, {
        __visitors: { play: run, speed: (value: number) => (rate = value), scene: () => running?.id ?? null, ids: scenes.map((scene) => scene.id), stop: () => running?.stop.abort() },
      });
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(settle);
      window.clearInterval(again);
      unwatch();
      window.removeEventListener('scroll', later);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onHide);
      running?.stop.abort();
    };
  }, []);

  return (
    <div ref={layer} className="l-layer" aria-hidden="true">
      <svg width="0" height="0">
        <marker id="l-vertex" viewBox="-2 -2 4 4" markerUnits="userSpaceOnUse" markerWidth="4" markerHeight="4">
          <circle r="1.25" />
        </marker>
      </svg>
    </div>
  );
}
