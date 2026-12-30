import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Jersey_15 } from 'next/font/google';
import { person, siteUrl } from '@/content/profile';
import { jsonLdHtml, personJsonLd } from '@/lib/seo';
import './play.css';

// Layout raiz do jogo e da versão em texto. A landing tem o seu, em (site)/layout.tsx: os dois não dividem CSS
// nem fontes, e ir de um para o outro é uma carga completa da página.
const pixel = Jersey_15({ subsets: ['latin'], weight: '400', variable: '--font-pixel', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--font-text', display: 'swap' });

const title = `A Jornada de ${person.givenName}: a carreira de ${person.name} em um jogo`;
const description = `Um jogo em pixel art, no navegador, que conta a carreira de ${person.name}: cada emprego é uma missão.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: person.name,
  authors: [{ name: person.name, url: siteUrl }],
  alternates: { canonical: '/jogo' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: '/jogo',
    siteName: person.name,
    title,
    description,
    images: [{ url: '/og-jogo.png', width: 1200, height: 630, alt: `${person.name} como um mago em pixel art, no jogo que conta a carreira dele` }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-jogo.png'] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#2b2468', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${pixel.variable} ${text.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(personJsonLd)} />
        {children}
      </body>
    </html>
  );
}
