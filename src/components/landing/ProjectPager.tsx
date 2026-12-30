'use client';

import { useState } from 'react';

export interface ProjectLink {
  id: string;
  title: string;
  url: string;
}

const PER_PAGE = 6;
const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

/** Números mostrados: a primeira, a última e as vizinhas da atual; 0 marca um intervalo. */
const pageList = (current: number, total: number) => {
  const shown = Array.from({ length: total }, (_, i) => i + 1).filter((n) => n === 1 || n === total || Math.abs(n - current) <= 1);
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [0, n] : [n]));
};

/**
 * Os projetos publicados, seis por vez. Todos vão no HTML: sem JavaScript o CSS mostra a lista
 * inteira e esconde a paginação.
 */
export function ProjectPager({ projects }: { projects: ProjectLink[] }) {
  const [page, setPage] = useState(1);
  const total = Math.ceil(projects.length / PER_PAGE);
  // aria-disabled em vez de disabled: um botão desligado perderia o foco de quem usa o teclado.
  const go = (to: number) => to >= 1 && to <= total && setPage(to);

  return (
    <>
      <ul className="l-projects" data-paged={total > 1 ? '' : undefined}>
        {projects.map((project, i) => (
          <li key={project.id} data-off={Math.floor(i / PER_PAGE) + 1 === page ? undefined : ''}>
            <a href={project.url} target="_blank" rel="noopener noreferrer">
              <strong>{project.title}</strong>
              <span>{host(project.url)}</span>
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </li>
        ))}
      </ul>
      {total > 1 && (
        <nav className="l-pager" aria-label="Páginas de projetos" data-js-only>
          <button type="button" onClick={() => go(page - 1)} aria-disabled={page === 1}>
            Anterior
          </button>
          <ul>
            {pageList(page, total).map((n, i) => (
              <li key={n || `gap-${i}`}>
                {n ? (
                  <button type="button" aria-label={`Página ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => go(n)}>
                    {n}
                  </button>
                ) : (
                  <span aria-hidden="true">…</span>
                )}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => go(page + 1)} aria-disabled={page === total}>
            Próxima
          </button>
          <span className="sr-only" role="status">
            Página {page} de {total}
          </span>
        </nav>
      )}
    </>
  );
}
