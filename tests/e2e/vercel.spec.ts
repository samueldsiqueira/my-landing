import { expect, test } from '@playwright/test';
import { getProjects } from '../../src/lib/vercel';

// Roda no Node, sem navegador: getProjects é código de servidor e o fetch é simulado.
const project = (n: number, extra: object = {}) => ({
  id: `prj_${n}`,
  name: `projeto-${n}`,
  updatedAt: 1000 - n,
  targets: { production: { alias: [`projeto-${n}.vercel.app`] } },
  ...extra,
});

type Page = { projects: object[]; pagination?: { count?: number; next: number | string | null } };

const mockApi = (answer: (url: URL, call: number) => Page | { deployments: object[] } | number) => {
  const calls: URL[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = new URL(String(input));
    calls.push(url);
    const body = answer(url, calls.length);
    return typeof body === 'number' ? new Response('', { status: body }) : new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
  return { calls, restore: () => (globalThis.fetch = original) };
};

test.describe('projetos da Vercel', () => {
  test.skip(({ isMobile }) => isMobile, 'não depende da tela');
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(() => {
    delete process.env.PROJECTS_FIXTURE;
    process.env.VERCEL_API_TOKEN = 'token-de-teste';
  });
  test.afterEach(() => {
    delete process.env.VERCEL_API_TOKEN;
  });

  test('segue todas as páginas: número em until, token em from', async () => {
    const api = mockApi((url) => {
      if (url.searchParams.get('until') === '500') return { projects: [project(2)], pagination: { next: 'MFRGG' } };
      if (url.searchParams.get('from') === 'MFRGG') return { projects: [project(3)], pagination: { next: null } };
      return { projects: [project(1)], pagination: { next: 500 } };
    });
    const result = await getProjects().finally(api.restore);
    expect(result.status).toBe('ok');
    expect(result.projects.map((p) => p.name)).toEqual(['projeto-1', 'projeto-2', 'projeto-3']);
    expect(api.calls).toHaveLength(3);
  });

  test('uma página repetida encerra a busca, sem laço e sem duplicar', async () => {
    const api = mockApi(() => ({ projects: [project(1)], pagination: { next: 500 } }));
    const result = await getProjects().finally(api.restore);
    expect(result.projects).toHaveLength(1);
    expect(api.calls).toHaveLength(2);
  });

  test('só entra quem está no ar, e a variável de ambiente esconde pelo nome', async () => {
    process.env.VERCEL_HIDDEN_PROJECTS = 'projeto-2, projeto-9';
    const api = mockApi((url) =>
      url.pathname.includes('deployments')
        ? { deployments: [] }
        : { projects: [project(1), project(2), project(3, { targets: {} })] },
    );
    const result = await getProjects().finally(api.restore);
    delete process.env.VERCEL_HIDDEN_PROJECTS;
    expect(result.projects.map((p) => p.name)).toEqual(['projeto-1']);
  });

  test('nada da Kenzie nem exercício de curso entra, seja pelo nome, pelo endereço ou pelo repositório', async () => {
    const at = (alias: string) => ({ targets: { production: { alias: [alias] } } });
    const api = mockApi(() => ({
      projects: [
        project(1),
        project(2, { name: 'react-entrega-kenzie-hub-samueldsiqueira' }),
        project(3, { name: 'react-atividade-s1-lista-de-frutas-samueldsiqueira' }),
        project(4, at('hamburgueria-da-Kenzie.vercel.app')),
        project(5, { link: { type: 'github', org: 'samueldsiqueira', repo: 'Kenzie-hamburgueria' } }),
        project(6, { link: { type: 'github', org: 'Kenzie-Academy', repo: 'loja' } }),
        project(8, { name: 'center-rpg' }),
        // Usar React no nome não basta para sumir.
        project(7, { name: 'react-painel' }),
      ],
    }));
    const result = await getProjects().finally(api.restore);
    expect(result.projects.map((p) => p.name)).toEqual(['projeto-1', 'react-painel']);
  });

  test('falha da API: no build mostra a página sem projetos; no ar, sobe para o Next manter a anterior', async () => {
    const env = process.env as Record<string, string | undefined>;
    const before = { node: env.NODE_ENV, phase: env.NEXT_PHASE };
    const api = mockApi((_, call) => (call % 2 ? { projects: [project(1)], pagination: { next: 5 } } : 503));
    const log = console.error;
    console.error = () => {};
    try {
      env.NODE_ENV = 'production';
      env.NEXT_PHASE = 'phase-production-build';
      expect((await getProjects()).status).toBe('error');
      delete env.NEXT_PHASE;
      await expect(getProjects()).rejects.toThrow(/503/);
    } finally {
      console.error = log;
      api.restore();
      env.NODE_ENV = before.node;
      if (before.phase) env.NEXT_PHASE = before.phase;
    }
  });

  test('sem paginação na resposta, uma chamada basta', async () => {
    const api = mockApi(() => ({ projects: [project(1), project(2)] }));
    const result = await getProjects().finally(api.restore);
    expect(result.projects).toHaveLength(2);
    expect(api.calls).toHaveLength(1);
  });

  test('o portfólio, o src e o propostas-demo ficam de fora, só pelo nome exato', async () => {
    const names = ['my-landing', 'src', 'propostas-demo', 'src-loja'];
    const api = mockApi(() => ({ projects: names.map((name, i) => project(i + 1, { name })) }));
    const result = await getProjects().finally(api.restore);
    expect(result.projects.map((p) => p.name)).toEqual(['src-loja']);
  });
});
