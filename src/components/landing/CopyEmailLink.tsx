'use client';

import { useCopyEmail } from '@/lib/useCopyEmail';

export function CopyEmailLink({ email }: { email: string }) {
  const { status, count, copy } = useCopyEmail(email);
  return (
    <>
      <button type="button" className="l-textbutton" data-js-only onClick={copy}>
        Copiar e-mail
      </button>
      <span className="l-copystatus" role="status">
        {status === 'copied' && (count % 2 ? 'E-mail copiado.' : 'E-mail copiado novamente.')}
        {status === 'failed' && 'Não deu para copiar. Selecione o endereço ao lado.'}
      </span>
    </>
  );
}
