'use client';

import { useCopyEmail } from '@/lib/useCopyEmail';

/** "Copiar e-mail": copia e avisa. Cada cópia gera um texto novo, para leitores de tela anunciarem de novo. */
export function CopyEmail({ email }: { email: string }) {
  const { status, count, copy } = useCopyEmail(email);
  return (
    <p className="p-copy">
      <button type="button" className="p-btn" onClick={copy}>
        Copiar e-mail
      </button>
      <span role="status">
        {status === 'copied' && (count % 2 ? 'E-mail copiado.' : 'E-mail copiado de novo.')}
        {status === 'failed' && 'Não deu para copiar. O endereço está logo acima.'}
      </span>
    </p>
  );
}
