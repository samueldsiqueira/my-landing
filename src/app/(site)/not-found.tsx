import type { Metadata } from 'next';
import '@/components/landing/landing.css';

export const metadata: Metadata = { title: 'Página não encontrada', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="l-page">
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
  );
}
