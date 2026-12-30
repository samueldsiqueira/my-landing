import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Jersey_15 } from 'next/font/google';
import { person, siteUrl } from '@/content/profile';
import './play.css';

// Layout raiz do jogo novo, enquanto ele é uma prova em /jogo/previa. Não carrega nada do jogo atual.
const pixel = Jersey_15({ subsets: ['latin'], weight: '400', variable: '--font-pixel', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--font-text', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `Prévia do jogo de ${person.name}`,
  description: 'Primeira fase do jogo novo, para testar antes de publicar.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#2b2468', colorScheme: 'dark', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${pixel.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
