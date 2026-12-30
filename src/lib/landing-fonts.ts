import { Bricolage_Grotesque, Instrument_Sans, Jersey_15 } from 'next/font/google';

const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth', 'opsz'], variable: '--font-display', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--font-text', display: 'swap' });
const pixel = Jersey_15({ subsets: ['latin'], weight: '400', variable: '--font-pixel', display: 'swap', preload: false });

/** Classes do <html> da landing: definem as variáveis das três fontes. */
export const landingFonts = `${display.variable} ${text.variable} ${pixel.variable}`;
