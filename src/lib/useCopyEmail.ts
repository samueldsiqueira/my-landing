import { useEffect, useRef, useState } from 'react';

/** Tempo que o aviso de e-mail copiado fica na tela. */
const NOTICE_MS = 4000;

/** Copia o e-mail; `count` muda a cada cópia, para o aviso ser anunciado de novo. */
export function useCopyEmail(email: string) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [count, setCount] = useState(0);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setStatus('copied');
      timer.current = window.setTimeout(() => setStatus('idle'), NOTICE_MS);
    } catch {
      setStatus('failed');
    }
    setCount((n) => n + 1);
  };

  return { status, count, copy };
}
