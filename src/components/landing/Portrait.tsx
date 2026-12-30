'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { person } from '@/content/profile';
import { DITHER_FULL, dither, useMotion } from './motion';

const PHOTO_MS = 10_000;
const MAGE_MS = 3_000;

/** A foto do Samuel; de tempos em tempos ela se desfaz em pixels, vira o mago do jogo e volta. */
export function Portrait() {
  const motion = useMotion();
  const [step, setStep] = useState(DITHER_FULL);

  useEffect(() => {
    if (!motion) return;
    let cancel = () => {};
    let timer = 0;
    const wait = (toMage: boolean) => {
      timer = window.setTimeout(
        () => {
          // Aba escondida: a foto espera, para a troca não acontecer sem ninguém ver.
          if (document.hidden && toMage) return wait(true);
          cancel = dither(toMage ? DITHER_FULL : 0, toMage ? 0 : DITHER_FULL, setStep, () => wait(!toMage));
        },
        toMage ? PHOTO_MS : MAGE_MS,
      );
    };
    wait(true);
    return () => {
      window.clearTimeout(timer);
      cancel();
      setStep(DITHER_FULL);
    };
  }, [motion]);

  return (
    <div className="l-portrait" data-portrait={step === DITHER_FULL ? 'photo' : step === 0 ? 'mage' : 'between'}>
      <span className="l-mage" aria-hidden="true" data-dither={DITHER_FULL - step} />
      <span className="l-photo" data-dither={step}>
        <Image src="/landing/samuel.webp" width={640} height={729} alt={`${person.name}, sorrindo, de óculos`} priority sizes="(min-width: 760px) 32vw, 80vw" />
      </span>
    </div>
  );
}
