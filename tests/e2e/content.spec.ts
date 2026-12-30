import { expect, test } from '@playwright/test';

test.describe('o que vai para o público', () => {
  test('metadados, Open Graph e dados estruturados', async ({ request }) => {
    for (const route of ['/jogo', '/jogo/texto']) {
      const html = await (await request.get(route)).text();
      expect(html, route).toContain('<html lang="pt-BR"');
      expect(html, route).toMatch(/<meta name="description" content="[^"]+"/);
      expect(html, route).toMatch(/<meta property="og:image" content="[^"]+\/og-jogo\.png"/);
      expect(html, route).toMatch(new RegExp(`<link rel="canonical" href="[^"]+${route}"`));
      expect(html, route).toContain('"@type":"Person"');
      expect(html, route).not.toContain('noindex');
    }
    expect((await request.get('/og-jogo.png')).ok()).toBe(true);
  });

  test('nenhum token ou chamada à API da Vercel no JavaScript público', async ({ page, request }) => {
    const scripts = new Set<string>();
    page.on('response', (response) => {
      if (response.url().includes('/_next/static/') && response.url().endsWith('.js')) scripts.add(response.url());
    });
    for (const route of ['/', '/jogo', '/jogo/texto']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
    }
    expect(scripts.size).toBeGreaterThan(0);
    for (const url of scripts) {
      const body = await (await request.get(url)).text();
      expect(body, url).not.toContain('api.vercel.com');
      expect(body, url).not.toContain('VERCEL_API_TOKEN');
      expect(body, url).not.toContain('NEXT_PUBLIC_VERCEL_TOKEN');
    }
  });

  test('a foto original não é publicada: só o recorte tratado da landing', async ({ request }) => {
    expect((await request.get('/landing/samuel.webp')).ok()).toBe(true);
    expect((await request.get('/samuel.jpg')).status()).toBe(404);
    expect((await request.get('/play/hero.png')).ok()).toBe(true);
    expect((await request.get('/img/samuel-halftone.png')).status()).toBe(404);
    expect((await request.get('/profile_picture.jpg')).status()).toBe(404);
  });
});
