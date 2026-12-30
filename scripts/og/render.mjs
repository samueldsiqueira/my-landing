// Gera as imagens de compartilhamento (1200×630): public/og.png, da landing, e public/og-jogo.png,
// uma captura do jogo no meio da missão da Indra. Requer o site rodando (npm run build && npx next start -p 3000).
//   node scripts/og/render.mjs [http://localhost:3000] [og.png|og-jogo.png]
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
    path: '/jogo?qa=1#indra',
    motion: 'no-preference',
    // Sem os comandos: o mago em ação e o título.
    css: `.p-stage > :not(canvas, .og-title) { display: none !important; }
      .og-title { position: absolute; top: 40px; left: 48px; z-index: 9; padding: 18px 26px 22px; background: #1b0f33; color: #fff; font: 76px/0.92 var(--font-pixel); }
      .og-title span { display: block; margin-top: 12px; color: #ffd75e; font-size: 34px; }`,
    // O robô dos testes joga até haver bastante coisa na tela; aí o mundo para.
    async before(page) {
      await page.waitForFunction(() => window.__play);
      await page.addScriptTag({ path: fileURLToPath(new URL('../../tests/e2e/play-bot.js', import.meta.url)) });
      await page.waitForFunction(() => window.__play.game.state.done >= 3 && window.__play.game.hero.x > window.__play.game.place.r.arena[0] + 150, null, { timeout: 20_000 });
      await page.evaluate(() => {
        window.__bot.stop();
        window.__play.game.pause(true);
        const title = document.createElement('p');
        title.className = 'og-title';
        title.innerHTML = 'A Jornada<br>de Samuel<span>Cada emprego é uma missão</span>';
        document.querySelector('.p-stage').append(title);
      });
    },
  },
];

const browser = await chromium.launch();
for (const { file, path, css, motion = 'reduce', before } of pages) {
  if (process.argv[3] && process.argv[3] !== file) continue;
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: motion });
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: css });
  await page.evaluate(() => document.fonts.ready);
  await before?.(page);
  await page.waitForTimeout(300);
  const out = fileURLToPath(new URL(`../../public/${file}`, import.meta.url));
  await page.screenshot({ path: out });
  await page.close();
  console.log(`gerado ${out}`);
}
await browser.close();
