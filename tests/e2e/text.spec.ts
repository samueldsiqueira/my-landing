import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { captions, stops } from '../../src/content/game';
import { startup } from '../../src/content/landing';
import { about, contact, education, jobs, person, skillGroups } from '../../src/content/profile';

const plain = (html: string) =>
  html
    .replace(/<!-- -->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&');

test.describe('versão em texto', () => {
  test('todo o conteúdo e os links chegam prontos do servidor', async ({ request }) => {
    const html = await (await request.get('/jogo/texto')).text();
    const text = plain(html);
    const all = [
      person.name, person.summary, ...person.roles, contact.title, contact.lead, person.whatsapp.display, person.email,
      ...about.flatMap((a) => [a.title, a.text]),
      ...skillGroups.flatMap((g) => [g.label, ...g.items.map((s) => s.name)]),
      ...jobs.flatMap((j) => [j.company, j.title, ...j.description]),
      ...education.flatMap((e) => [e.institution, e.course]),
      startup.name, startup.text, ...startup.projects.map((p) => `${p.name}: ${p.text}`),
      ...stops.filter((s) => ['origem', 'faculdade', 'educacao'].includes(s.id)).flatMap((s) => s.card!.tasks),
    ];
    for (const value of all) expect(text, value).toContain(value);
    for (const href of [person.linkedin, person.github, person.whatsapp.href, `mailto:${person.email}`, '/jogo', '/']) expect(html, href).toContain(`href="${href}"`);
    // A ordem é a da história: Indra, universidade, TIM e SENAI.
    const at = jobs.map((j) => html.indexOf(`<article id="${j.id}"`));
    expect(at[2]).toBeLessThan(at[1]);
    expect(at[1]).toBeLessThan(at[0]);
  });

  test('endereços antigos levam a ela, e a prévia leva ao jogo', async ({ page }) => {
    for (const [from, to] of [['/?modo=leitura', '/jogo/texto'], ['/jogo?modo=leitura', '/jogo/texto'], ['/jogo/previa', '/jogo']]) {
      await page.goto(from);
      expect(new URL(page.url()).pathname, from).toBe(to);
    }
  });

  test('sem JavaScript: o jogo aponta para ela, e ela se lê inteira', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/jogo');
    await page.getByRole('link', { name: 'Leia a versão em texto' }).click();
    await expect(page.locator('h1')).toHaveText(person.name);
    await expect(page.locator('#contato')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight * 2)).toBe(true);
    await context.close();
  });

  test('cabe na largura da tela, sem falhas de acessibilidade', async ({ page }) => {
    await page.goto('/jogo/texto');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  });
});

test('o jogo só diz o que está em profile, journey e landing', () => {
  const said = JSON.stringify([stops, captions]);
  // Dito pelo Samuel: a Kenzie não entra, e da Pedra Negra só os temas que ele citou.
  expect(said).not.toMatch(/kenzie/i);
  // O trabalho atual fica no presente: um "em 2026" solto envelhece na virada do ano.
  expect(said).not.toMatch(/\bem 20\d\d\b/i);
  const [senai, tim, indra] = jobs;
  const card = (id: string) => stops.find((s) => s.id === id)!.card!;
  expect(card('indra').text).toBe('suporte de dez/2014 a jul/2022, para usuários no Brasil, na América Latina, nos EUA e na Europa.');
  expect([card('indra').who, card('tim').who, card('senai').who]).toEqual([indra.company, tim.company, senai.company]);
  expect(card('faculdade').who).toBe(education[0].institution);
  expect(card('tim').text).toContain('estágio em desenvolvimento de software, de nov/2022 a nov/2024');
  expect(card('senai').text).toContain(`${senai.title} desde nov/2024`);
  // O selo de emprego atual é do SENAI, e só dele.
  expect(stops.filter((s) => s.card?.badge).map((s) => s.card!.who)).toEqual([senai.company, senai.company]);
  expect(stops.map((s) => s.id)).toEqual(['origem', 'indra', 'faculdade', 'tim', 'senai', 'educacao', 'pedra-negra', 'contato']);
});
