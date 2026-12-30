'use client';

import { useEffect } from 'react';
import { DITHER_FULL, dither, motionOn, onMotionChange } from './motion';

interface Guest {
  /** Arquivo em public/game. */
  src: string;
  /** Tamanho de um quadro, em pixels da arte. */
  w: number;
  h: number;
  frames: number;
  cycle: number;
  /** O mago vem com o portal atrás. */
  portal?: boolean;
}

const guests: Guest[] = [
  { src: 'slime', w: 16, h: 14, frames: 2, cycle: 900 },
  { src: 'owl', w: 14, h: 16, frames: 2, cycle: 2400 },
  { src: 'robot', w: 32, h: 38, frames: 2, cycle: 1200 },
  { src: 'orb', w: 20, h: 20, frames: 2, cycle: 1000 },
  { src: 'fire', w: 26, h: 26, frames: 3, cycle: 600 },
  { src: 'headset', w: 24, h: 16, frames: 2, cycle: 1000 },
  { src: 'grimoire', w: 84, h: 76, frames: 1, cycle: 1000 },
  { src: 'xp', w: 9, h: 9, frames: 1, cycle: 1000 },
  { src: 'hero', w: 40, h: 54, frames: 8, cycle: 1200, portal: true },
];

/** Altura do cabeçalho fixo: quem está atrás dele não conta como visível. */
const HEADER = 72;

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** Maior ampliação inteira (2× a 4×) em que o personagem cabe no lugar; 0 se não cabe. */
const scaleFor = (guest: Guest, box: DOMRect) => {
  const width = guest.portal ? guest.w + 14 : guest.w;
  const fit = Math.floor(Math.min(box.width / width, box.height / guest.h));
  return fit < 2 ? 0 : Math.min(4, fit);
};

const strip = (className: string, src: string, frames: number, cycle: number) => {
  const box = document.createElement('span');
  box.className = className;
  const art = document.createElement('span');
  art.className = 'l-strip';
  art.style.backgroundImage = `url(/game/${src}.png)`;
  art.style.width = `${frames * 100}%`;
  if (frames > 1) art.style.animation = `l-frames ${cycle}ms steps(${frames}) infinite`;
  box.append(art);
  return box;
};

const draw = (guest: Guest, scale: number) => {
  const el = document.createElement('span');
  el.className = 'l-guest';
  el.dataset.guest = guest.src;
  el.style.setProperty('--cell', `${scale}px`);
  el.style.width = `${(guest.portal ? guest.w + 14 : guest.w) * scale}px`;
  el.style.height = `${guest.h * scale}px`;
  if (guest.portal) {
    el.append(strip('l-guest-portal', 'portal', 3, 360));
    const hero = strip('l-guest-hero', guest.src, guest.frames, 0);
    (hero.firstElementChild as HTMLElement).style.animation = `l-idle ${guest.cycle}ms steps(2) infinite`;
    el.append(hero);
  } else {
    el.append(strip('l-guest-art', guest.src, guest.frames, guest.cycle));
  }
  return el;
};

/**
 * A pixel art que aparece e some pela página. Sorteia um lugar reservado (Spot) que esteja na tela e
 * um personagem que caiba nele; ele se monta em pixels, fica alguns segundos e se desfaz. Chegar a uma
 * seção chama um na hora; parado nela, outros vêm de tempos em tempos. No máximo dois por vez (um em
 * tela estreita), nenhum com a aba escondida ou as animações pausadas.
 */
export function PixelGuests() {
  useEffect(() => {
    const live = new Map<Element, () => void>();
    let timer = 0;
    let lastGuest = '';
    let lastSpot: Element | null = null;

    const inView = (spot: Element) => {
      const box = spot.getBoundingClientRect();
      return box.width > 0 && box.top >= HEADER && box.bottom <= window.innerHeight;
    };

    const show = (wanted?: Element) => {
      // Quem ficou para trás na rolagem libera a vez.
      for (const [spot, remove] of live) if (!inView(spot)) remove();
      const limit = window.matchMedia('(min-width: 760px)').matches ? 2 : 1;
      if (document.hidden || !motionOn() || live.size >= limit) return;
      const open = [...document.querySelectorAll('[data-spot]')].filter((spot) => !live.has(spot) && inView(spot));
      const spot = wanted && open.includes(wanted) ? wanted : pick(open.length > 1 ? open.filter((item) => item !== lastSpot) : open);
      if (!spot) return;
      const box = spot.getBoundingClientRect();
      const guest = pick(guests.filter((item) => item.src !== lastGuest && scaleFor(item, box)));
      if (!guest) return;
      lastGuest = guest.src;
      lastSpot = spot;

      const el = draw(guest, scaleFor(guest, box));
      // Em lugares largos, não aparece sempre no mesmo ponto.
      el.style.left = `${Math.floor(Math.random() * (box.width - parseFloat(el.style.width)))}px`;
      const paint = (step: number) => (el.dataset.dither = String(step));
      const leave = () => {
        el.remove();
        live.delete(spot);
      };
      let stay = 0;
      let cancel = dither(0, DITHER_FULL, paint, () => {
        stay = window.setTimeout(() => (cancel = dither(DITHER_FULL, 0, paint, leave)), between(4000, 7000));
      });
      live.set(spot, () => {
        window.clearTimeout(stay);
        cancel();
        leave();
      });
      spot.append(el);
    };

    const next = (ms: number) => {
      timer = window.setTimeout(() => {
        show();
        next(between(2500, 5000));
      }, ms);
    };
    const clear = () => [...live.values()].forEach((remove) => remove());

    // Um lugar que acabou de entrar inteiro na tela: a pessoa acabou de chegar a essa seção.
    const arrivals = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && show(entry.target)),
      { threshold: 1, rootMargin: `-${HEADER}px 0px 0px` },
    );
    document.querySelectorAll('[data-spot]').forEach((spot) => arrivals.observe(spot));

    next(800);
    const unwatch = onMotionChange(() => !motionOn() && clear());
    // Mudou a largura (girar o tablet, por exemplo): os lugares mudam de tamanho com alguém dentro.
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) clear();
      width = window.innerWidth;
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(timer);
      arrivals.disconnect();
      unwatch();
      window.removeEventListener('resize', onResize);
      clear();
    };
  }, []);

  return null;
}
