// Gera as imagens de compartilhamento (1200×630): public/og.png, da landing, e public/og-jogo.png,
// uma captura da tela de título do jogo. Requer o site rodando (npm run build && npx next start -p 3000).
//   node scripts/og/render.mjs [http://localhost:3000]
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:3000';
const pages = [
  {
    file: 'og.png',
    path: '/',
    // Só a abertura: título, nome e retrato, com o texto maior que na página.
    css: `.l-top nav, .l-top-play, .l-top-whats, .l-actions, .l-layer, .l-canvas, .l-ridge { display: none !important; }
      .l-hero { grid-template-columns: 1fr 400px !important; min-height: 554px !important; padding-top: 0 !important; }
      .l-hero h1 { font-size: 88px !important; }
      .l-hero-text { padding-bottom: 40px !important; }
      .l-lead { font-size: 22px !important; text-wrap: balance; }
      .l-name { font-size: 24px; }`,
  },
  {
    file: 'og-jogo.png',
    path: '/jogo?qa=1',
    // Sem os comandos: o cenário, o herói e a janela de título.
    css: '.g-tools, .g-map, .g-steps, .g-bar, .g-hint, .skip-link { display: none !important; }',
  },
];

const browser = await chromium.launch();
for (const { file, path, css } of pages) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: css });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const out = fileURLToPath(new URL(`../../public/${file}`, import.meta.url));
  await page.screenshot({ path: out });
  await page.close();
  console.log(`gerado ${out}`);
}
await browser.close();
