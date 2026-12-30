import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans } from 'next/font/google';
import { bootScript } from '@/lib/boot';
import { jsonLdHtml, personJsonLd } from '@/lib/seo';
import { person, siteUrl } from '@/content/profile';
import './globals.css';

// Layout raiz do jogo. A landing tem o seu, em (site)/layout.tsx: os dois não dividem CSS, fontes
// nem o script de boot, e ir de um para o outro é uma carga completa da página.
const pixel = Pixelify_Sans({
  subsets: ['latin'],
  variable: '--font-pixel',
  display: 'swap',
});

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
    images: [{ url: '/og-jogo.png', width: 1200, height: 630, alt: `Tela de título do jogo: ${person.name} como um mago em pixel art` }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-jogo.png'] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#120d26',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    // O script de boot ajusta atributos data-* do <html> antes da hidratação.
    <html lang="pt-BR" className={pixel.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(personJsonLd)} />
        {children}
      </body>
    </html>
  );
}
