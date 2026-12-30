import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { anchors, captions, stops } from '../../src/content/game';
import { person } from '../../src/content/profile';
import art from '../../src/play/art.json';
import { SONGS, chordAt, pitch, triad } from '../../src/play/music';

// O jogo (/jogo). Com ?qa=1 a página expõe o estado e as ações em __play; play-bot.js joga só com elas.
declare global {
  interface Window {
    __bot?: { log: { mission: Record<string, number>; frames: number[] }; stop: () => void };
  }
}

const bot = join(__dirname, 'play-bot.js');
const missions = stops.filter((s) => s.mission);

const open = async (page: Page, hash = '') => {
  await page.goto(`/jogo?qa=1${hash}`);
  await page.waitForFunction(() => window.__play);
};
const collect = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
};
const card = (page: Page) => page.locator('.p-card');
const stage = (page: Page) => page.locator('.p-stage').getAttribute('data-stage');
const state = (page: Page) => page.evaluate(() => ({ ...window.__play!.game.state, x: window.__play!.game.hero.x }));
/** As animações do cartão terminaram: só depois disso dá para medir onde ele fica. */
const settled = (page: Page, sel = '.p-card') => page.locator(sel).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => {}));
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });

test.describe('jogo: as missões', () => {
  // O robô joga em tempo real: uma fase inteira leva até 20 s.
  test.describe.configure({ timeout: 60_000 });

  for (const { id, card: said, mission } of missions)
    test(`${id}: dá para vencer jogando, e a fala final traz os fatos`, async ({ page }) => {
      const errors = collect(page);
      await open(page, `#${id}`);
      await page.addScriptTag({ path: bot });
      await expect(page.locator('.p-quest')).toContainText(mission!.label, { timeout: 12_000 });
      await expect.poll(() => stage(page), { timeout: 25_000 }).toBe('won');
      const time = await page.evaluate((key) => window.__bot!.log.mission[key], id);
      expect(time, 'segundos que o robô levou').toBeLessThan(25);
      await expect(card(page)).toContainText(said!.title);
      await expect(card(page)).toContainText(said!.text);
      if (said!.badge) await expect(card(page)).toContainText(said!.badge);
      await button(page, 'Ver mais').click();
      await expect(card(page).getByRole('listitem')).toHaveText(said!.tasks);
      await button(page, 'Continuar').click();
      // Depois da vitória a missão não recomeça sozinha, e o caminho está livre.
      await expect.poll(() => stage(page)).toBe('walk');
      expect((await state(page)).solved).toContain(id);
      const x0 = (await state(page)).x;
      await expect.poll(async () => (await state(page)).x, { timeout: 8000 }).toBeGreaterThan(x0 + 120);
      expect(errors).toEqual([]);
    });

  test('pular a fase funciona em todas as missões, e Enter continua', async ({ page }) => {
    await open(page);
    for (const { id, card: said } of missions) {
      if (id !== 'origem') {
        await page.evaluate((to) => window.__play!.game.travel(to), id);
        await expect.poll(async () => [(await state(page)).place, await stage(page)].join(), { timeout: 8000 }).toBe(`${id},walk`);
      }
      await button(page, 'Pular fase').click();
      await expect(page.getByRole('heading', { name: said!.title })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(card(page)).toHaveCount(0);
      expect(await stage(page)).toBe('walk');
      await expect(button(page, 'Pular fase')).toHaveCount(0);
    }
    expect((await state(page)).solved).toEqual(missions.map((m) => m.id));
  });

  test('errar não tira ninguém do jogo: argola perdida volta e chama apagada reacende', async ({ page }) => {
    await open(page, '#educacao');
    // Sem tocar em nada, o mago cai rente ao chão e perde argolas; a missão continua aberta.
    await page.evaluate(() => void window.__play!.input.press('right'));
    await expect.poll(() => stage(page), { timeout: 8000 }).toBe('mission');
    await page.waitForTimeout(6000);
    expect(await stage(page)).toBe('mission');
    await page.addScriptTag({ path: bot });
    await expect.poll(() => stage(page), { timeout: 20_000 }).toBe('won');
  });
});

test.describe('jogo: caminho e mapa', () => {
  test.describe.configure({ timeout: 60_000 });

  test('do campo ao acampamento: legendas, e a fogueira abre o contato', async ({ page }) => {
    const errors = collect(page);
    await open(page, '#pedra-negra');
    // O robô passa correndo: guarda cada legenda que apareceu.
    await page.evaluate(() => {
      const seen = new Set<string>();
      Object.assign(window, { seen });
      new MutationObserver(() => {
        const text = document.querySelector('.p-caption')?.textContent;
        if (text) seen.add(text);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    await page.addScriptTag({ path: bot });
    await expect(card(page)).toContainText('Próxima missão: a sua', { timeout: 25_000 });
    const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]);
    for (const id of ['placa', 'estacao', 'irrigacao', 'colmeia', 'pragas', 'composteira', 'grimorio', 'projetos']) expect(seen, id).toContain(captions[id].title + captions[id].text);
    await expect(card(page).getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', person.whatsapp.href);
    await page.evaluate(() => window.__bot!.stop());
    await button(page, 'Jogar de novo').click();
    await expect.poll(async () => [(await state(page)).place, await stage(page)].join(), { timeout: 8000 }).toBe('origem,walk');
    expect((await state(page)).xp).toBe(0);
    expect(errors).toEqual([]);
  });

  test('o mapa mostra as oito paradas e leva por portal, para a frente e para trás', async ({ page }) => {
    await open(page);
    for (const [to, id] of [['Santuário da Saúde', 'senai'], ['Guilda do Suporte', 'indra'], ['Taverna dos Jogadores', 'origem']] as const) {
      await button(page, 'Mapa').click();
      await expect(card(page).getByRole('listitem')).toHaveCount(stops.length);
      await expect(page.getByRole('heading', { name: 'Para onde?' })).toBeFocused();
      await button(page, new RegExp(to)).click();
      expect(await stage(page)).toBe('travel');
      await expect.poll(async () => [(await state(page)).place, await stage(page)].join(), { timeout: 8000 }).toBe(`${id},walk`);
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
    }
    // A tecla M abre, Esc fecha, e o mundo fica parado enquanto o mapa está aberto.
    await page.keyboard.press('KeyM');
    await expect(page.getByRole('heading', { name: 'Para onde?' })).toBeVisible();
    const { x } = await state(page);
    await page.keyboard.press('ArrowRight', { delay: 300 });
    expect((await state(page)).x).toBe(x);
    await page.keyboard.press('Escape');
    await expect(card(page)).toHaveCount(0);
  });

  test('a trilha só toca com o som ligado, muda com o lugar e fica abafada no mapa', async ({ page, isMobile }) => {
    const errors = collect(page);
    const music = () =>
      page.evaluate(() => {
        const { on, music: m } = window.__play!.game.sound;
        return { on, song: m?.song ?? null };
      });
    // No celular o botão de som fica no mapa; no computador, no topo.
    const toggle = async () => {
      if (!isMobile) return button(page, 'Som').click();
      await button(page, 'Mapa').click();
      await button(page, /Som (des)?ligado/).click();
      await button(page, 'Voltar ao jogo').click();
    };
    const cutoff = () => page.evaluate(() => window.__play!.game.sound.music!.cutoff);
    await open(page);
    expect(await music()).toEqual({ on: false, song: null });
    await toggle();
    await expect.poll(music).toEqual({ on: true, song: 'noite' });
    await expect.poll(cutoff).toBeGreaterThan(6500);
    await button(page, 'Mapa').click();
    await expect.poll(cutoff).toBeLessThan(700);
    await button(page, /Torres de Transmissão/).click();
    await expect.poll(async () => (await music()).song, { timeout: 12_000 }).toBe('rede');
    await toggle();
    expect(await music()).toEqual({ on: false, song: null });
    expect(errors).toEqual([]);
  });

  test('a partitura fecha: oito tempos por compasso e melodia no tom do acorde', () => {
    for (const [id, song] of Object.entries(SONGS)) {
      expect(song.lead.length, id).toBe(song.chords.length);
      expect([song.bass.length, song.drums.length], id).toEqual([8, 8]);
      let inside = 0;
      let strong = 0;
      song.lead.forEach((line, bar) => {
        const notes = line.split(' ');
        expect(notes.length, `${id}, compasso ${bar + 1}`).toBe(8);
        for (const i of [0, 4]) {
          if ('-.'.includes(notes[i])) continue;
          strong++;
          if (triad(chordAt(song, bar, i)).some((n) => (n - pitch(notes[i])) % 12 === 0)) inside++;
        }
      });
      expect(inside / strong, id).toBeGreaterThan(0.85);
    }
  });

  test('âncoras e apelidos antigos abrem no lugar certo', async ({ page }) => {
    for (const hash of ['tim', 'experiencia', 'universidade', 'santuario', 'laboratorio', 'startup', 'tecnologias', 'projects', 'contact']) {
      const to = anchors[hash];
      await page.goto('about:blank');
      await open(page, `#${hash}`);
      expect((await state(page)).place, hash).toBe(to.place);
      if (to.panel) await expect(card(page), hash).toBeVisible();
    }
    for (const hash of ['#%', '#constructor', '#nada']) {
      await page.goto('about:blank');
      await open(page, hash);
      expect((await state(page)).place, hash).toBe('origem');
    }
  });

  test('recarregar volta à parada, com as fases feitas e o XP', async ({ page }) => {
    await open(page, '#tim');
    await button(page, 'Pular fase').click();
    await button(page, 'Continuar').click();
    await page.evaluate(() => window.__play!.game.set({ xp: 240 }));
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem('play'))).toContain('240');
    await page.reload();
    await page.waitForFunction(() => window.__play);
    const s = await state(page);
    expect([s.place, s.xp, s.solved]).toEqual(['tim', 240, ['tim']]);
    await expect(button(page, 'Pular fase')).toHaveCount(0);
  });

  test('grimório, mural e contato se abrem com a tecla de magia', async ({ page }) => {
    await open(page, '#contato');
    await button(page, 'Fechar').click();
    for (const [spot, text] of [['grimorio', 'agentes de Inteligência Artificial'], ['projetos', 'Agente de triagem'], ['contato', person.email]] as const) {
      await page.evaluate((key) => {
        const { game } = window.__play!;
        const { r } = game.place;
        game.hero.x = r.x + (r.marks as { spots: Record<string, number> }).spots[key] - 12;
      }, spot);
      await expect.poll(async () => (await state(page)).act).toBe('Abrir');
      await page.keyboard.press('KeyX');
      await expect(card(page)).toContainText(text);
      await expect(page).toHaveURL(new RegExp(`#${spot}$`));
      await page.keyboard.press('Escape');
      await expect(card(page)).toHaveCount(0);
    }
  });

  test('copiar e-mail avisa na tela', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(page, '#contato');
    await button(page, 'Copiar e-mail').click();
    await expect(page.getByText('E-mail copiado.')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(person.email);
  });
});

test.describe('jogo: comandos e telas', () => {
  test('teclado anda, pula e lança magia; perder o foco solta as teclas', async ({ page }) => {
    await open(page);
    const { x } = await state(page);
    await page.keyboard.down('ArrowRight');
    await expect.poll(async () => (await state(page)).x).toBeGreaterThan(x + 40);
    await page.keyboard.down('Space');
    await expect.poll(() => page.evaluate(() => window.__play!.game.hero.y)).toBeLessThan(-15);
    await page.keyboard.press('KeyX');
    await expect.poll(() => page.evaluate(() => window.__play!.input.used.has('cast'))).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    expect(await page.evaluate(() => window.__play!.input.held.size)).toBe(0);
  });

  test('os botões de toque funcionam, não cobrem o mago, e Magia muda de nome', async ({ page, isMobile }) => {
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
    const { x } = await state(page);
    await right.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true });
    await expect.poll(async () => (await state(page)).x).toBeGreaterThan(x + 30);
    await right.dispatchEvent('pointerup', { pointerId: 1, pointerType: 'touch', isPrimary: true });
    const magic = page.locator('[data-action="cast"]');
    await expect(magic).toHaveText('Magia');
    await page.goto('about:blank');
    await open(page, '#contato');
    await button(page, 'Fechar').click();
    await expect(magic).toHaveText('Abrir');
  });

  for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [844, 390], [1440, 900], [1920, 1080]])
    test(`placar, botões, fala, mapa e painéis cabem em ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page, '#tim');
      await page.evaluate(() => {
        const { game } = window.__play!;
        game.hero.x = game.place.r.arena![0] + 70;
      });
      await expect(page.locator('.p-quest')).toBeVisible();
      await settled(page, '.p-quest');
      const a = (await page.locator('.p-quest').boundingBox())!;
      for (const sel of ['.p-who', '.p-bar nav']) {
        const b = (await page.locator(sel).boundingBox())!;
        expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, `${sel} encosta no placar`).toBe(false);
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width).toBeLessThanOrEqual(w);
      }
      const inside = async (name: string) => {
        await settled(page);
        const go = (await button(page, name).boundingBox())!;
        expect(go.y + go.height, name).toBeLessThanOrEqual(h);
        const c = (await card(page).boundingBox())!;
        expect(Math.min(c.x, c.y), name).toBeGreaterThanOrEqual(0);
        expect(c.x + c.width, name).toBeLessThanOrEqual(w);
      };
      await button(page, 'Pular fase').click();
      await button(page, 'Ver mais').click();
      await inside('Continuar');
      await button(page, 'Continuar').click();
      await button(page, 'Mapa').click();
      await inside('Voltar ao jogo');
      await button(page, 'Voltar ao jogo').click();
      await page.goto('about:blank');
      await open(page, '#grimorio');
      await expect(card(page)).toBeVisible();
      await inside('Fechar');
    });

  test('a fala da vitória não cobre o mago nem o que ele acabou de fazer', async ({ page }) => {
    await open(page, '#origem');
    await button(page, 'Pular fase').click();
    await expect(card(page)).toBeVisible();
    await settled(page);
    await page.waitForTimeout(700);
    const top = (await card(page).boundingBox())!.y;
    const feet = await page.evaluate(() => {
      const { view, hero } = window.__play!.game;
      return ((view.ground + hero.y) / view.h) * document.querySelector('canvas')!.getBoundingClientRect().height;
    });
    expect(feet).toBeLessThanOrEqual(top + 2);
  });

  test('movimento reduzido, pelo sistema ou pela escolha da página inicial', async ({ browser }) => {
    for (const how of ['sistema', 'escolha'] as const) {
      const context = await browser.newContext({ reducedMotion: how === 'sistema' ? 'reduce' : 'no-preference' });
      const page = await context.newPage();
      if (how === 'escolha') await page.addInitScript(() => localStorage.setItem('stage:motion', 'reduced'));
      await open(page);
      await expect(page.locator('.p-stage')).toHaveAttribute('data-motion', 'reduced');
      expect(await page.evaluate(() => window.__play!.game.reduced)).toBe(true);
      await page.evaluate(() => window.__play!.input.press('right'));
      await expect.poll(async () => (await state(page)).x).toBeGreaterThan(260);
      await context.close();
    }
  });

  test('a primeira carga da arte é leve e o começo não espera o resto', async ({ page }) => {
    let bytes = 0;
    let ready = false;
    page.on('response', async (r) => {
      if (!r.url().includes('/play/') || ready) return;
      bytes += Number(r.headers()['content-length'] ?? 0);
    });
    await open(page);
    ready = true;
    expect(bytes).toBeGreaterThan(50_000);
    expect(bytes).toBeLessThan(400_000);
  });

  test('com a internet lenta, a arte chega fora de ordem e o jogo continua andando', async ({ page }) => {
    const errors = collect(page);
    // As nuvens e os morros da hora do lugar vizinho chegam bem depois do céu.
    let own: string[] = [];
    await page.route(/\/play\/(cloud\d|hill)-/, async (route) => {
      if (!own.some((t) => route.request().url().includes(`-${t}.png`))) await new Promise((r) => setTimeout(r, 2500));
      await route.continue();
    });
    for (const id of ['pedra-negra', 'senai']) {
      const r = art.regions.find((q) => q.id === id)!;
      own = [...r.midTimes, ...r.sky.map(([, t]) => String(t))];
      await page.goto('about:blank');
      await open(page, `#${id}`);
      expect((await state(page)).place).toBe(id);
      const { x } = await state(page);
      await page.evaluate(() => window.__play!.input.press('right'));
      await expect.poll(async () => (await state(page)).x, { timeout: 10_000 }).toBeGreaterThan(x + 250);
    }
    expect(errors).toEqual([]);
  });

  test('sem falhas de acessibilidade no jogo, no mapa, na fala e nos painéis', async ({ page }) => {
    const check = async (where: string) => expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${where}: ${v.id}`)).toEqual([]);
    await open(page);
    await check('jogo');
    await button(page, 'Mapa').click();
    await settled(page);
    await check('mapa');
    await button(page, 'Voltar ao jogo').click();
    await button(page, 'Pular fase').click();
    await button(page, 'Ver mais').click();
    await settled(page);
    await check('fala');
    for (const panel of ['grimorio', 'projetos', 'contato']) {
      await page.goto('about:blank');
      await open(page, `#${panel}`);
      await expect(card(page)).toBeVisible();
      await settled(page);
      await check(panel);
    }
  });
});
