import type { Metadata } from 'next';
import { Contact, Projects, Skills } from '@/components/play/Sections';
import { stops } from '@/content/game';
import { stages } from '@/content/journey';
import { startup } from '@/content/landing';
import { about, contact, education, jobs, person, type Job } from '@/content/profile';
import { currentMonth, formatDuration, formatMonth } from '@/lib/dates';
import { getProjects } from '@/lib/vercel';
import './text.css';

export const revalidate = 3600;

const title = `${person.name}: a carreira em texto`;
const description = 'A mesma história do jogo em uma página só, para ler ou imprimir: experiência, formação, tecnologias, projetos e contato.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/jogo/texto' },
  openGraph: { type: 'website', locale: 'pt_BR', url: '/jogo/texto', siteName: person.name, title, description, images: ['/og-jogo.png'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-jogo.png'] },
};

const stage = (id: string) => stages.find((s) => s.id === id)!;
const origin = stops.find((s) => s.id === 'origem')!.card!.text;
const job = (id: string) => jobs.find((j) => j.id === id)!;

function Period({ start, end, now }: { start: string; end: string | null; now: string }) {
  return (
    <>
      <time dateTime={start}>{formatMonth(start)}</time> a {end ? <time dateTime={end}>{formatMonth(end)}</time> : 'hoje'} ({formatDuration(start, end ?? now)})
    </>
  );
}

function Tasks({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Work({ job: j, now }: { job: Job; now: string }) {
  return (
    <article id={j.id}>
      <h3>{j.company}</h3>
      <p className="t-meta">
        {j.title}
        {j.end === null && <strong className="p-badge">Emprego atual</strong>}
        <br />
        <Period start={j.start} end={j.end} now={now} />
        <br />
        {j.type}, {j.location.toLowerCase()}
      </p>
      {j.roles && (
        <p>
          Funções:{' '}
          {j.roles.map((r, i) => (
            <span key={r.title}>
              {i > 0 && '; '}
              {r.title}, desde {formatMonth(r.start)}
            </span>
          ))}
          .
        </p>
      )}
      {j.description.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </article>
  );
}

/** A história do jogo em texto: pronta no servidor, funciona sem JavaScript e imprime bem. */
export default async function TextPage() {
  const projects = await getProjects();
  const now = currentMonth();
  const course = education[0];
  return (
    <main className="t-page">
      <header>
        <h1>{person.name}</h1>
        <ul className="t-roles">
          {person.roles.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p>{person.summary}</p>
        <nav className="p-row" aria-label="Outras versões">
          <a className="p-btn p-gold" href="/jogo">
            Jogar minha história
          </a>
          <a className="p-btn" href="/">
            Página inicial
          </a>
        </nav>
      </header>

      <section aria-labelledby="sobre-t">
        <h2 id="sobre-t">Sobre</h2>
        {about.map((a) => (
          <p key={a.id}>
            <strong>{a.title}:</strong> {a.text}
          </p>
        ))}
      </section>

      <section aria-labelledby="carreira-t">
        <h2 id="carreira-t">Carreira</h2>
        <article id="origem">
          <h3>O começo</h3>
          <p>{`${origin[0].toUpperCase()}${origin.slice(1)}`}</p>
          <Tasks items={stage('origem').tasks} />
        </article>
        <Work job={job('indra')} now={now} />
        <article id="faculdade">
          <h3>{course.institution}</h3>
          <p className="t-meta">
            {course.course}
            <br />
            <Period start={course.start} end={course.end} now={now} />
          </p>
          <Tasks items={stage('faculdade').tasks} />
        </article>
        <Work job={job('tim')} now={now} />
        <Work job={job('senai')} now={now} />
        <article id="educacao">
          <h3>{job('senai').company}, projetos de educação</h3>
          <p className="t-meta">Em 2026, no mesmo emprego</p>
          <Tasks items={stage('educacao').tasks} />
        </article>
        <article id="pedra-negra">
          <h3>{startup.name}</h3>
          <p>{startup.text}</p>
          <Tasks items={[...startup.building]} />
        </article>
      </section>

      <section aria-labelledby="tecnologias-t">
        <h2 id="tecnologias-t">Tecnologias</h2>
        <Skills />
      </section>

      <section aria-labelledby="projetos-t">
        <h2 id="projetos-t">Projetos no ar</h2>
        <Projects result={projects} />
      </section>

      <section id="contato" aria-labelledby="contato-t">
        <h2 id="contato-t">{contact.title}</h2>
        <Contact />
      </section>
    </main>
  );
}
