import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// A prévia do jogo novo (/jogo/previa). Com ?qa=1 a página expõe o estado e as ações em __play.
const open = async (page: Page) => {
  await page.goto('/jogo/previa?qa=1');
  await page.waitForFunction(() => window.__play);
};
/** O cartão sobe em 0,3 s; só depois disso dá para medir onde ele fica. */
const settled = (page: Page) => page.locator('.p-card').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => {}));
const stage = (page: Page) => page.locator('.p-stage').getAttribute('data-stage');

/** Joga a missão só com as ações de uma pessoa: andar, pular e lançar magia. */
const playMission = (page: Page) =>
  page.evaluate(() => {
    const { game: g, input: i } = window.__play!;
    const set = (a: 'left' | 'right' | 'cast' | 'jump', on: boolean) => (on ? i.held.has(a) || i.press(a) : i.release(a));
    const loop = (now: number) => {
      const h = g.hero;
      const s = g.state.stage;
      if (s !== 'walk' && s !== 'mission') return i.clear();
      const near = g.tickets.filter((t) => t.ready).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
      const d = near ? near.x - h.x : 1010 - h.x;
      const dir = s === 'walk' ? 1 : near ? (Math.abs(d) < 42 ? -Math.sign(d) : Math.abs(d) > 150 ? Math.sign(d) : 0) : Math.abs(d) > 30 ? Math.sign(d) : 0;
      set('right', dir > 0);
      set('left', dir < 0);
      set('cast', !!near && Math.floor(now / 190) % 2 === 0);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

test.describe('prévia do jogo novo', () => {
  test('dá para vencer a missão jogando, e a fala final traz só os fatos da Indra', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await open(page);
    await playMission(page);
    await expect.poll(() => stage(page), { timeout: 25_000 }).toBe('won');
    const card = page.locator('.p-card');
    await expect(card).toContainText('Missão cumprida');
    await expect(card).toContainText('Indra: suporte de dez/2014 a jul/2022, para usuários no Brasil, na América Latina, nos EUA e na Europa.');
    await card.getByRole('button', { name: 'Ver mais' }).click();
    await expect(card.getByRole('listitem')).toHaveCount(4);
    // Nenhum chamado fica congelado na praça depois da vitória.
    expect(await page.evaluate(() => window.__play!.game.tickets.length)).toBe(0);
    await card.getByRole('button', { name: 'Continuar' }).click();
    await expect.poll(() => stage(page)).toBe('after');
    await page.evaluate(() => window.__play!.input.press('right'));
    await expect.poll(() => stage(page), { timeout: 12_000 }).toBe('end');
    await page.locator('.p-card').getByRole('button', { name: 'Jogar de novo' }).click();
    await expect.poll(() => stage(page)).toBe('walk');
    expect(errors).toEqual([]);
  });

  test('pular a fase leva direto à fala final, e Enter continua', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Pular fase' }).click();
    await expect(page.getByRole('heading', { name: 'Missão cumprida' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.p-card')).toHaveCount(0);
    expect(await stage(page)).toBe('after');
  });

  test('teclado anda, pula e lança magia; perder o foco solta as teclas', async ({ page }) => {
    await open(page);
    const x0 = await page.evaluate(() => window.__play!.game.hero.x);
    await page.keyboard.down('ArrowRight');
    await expect.poll(() => page.evaluate(() => window.__play!.game.hero.x)).toBeGreaterThan(x0 + 40);
    await page.keyboard.down('Space');
    await expect.poll(() => page.evaluate(() => window.__play!.game.hero.y)).toBeLessThan(-15);
    await page.keyboard.press('KeyX');
    await expect.poll(() => page.evaluate(() => window.__play!.input.used.has('cast'))).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    expect(await page.evaluate(() => window.__play!.input.held.size)).toBe(0);
  });

  test('os botões de toque funcionam e não cobrem o mago', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'só em tela de toque');
    await open(page);
    const right = page.locator('[data-action="right"]');
    const box = (await right.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(56);
    const feet = await page.evaluate(() => {
      const { view } = window.__play!.game;
      return (view.ground / view.h) * document.querySelector('canvas')!.getBoundingClientRect().height;
    });
    expect(feet).toBeLessThanOrEqual(box.y + 16);
    const x0 = await page.evaluate(() => window.__play!.game.hero.x);
    await right.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true });
    await expect.poll(() => page.evaluate(() => window.__play!.game.hero.x)).toBeGreaterThan(x0 + 30);
  });

  for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [844, 390], [1440, 900]])
    test(`placar, botões e fala cabem em ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page);
      await page.evaluate(() => void (window.__play!.game.hero.x = 1010));
      const quest = page.locator('.p-quest');
      await expect(quest).toBeVisible();
      await quest.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => {}));
      const a = (await quest.boundingBox())!;
      for (const sel of ['.p-who', '.p-bar nav']) {
        const b = (await page.locator(sel).boundingBox())!;
        expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, `${sel} encosta no placar`).toBe(false);
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width).toBeLessThanOrEqual(w);
      }
      await page.getByRole('button', { name: 'Pular fase' }).click();
      await page.getByRole('button', { name: 'Ver mais' }).click();
      await settled(page);
      const go = (await page.getByRole('button', { name: 'Continuar' }).boundingBox())!;
      expect(go.y + go.height).toBeLessThanOrEqual(h);
    });

  test('com movimento reduzido o jogo continua jogável', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await open(page);
    await page.evaluate(() => window.__play!.input.press('right'));
    await expect.poll(() => page.evaluate(() => window.__play!.game.hero.x)).toBeGreaterThan(260);
    await context.close();
  });

  test('fora do Google e sem falhas de acessibilidade', async ({ page }) => {
    await open(page);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    const check = async () => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await check();
    await page.getByRole('button', { name: 'Pular fase' }).click();
    await page.getByRole('button', { name: 'Ver mais' }).click();
    await settled(page);
    await check();
  });
});
