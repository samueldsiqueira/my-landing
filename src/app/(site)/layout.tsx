import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans, Pixelify_Sans } from 'next/font/google';
import { landingBootScript } from '@/lib/landing-boot';
import { jsonLdHtml, personJsonLd, servicesJsonLd } from '@/lib/seo';
import { person, siteUrl } from '@/content/profile';
import './site.css';

// Layout raiz da landing. O jogo tem o seu, em (jogo)/layout.tsx.
const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth', 'opsz'], variable: '--font-display', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--font-text', display: 'swap' });
const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--font-pixel', display: 'swap', preload: false });

const title = `${person.name}: automação, integração de sistemas, sites e agentes de IA`;
const description =
  'Desenvolvedor e Analista de Sistemas. Crio automações de processos, integrações entre sistemas, sites e sistemas web e agentes de IA. Fale comigo no WhatsApp.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: person.name,
  authors: [{ name: person.name, url: siteUrl }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    locale: 'pt_BR',
    url: '/',
    siteName: person.name,
    title,
    description,
    firstName: person.givenName,
    lastName: person.familyName,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: `${person.name}: automação, integração, sites e agentes de IA` }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#150f2e', colorScheme: 'dark', width: 'device-width', initialScale: 1 };

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    // O script de boot define data-motion no <html> antes da hidratação.
    <html lang="pt-BR" className={`${display.variable} ${text.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: landingBootScript }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml([personJsonLd, ...servicesJsonLd])} />
        {children}
      </body>
    </html>
  );
}
