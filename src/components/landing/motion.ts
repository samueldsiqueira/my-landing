import { useSyncExternalStore } from 'react';

// data-motion no <html> (definido por src/lib/landing-boot.ts) é um estado externo: o React só observa.
const root = () => document.documentElement;
export const motionOn = () => root().dataset.motion === 'full';

export const onMotionChange = (listener: () => void) => {
  const observer = new MutationObserver(listener);
  observer.observe(root(), { attributes: true, attributeFilter: ['data-motion'] });
  return () => observer.disconnect();
};

export const useMotion = () => useSyncExternalStore(onMotionChange, motionOn, () => true);

/** Mesma chave do jogo: pausar aqui também vale lá, e vice-versa. */
export const setMotion = (on: boolean) => {
  const value = on ? 'full' : 'reduced';
  root().dataset.motion = value;
  try {
    localStorage.setItem('stage:motion', value);
  } catch {
    // Sem armazenamento: vale só para esta visita.
  }
};

/** Passos do pontilhado (dither.css): 0 = invisível, 8 = inteiro. */
export const DITHER_FULL = 8;
const STEP_MS = 70;

/** Monta (to = 8) ou desfaz (to = 0) em pixels. `paint` recebe cada passo; retorna como cancelar. */
export const dither = (from: number, to: number, paint: (step: number) => void, done?: () => void) => {
  let step = from;
  paint(step);
  const timer = window.setInterval(() => {
    step += Math.sign(to - step);
    paint(step);
    if (step === to) {
      window.clearInterval(timer);
      done?.();
    }
  }, STEP_MS);
  return () => window.clearInterval(timer);
};
