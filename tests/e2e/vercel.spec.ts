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

const mockApi = (answer: (url: URL, call: number) => Page) => {
  const calls: URL[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = new URL(String(input));
    calls.push(url);
    return new Response(JSON.stringify(answer(url, calls.length)), { status: 200 });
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

  test('sem paginação na resposta, uma chamada basta', async () => {
    const api = mockApi(() => ({ projects: [project(1), project(2, { name: 'my-landing' })] }));
    const result = await getProjects().finally(api.restore);
    expect(result.projects.map((p) => p.name)).toEqual(['projeto-1']);
    expect(api.calls).toHaveLength(1);
  });
});
