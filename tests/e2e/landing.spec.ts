import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { afterPath, contactLanding, hero, path, startup } from '../../src/content/landing';
import { education, jobs, person, skillGroups } from '../../src/content/profile';
import { channels } from '../../src/content/channels';
import { services, whatsappLink } from '../../src/content/services';

const visibleProjects = (page: Page) => page.locator('.l-projects li:visible');

test.describe('landing: conteúdo', () => {
  test('oferta, serviços, experiência, startup e contato chegam no HTML do servidor', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const text = html
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/&#x27;|&#39;/g, "'");
    const expected = [
      hero.title,
      hero.lead,
      ...services.flatMap((service) => [service.name, service.result, (html.includes('id="projetos"') && service.proofWithProjects) || service.proof, ...service.tools]),
      ...path.flatMap((step) => [step.role, step.text]),
      ...jobs.map((job) => job.company),
      ...education.map((item) => item.institution),
      ...skillGroups.flatMap((group) => group.items.map((item) => item.name)),
      startup.name,
      startup.text,
      ...startup.projects.flatMap((p) => [p.name, p.text]),
      afterPath,
      contactLanding.title,
      person.whatsapp.display,
      person.email,
    ];
    for (const value of expected) expect(text, value).toContain(value);
  });

  test('cada serviço abre o WhatsApp certo com a mensagem escrita', async ({ page }) => {
    await page.goto('/');
    for (const service of services) {
      const link = page.getByRole('link', { name: service.ask });
      await expect(link).toHaveAttribute('href', whatsappLink(service.message));
      await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/5522992335107\?text=/);
    }
    // Na abertura, depois da experiência e no contato.
    await expect(page.getByRole('link', { name: 'Falar no WhatsApp' })).toHaveCount(3);
  });

  test('todo link de WhatsApp, e-mail, LinkedIn e GitHub tem ícone, e o nome continua escrito', async ({ page }) => {
    await page.goto('/');
    const site = 'a[href*="wa.me"], a[href^="mailto:"], a[href*="linkedin.com"], a[href*="github.com"]';
    const withIcon = async (el: Locator) => {
      await expect(el.locator('svg[aria-hidden="true"]')).toHaveCount(1);
      const box = (await el.locator('svg').boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(16);
    };
    // Fora do rodapé, o ícone vai dentro do link: topo, três botões dourados e um por serviço.
    const links = page.locator(`:is(${site}):not(.l-contact-ways li a)`);
    await expect(links).toHaveCount(1 + 3 + services.length);
    for (const link of await links.all()) {
      await withIcon(link);
      expect((await link.innerText()).trim()).not.toBe('');
    }
    const foot = page.locator('.l-contact-ways li');
    await expect(foot).toHaveCount(channels.length);
    for (const [i, { label, detail, href }] of channels.entries()) {
      await withIcon(foot.nth(i));
      await expect(foot.nth(i)).toContainText(label);
      await expect(foot.nth(i).getByRole('link', { name: `${label}: ${detail}` })).toHaveAttribute('href', href);
    }
  });

  test('no celular estreito, o topo inteiro cabe na tela', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'só no celular');
    await page.goto('/');
    // A página corta o que passa da borda, então a largura da rolagem não acusa: mede cada item.
    for (const width of [320, 360, 375, 390, 412]) {
      await page.setViewportSize({ width, height: 700 });
      for (const item of await page.locator('.l-top > :visible').all()) {
        const box = (await item.boundingBox())!;
        expect(box.x, `${width}px`).toBeGreaterThanOrEqual(16);
        expect(box.x + box.width, `${width}px`).toBeLessThanOrEqual(width - 16);
      }
      await expect(page.locator('.l-top-play')).toBeVisible({ visible: width >= 360 });
    }
  });

  test('o WhatsApp acompanha a página: discreto na abertura, dourado depois dela', async ({ page }) => {
    await page.goto('/');
    const button = page.locator('.l-top-whats');
    await expect(button).toHaveAttribute('href', whatsappLink(contactLanding.message));
    await expect(button).toHaveAttribute('data-quiet', '');
    for (const id of ['experiencia', 'projetos']) {
      await page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: 'instant' }), id);
      await expect(button).not.toHaveAttribute('data-quiet');
      await expect(button).toBeInViewport({ ratio: 1 });
      // O título da seção fica abaixo do cabeçalho fixo, não atrás dele.
      const [title, bar] = await Promise.all([page.locator(`#${id}-titulo`).boundingBox(), page.locator('.l-top').boundingBox()]);
      expect(title!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height);
    }
  });

  test('cada serviço e a startup têm a sua cena, parada no resultado com movimento reduzido', async ({ page, request }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const scenes = page.locator('.l-diorama > span');
    // Uma por serviço e a da startup.
    await expect(scenes).toHaveCount(services.length + 1);
    expect((await request.get('/landing/campo.png')).ok()).toBe(true);
    for (const service of services) expect((await request.get(`/landing/service-${service.id}.png`)).ok(), service.id).toBe(true);
    // Último dos 12 quadros: a folha deslocada em 11/12 da própria largura.
    for (const shift of await scenes.evaluateAll((els) =>
      els.map((el) => (el.parentElement!.getBoundingClientRect().left - el.getBoundingClientRect().left) / el.getBoundingClientRect().width),
    ))
      expect(shift).toBeCloseTo(11 / 12, 2);
  });

  test('celular: foto, texto e botões na primeira tela, e alvos de toque de 44 px', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'layout do celular');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    for (const item of [page.locator('.l-portrait'), page.getByRole('link', { name: 'Jogar minha história' }).first(), page.locator('#servicos-titulo')])
      await expect(item).toBeInViewport({ ratio: 1 });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a, button')]
        .map((el) => ({ name: el.textContent, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 1 && box.height > 1 && box.height < 43.5)
        .map(({ name }) => name),
    );
    expect(small).toEqual([]);
  });

  test('a experiência segue o caminho: Indra, TIM e, hoje, SENAI', async ({ page }) => {
    await page.goto('/#experiencia');
    await expect(page.locator('.l-path h3')).toHaveText(['Indra', 'TIM Brasil', 'SENAI Soluções Digitais']);
    await expect(page.locator('.l-year')).toHaveText(['2014', '2022', '2024']);
    await expect(page.locator('.l-path [data-now], .l-path li[data-now]')).toHaveCount(1);
    await expect(page.locator('.l-path li[data-now]')).toContainText('meu emprego atual');
  });

  test('metadados e dados estruturados falam dos serviços', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('<html lang="pt-BR"');
    expect(html).toMatch(/<meta name="description" content="[^"]*automações[^"]+"/);
    expect(html).toMatch(/<meta property="og:image" content="[^"]+\/og\.png"/);
    expect(html).toContain('"@type":"Person"');
    expect(html.match(/"@type":"Service"/g)?.length).toBeGreaterThanOrEqual(services.length);
    for (const file of ['/og.png', '/og-jogo.png']) expect((await request.get(file)).ok(), file).toBe(true);
  });

  test('copiar e-mail', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#contato');
    await page.getByRole('button', { name: 'Copiar e-mail' }).click();
    await expect(page.getByText('E-mail copiado.')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(person.email);
  });
});

