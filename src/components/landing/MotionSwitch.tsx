'use client';

import { setMotion, useMotion } from './motion';

export function MotionSwitch() {
  const on = useMotion();
  return (
    <button type="button" className="l-textbutton" data-js-only onClick={() => setMotion(!on)}>
      {on ? 'Pausar animações' : 'Retomar animações'}
    </button>
  );
}
