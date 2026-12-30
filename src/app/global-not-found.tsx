import type { Metadata } from 'next';
import { landingFonts } from '@/lib/landing-fonts';
import './(site)/site.css';
import '@/components/landing/landing.css';

// Com dois layouts raiz não há um layout comum para o 404, então ele é um documento completo.
export const metadata: Metadata = { title: 'Página não encontrada', robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className={landingFonts}>
      <body>
        <div className="l-root">
          <div className="l-nebula" aria-hidden="true" />
          <main className="l-section l-lost">
            <h1>Esta página não existe.</h1>
            <p>O endereço pode ter mudado ou ter sido digitado errado.</p>
            <p className="l-actions">
              <a className="l-outline" href="/">
                Ir para o início
              </a>
              <a className="l-outline" href="/jogo">
                Jogar minha história
              </a>
            </p>
          </main>
        </div>
      </body>
    </html>
  );
}
