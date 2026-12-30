import { Bricolage_Grotesque, Instrument_Sans, Pixelify_Sans } from 'next/font/google';

const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth', 'opsz'], variable: '--font-display', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--font-text', display: 'swap' });
const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--font-pixel', display: 'swap', preload: false });

/** Classes do <html> da landing: definem as variáveis das três fontes. */
export const landingFonts = `${display.variable} ${text.variable} ${pixel.variable}`;