test.describe('landing e jogo', () => {
  test('ir para o jogo e voltar para o perfil', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Jogar minha história' }).first().click();
    await expect(page).toHaveURL(/\/jogo$/);
    await page.getByRole('button', { name: 'Mapa' }).click();
    await page.getByRole('link', { name: 'Sair do jogo' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(hero.title);
  });

  test('links antigos do jogo continuam levando a ele', async ({ page }) => {
    for (const [from, to] of [
      ['/#senai', /\/jogo#senai$/],
      ['/#tecnologias', /\/jogo#grimorio$/],
      ['/?modo=leitura', /\/jogo\/texto\?modo=leitura$/],
    ] as const) {
      await page.goto('about:blank');
      await page.goto(from);
      await expect(page, from).toHaveURL(to);
    }
  });

  test('âncoras estranhas não quebram a página nem vão para o jogo', async ({ page }) => {
    for (const from of ['/#%', '/#constructor', '/#__proto__']) {
      await page.goto('about:blank');
      await page.goto(from);
      expect(new URL(page.url()).pathname, from).toBe('/');
      await expect(page.locator('html'), from).toHaveAttribute('data-motion', 'full');
    }
  });

  test('as âncoras da landing ficam nela, também as antigas em inglês', async ({ page }) => {
    for (const [from, id] of [
      ['/#contato', 'contato'],
      ['/#projetos', 'projetos'],
      ['/#experience', 'experiencia'],
    ]) {
      await page.goto('about:blank');
      await page.goto(from);
      await expect(page, from).toHaveURL(new RegExp(`/#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });
});

test.describe('landing: projetos', () => {
  // Vale para os dois casos: com PROJECTS_FIXTURE=1 e com o build sem token, em que nada disso aparece.
  test('a seção, o item do menu e a menção no serviço aparecem juntos ou somem juntos', async ({ page }) => {
    await page.goto('/');
    const web = services.find((s) => s.id === 'web')!;
    const shown = await page.locator('#projetos').count();
    await expect(page.locator('.l-top a[href="#projetos"]')).toHaveCount(shown);
    await expect(page.getByText(web.proofWithProjects!, { exact: true })).toHaveCount(shown);
    await expect(page.getByText(web.proof, { exact: true })).toHaveCount(1 - shown);
    await page.goto('/jogo/texto');
    await expect(page.locator('#projetos-t')).toHaveCount(shown);
  });

  test('seis por página, com anterior, próxima e números', async ({ page }) => {
    await page.goto('/#projetos');
    const pager = page.getByRole('navigation', { name: 'Páginas de projetos' });
    await expect(visibleProjects(page)).toHaveCount(6);
    await expect(pager.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    const first = await visibleProjects(page).first().innerText();

    await pager.getByRole('button', { name: 'Próxima' }).click();
    await expect(pager.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page');
    expect(await visibleProjects(page).first().innerText()).not.toBe(first);

    await pager.getByRole('button', { name: 'Página 3' }).click();
    await expect(visibleProjects(page)).toHaveCount(2);
    await expect(pager.getByRole('button', { name: 'Próxima' })).toBeDisabled();
    await expect(pager.getByRole('status')).toHaveText('Página 3 de 3');
  });

  test('pelo teclado, chegar à última página não perde o foco', async ({ page }) => {
    await page.goto('/#projetos');
    const next = page.getByRole('button', { name: 'Próxima' });
    await next.focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
    await expect(page.getByRole('navigation', { name: 'Páginas de projetos' }).getByRole('status')).toHaveText('Página 3 de 3');
    await expect(next).toBeFocused();
  });
});

test.describe('landing sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('tudo visível: a lista inteira de projetos, sem paginação nem botões mortos', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(visibleProjects(page)).toHaveCount(14);
    await expect(page.locator('[data-js-only]:visible')).toHaveCount(0);
    await page.goto('/nao-existe');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página não existe.');
    await page.goto('/');
    await expect(page.getByRole('img', { name: /Samuel/ })).toBeVisible();
  });
});

/** Ganchos de teste da página com ?qa=1: tocar uma cena, acelerar e ver o fundo. */
interface Qa {
  __visitors: { play: (id: string) => Promise<void>; speed: (rate: number) => void; scene: () => string | null; stop: () => void };
  __sky: { tasks: () => { x: number; y: number; r: number }[] };
}

const SCENES = {
  reboque: '.l-hero h1',
  satelites: '#servicos .l-head',
  jipe: '.l-path',
  drone: '.l-startup',
  coruja: '#projetos .l-head',
  aviao: '#contato h2',
};

const openQa = async (page: Page) => {
  await page.goto('/?qa=1');
  await page.waitForFunction(() => '__visitors' in window && '__sky' in window);
};

/** Leva a âncora da cena ao meio da tela e toca a cena acelerada, anotando cada quadro. */
const playScene = (page: Page, id: string, anchor: string, rate = 5) =>
  page.evaluate(
    async ([scene, selector, speed]) => {
      const qa = window as unknown as Qa;
      const target = document.querySelector(selector as string)!;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - innerHeight * 0.38, behavior: 'instant' });
      qa.__visitors.speed(speed as number);

      const texts: DOMRect[] = [...document.querySelectorAll('.l-page a, .l-page button, .l-page img, .l-diorama')].map((el) => el.getBoundingClientRect());
      const walker = document.createTreeWalker(document.querySelector('.l-page')!, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        // Texto só para leitores de tela: não ocupa lugar na página.
        if (walker.currentNode.parentElement!.closest('.sr-only')) continue;
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        texts.push(...range.getClientRects());
      }
      const touches = (a: DOMRect, b: DOMRect) => b.width > 1 && b.height > 1 && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;

      const paths = new Map<Element, { name: string; first: DOMRect; last: DOMRect; at: number; speed: number; gone: number }>();
      const spoken = new Set<string>();
      let covered = 0;
      let wide = 0;
      let running = true;
      const watch = () => {
        const now = performance.now();
        for (const el of document.querySelectorAll<SVGElement>('[data-visitor]')) {
          const box = el.getBoundingClientRect();
          const path = paths.get(el);
          if (path) Object.assign(path, { speed: (box.left - path.last.left) / Math.max(1, now - path.at), last: box, at: now });
          else paths.set(el, { name: el.dataset.visitor!, first: box, last: box, at: now, speed: 0, gone: 0 });
        }
        for (const [el, path] of paths) if (!el.isConnected) path.gone ||= now;
        for (const el of document.querySelectorAll<SVGElement>('[data-speech]')) {
          spoken.add(el.dataset.speech!);
          const box = el.getBoundingClientRect();
          if (box.left < 0 || box.right > innerWidth || texts.some((text) => touches(box, text))) covered++;
        }
        wide = Math.max(wide, document.documentElement.scrollWidth - innerWidth);
        if (running) requestAnimationFrame(watch);
      };
      const over = qa.__visitors.play(scene as string);
      watch();
      await over;
      running = false;
      const outside = (box: DOMRect) => box.left >= innerWidth - 1 || box.right <= 1;
      // Acelerada, a cena anda dezenas de pixels por quadro, e um quadro pode atrasar: vale onde ele estaria ao
      // sumir, na velocidade em que ia. Quem some parado no meio da tela não passa.
      const byTheEdge = ({ last, speed, at, gone }: { last: DOMRect; speed: number; at: number; gone: number }) => {
        const ahead = speed * ((gone || performance.now()) - at);
        return last.right + ahead >= innerWidth - 60 || last.left + ahead <= 60;
      };
      return {
        visitors: [...paths.values()].map((path) => ({ name: path.name, cameFromSide: outside(path.first), leftBySide: byTheEdge(path) })),
        spoken: [...spoken],
        covered,
        wide,
        left: document.querySelectorAll('[data-visitor], [data-speech], .l-signal').length,
      };
    },
    [id, anchor, rate] as const,
  );

test.describe('landing: visitantes em linha', () => {
  for (const [id, anchor] of Object.entries(SCENES))
    test(`${id}: entra e sai pela lateral, e a fala não cobre nada`, async ({ page, isMobile }) => {
      for (const width of isMobile ? [360, 390, 760] : [900, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await openQa(page);
        const scene = await playScene(page, id, anchor);
        // A bandeira do jipe é fincada no lugar: quem entra é o jipe.
        const travelers = scene.visitors.filter(({ name }) => name !== 'flag');
        expect(travelers.length, `${width}px`).toBe(id === 'satelites' ? 2 : 1);
        for (const traveler of travelers) expect(traveler, `${width}px`).toMatchObject({ cameFromSide: true, leftBySide: true });
        if (width !== 360) expect(scene.spoken.length, `${width}px`).toBe(id === 'satelites' ? 2 : 1);
        expect(scene, `${width}px`).toMatchObject({ covered: 0, wide: 0, left: 0 });
      }
    });

  test('o rebocador puxa as palavras do título e devolve tudo ao lugar', async ({ page }) => {
    await openQa(page);
    const words = () => page.locator('[data-tow]').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left * 10)));
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Faço seus sistemas conversarem e tiro o trabalho repetitivo das suas mãos.');
    await page.evaluate(() => (window as unknown as Qa).__visitors.stop());
    const before = await words();
    const most = await page.evaluate(async () => {
      const qa = window as unknown as Qa;
      const word = document.querySelector('[data-tow]')!;
      const start = word.getBoundingClientRect().left;
      let far = 0;
      let running = true;
      const watch = () => {
        far = Math.max(far, word.getBoundingClientRect().left - start);
        if (running) requestAnimationFrame(watch);
      };
      watch();
      qa.__visitors.speed(3);
      await qa.__visitors.play('reboque');
      running = false;
      return far;
    });
    expect(most).toBeGreaterThan(4);
    expect(await words()).toEqual(before);
  });

  test('cada seção chama o seu visitante, um de cada vez', async ({ page }) => {
    await openQa(page);
    for (const [id, anchor] of Object.entries(SCENES).slice(1)) {
      await page.evaluate((selector) => {
        const box = document.querySelector(selector)!.getBoundingClientRect();
        window.scrollTo({ top: box.top + window.scrollY - innerHeight * 0.35, behavior: 'instant' });
      }, anchor);
      await expect.poll(() => page.evaluate(() => (window as unknown as Qa).__visitors.scene()), { timeout: 8000 }).toBe(id);
      // Quem ficou para trás já saiu: só há visitantes da cena desta seção.
      await expect(page.locator('[data-visitor]').first()).toBeAttached();
      expect(await page.locator('[data-visitor]').count()).toBeLessThanOrEqual(2);
    }
  });

  test('nunca atrapalha o clique', async ({ page }) => {
    await openQa(page);
    const layers = ['.l-layer', '.l-canvas', '.l-score'];
    for (const layer of layers) expect(await page.locator(layer).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
    for (const layer of layers) await expect(page.locator(layer)).toHaveAttribute('aria-hidden', 'true');
  });

  test('pausar tira os visitantes na hora, desliga o fundo e vale também no jogo', async ({ page }) => {
    await openQa(page);
    await page.evaluate(() => void (window as unknown as Qa).__visitors.play('reboque'));
    await expect(page.locator('[data-visitor]')).not.toHaveCount(0);
    await page.getByRole('button', { name: 'Pausar animações' }).evaluate((button: HTMLElement) => button.click());
    await expect(page.locator('[data-visitor]')).toHaveCount(0);
    const still = () => page.locator('.l-canvas').evaluate((el: HTMLCanvasElement) => el.toDataURL());
    const frame = await still();
    await page.waitForTimeout(1500);
    expect((await still()) === frame).toBe(true);
    await expect(page.locator('[data-visitor]')).toHaveCount(0);
    await expect(page.locator('[data-portrait]')).toHaveAttribute('data-portrait', 'photo');
    await page.goto('/jogo');
    await expect(page.locator('.p-stage')).toHaveAttribute('data-motion', 'reduced');
  });
});

test.describe('landing: o fundo é um jogo', () => {
  /** Uma tarefa em lugar livre: clicar nela não acerta link, botão nem o cabeçalho. */
  const freeTask = (page: Page) =>
    page.evaluate(() => {
      const free = (window as unknown as Qa).__sky.tasks().find(({ x, y }) => {
        if (x < 20 || y < 90 || x > innerWidth - 20 || y > innerHeight - 20) return false;
        return !document.elementFromPoint(x, y)?.closest('a, button, header, img, .l-diorama, .l-play, .l-hero-side');
      });
      return free ? { x: free.x, y: free.y } : null;
    });

  test('clicar numa tarefa manda resolvê-la e conta no placar', async ({ page }) => {
    await openQa(page);
    const score = page.locator('.l-score');
    await expect(score).toHaveAttribute('data-solved', '0');
    await expect(score).toBeHidden();
    await expect(async () => {
      const task = await freeTask(page);
      expect(task).not.toBeNull();
      await page.mouse.click(task!.x, task!.y);
      await expect(score).not.toHaveAttribute('data-solved', '0', { timeout: 2500 });
    }).toPass({ timeout: 15_000 });
    await expect(score).toBeVisible();
  });

  test('clicar em botão ou na foto não conta', async ({ page }) => {
    await openQa(page);
    await page.locator('.l-hero .l-photo').click();
    await page.getByRole('button', { name: 'Próxima' }).click();
    await expect(page.locator('.l-score')).toHaveAttribute('data-solved', '0');
  });

  test('a foto vira o mago e volta', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const portrait = page.locator('[data-portrait]');
    await expect(portrait).toHaveAttribute('data-portrait', 'photo');
    const reach = async (state: string) => {
      for (let i = 0; i < 60; i++) {
        if ((await portrait.getAttribute('data-portrait')) === state) return true;
        await page.clock.runFor(250);
      }
      return false;
    };
    expect(await reach('between')).toBe(true);
    expect(await page.locator('.l-photo').evaluate((el) => getComputedStyle(el).maskImage)).toContain('svg');
    expect(await reach('mage')).toBe(true);
    expect(await reach('photo')).toBe(true);
  });
});

test.describe('landing com movimento reduzido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('nada se mexe', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await page.clock.runFor(40_000);
    await expect(page.locator('[data-visitor]')).toHaveCount(0);
    await expect(page.locator('[data-portrait]')).toHaveAttribute('data-portrait', 'photo');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});

test('endereço desconhecido: 404 em português, com saída', async ({ page }) => {
  const response = await page.goto('/nao-existe');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página não existe.');
  await expect(page.getByRole('link', { name: 'Ir para o início' })).toHaveAttribute('href', '/');
});

test('axe: landing sem violações sérias', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const { violations } = await new AxeBuilder({ page }).analyze();
  const found = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(found.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
});

test('sem rolagem lateral', async ({ page, isMobile }) => {
  for (const width of isMobile ? [320, 360, 390] : [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}px`).toBeLessThanOrEqual(0);
  }
});
