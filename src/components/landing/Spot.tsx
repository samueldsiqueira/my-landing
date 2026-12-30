/** Lugar reservado, em área vazia, onde um personagem pode aparecer (PixelGuests). */
export const Spot = ({ className = '' }: { className?: string }) => (
  <span className={`l-spot ${className}`.trim()} data-spot="" aria-hidden="true" />
);
