import { useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import type { Stop } from '@/content/game';

type TitleRef = Ref<HTMLHeadingElement>;

/** Fala do fim da missão: uma frase, e o resto só para quem pedir. */
export function WonCard({ card, titleRef, onClose, onRoom }: { card: NonNullable<Stop['card']>; titleRef: TitleRef; onClose: () => void; onRoom: (css: number) => void }) {
  const [more, setMore] = useState(false);
  const box = useRef<HTMLElement>(null);
  // A fala fica embaixo: o cenário sobe para o que a pessoa acabou de fazer continuar à vista.
  useLayoutEffect(() => {
    onRoom(box.current!.offsetHeight + 34);
    return () => onRoom(0);
  }, [onRoom]);
  return (
    <section className="p-card p-say" ref={box} aria-labelledby="p-card-title" onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLElement).id === 'p-card-title' && onClose()}>
      <h2 id="p-card-title" ref={titleRef} tabIndex={-1}>
        {card.title}
      </h2>
      {card.badge && <p className="p-badge">{card.badge}</p>}
      <p className="p-text">
        {card.who && <strong>{card.who}: </strong>}
        {card.text}
      </p>
      {more && (
        <ul className="p-tasks">
          {card.tasks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      <div className="p-row">
        <button type="button" className="p-btn p-gold" onClick={onClose}>
          Continuar
        </button>
        <button type="button" className="p-btn" aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? 'Ver menos' : 'Ver mais'}
        </button>
      </div>
    </section>
  );
}

/** Painel do acampamento: grimório, mural ou contato. */
export function Panel({ title, titleRef, onClose, onAgain, children }: { title: string; titleRef: TitleRef; onClose: () => void; onAgain?: () => void; children: ReactNode }) {
  return (
    <section className="p-card p-panel" aria-labelledby="p-card-title">
      <h2 id="p-card-title" ref={titleRef} tabIndex={-1}>
        {title}
      </h2>
      {children}
      <div className="p-row">
        <button type="button" className="p-btn" onClick={onClose}>
          Fechar
        </button>
        {onAgain && (
          <button type="button" className="p-btn" onClick={onAgain}>
            Jogar de novo
          </button>
        )}
      </div>
    </section>
  );
}
