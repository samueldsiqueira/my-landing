import { Fragment, type CSSProperties } from 'react';
import { afterPath, contactLanding, hero, path, play, startup } from '@/content/landing';
import { education, jobs, person, skillGroups } from '@/content/profile';
import { services, whatsappLink } from '@/content/services';
import { skies, skyGradient } from '@/components/game/scenery';
import { formatDuration, formatMonth } from '@/lib/dates';
import type { ProjectsResult } from '@/lib/vercel';
import { CopyEmailLink } from './CopyEmailLink';
import { MotionSwitch } from './MotionSwitch';
import { Portrait } from './Portrait';
import { ProjectPager } from './ProjectPager';
import { Ridge } from './Ridge';
import { SkyGame } from './SkyGame';
import { TopBar } from './TopBar';
import { Visitors } from './visitors/Visitors';
import './landing.css';
import './dither.css';

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
const NewTab = () => <span className="sr-only"> (abre em nova aba)</span>;

function Hero() {
  const [before, after] = hero.title.split(hero.tow);
  return (
    <section className="l-hero" aria-labelledby="titulo">
      <div className="l-hero-text">
        <h1 id="titulo">
          {before}
          {hero.tow.split(' ').map((word, i) => (
            <Fragment key={word}>
              {i > 0 && ' '}
              <span data-tow="">{word}</span>
            </Fragment>
          ))}
          {after}
        </h1>
        <p className="l-lead">{hero.lead}</p>
        <p className="l-actions">
          <a className="l-whats" href={whatsappLink(contactLanding.message)} {...external}>
            Falar no WhatsApp
            <NewTab />
          </a>
          <a className="l-outline" href="/jogo">
            {play.action}
          </a>
        </p>
      </div>
      <div className="l-hero-side">
        <Portrait />
      </div>
      <Ridge />
    </section>
  );
}

function Services() {
  return (
    <section id="servicos" className="l-section" aria-labelledby="servicos-titulo">
      <div className="l-head">
        <h2 id="servicos-titulo">Serviços</h2>
      </div>
      <ul className="l-services">
        {services.map((service) => (
          <li key={service.id}>
            <span className="l-diorama" data-loop={service.id === 'integracao' ? '' : undefined} aria-hidden="true">
              <span style={{ backgroundImage: `url(/landing/service-${service.id}.png)` }} />
            </span>
            <div className="l-service-text">
              <h3>{service.name}</h3>
              <p className="l-result">{service.result}</p>
              <p>{service.proof}</p>
              <p className="l-tools">Com {new Intl.ListFormat('pt-BR').format(service.tools)}.</p>
              <a className="l-link" href={whatsappLink(service.message)} {...external}>
                {service.ask}
                <NewTab />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Experience({ asOf }: { asOf: string }) {
  return (
    <section id="experiencia" className="l-section" aria-labelledby="experiencia-titulo">
      <div className="l-head">
        <h2 id="experiencia-titulo">Experiência</h2>
      </div>
      <ol className="l-path">
        {path.map((step) => {
          const job = jobs.find((item) => item.id === step.job)!;
          return (
            <li key={job.id} data-now={job.end ? undefined : ''}>
              <p className="l-year">{job.start.slice(0, 4)}</p>
              <h3>{job.company}</h3>
              <p className="l-role">{step.role}</p>
              <p>{step.text}</p>
              <p className="l-when">
                {job.end ? (
                  <>
                    <time dateTime={job.start}>{formatMonth(job.start)}</time> a <time dateTime={job.end}>{formatMonth(job.end)}</time>
                  </>
                ) : (
                  <>
                    Desde <time dateTime={job.start}>{formatMonth(job.start)}</time>, onde trabalho hoje
                  </>
                )}
                <br />
                {formatDuration(job.start, job.end ?? asOf)}
              </p>
            </li>
          );
        })}
      </ol>
      <div className="l-background">
        <div>
          <h3>Formação</h3>
          {education.map((item) => (
            <p key={item.id}>
              {item.course}
              <br />
              {item.institution}, <time dateTime={item.start}>{formatMonth(item.start)}</time> a{' '}
              <time dateTime={item.end}>{formatMonth(item.end)}</time>
            </p>
          ))}
        </div>
        <div>
          <h3>Tecnologias</h3>
          <dl>
            {skillGroups.map((group) => (
              <div key={group.id}>
                <dt>{group.label}</dt>
                <dd>{group.items.map((item) => item.name).join(', ')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="l-after">
        <p>{afterPath}</p>
        <a className="l-whats" href={whatsappLink(contactLanding.message)} {...external}>
          Falar no WhatsApp
          <NewTab />
        </a>
      </div>
    </section>
  );
}

function Startup() {
  return (
    <section className="l-section l-startup" aria-labelledby="startup-titulo">
      <div>
        <h2 id="startup-titulo">{startup.name}</h2>
      </div>
      <div>
        <p>{startup.text}</p>
        <h3>Em desenvolvimento</h3>
        <ul>
          {startup.building.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Projects({ result }: { result: ProjectsResult }) {
  return (
    <section id="projetos" className="l-section" aria-labelledby="projetos-titulo">
      <div className="l-head">
        <h2 id="projetos-titulo">Projetos no ar</h2>
      </div>
      {result.projects.length > 0 ? (
        <ProjectPager projects={result.projects.map(({ id, title, url }) => ({ id, title, url }))} />
      ) : (
        <p className="l-empty">
          A lista de projetos não está disponível agora. Enquanto isso, veja{' '}
          <a className="l-link" href="/jogo">
            o jogo que fiz sobre a minha carreira
          </a>{' '}
          ou{' '}
          <a className="l-link" href={person.github} {...external}>
            o meu GitHub
            <NewTab />
          </a>
          .
        </p>
      )}
    </section>
  );
}

const art = (name: string): CSSProperties => ({ backgroundImage: `url(/game/${name}.png)` });

/** O convite para o jogo: um pedaço da primeira etapa, com a arte de verdade. */
function Play() {
  return (
    <section className="l-play" aria-labelledby="jogo-titulo" style={{ backgroundImage: skyGradient(skies.inicio) }}>
      <div className="l-scene" aria-hidden="true">
        <span className="l-scene-far" style={art('far-inicio')} />
        <span className="l-scene-ground" style={art('ground-inicio')} />
        <span className="l-scene-house" style={art('cottage')} />
        <span className="l-scene-hero">
          <span className="l-strip" style={art('hero')} />
        </span>
      </div>
      <div className="l-play-box">
        <h2 id="jogo-titulo">{play.title}</h2>
        <p>{play.text}</p>
        <a className="l-outline" href="/jogo">
          {play.action}
        </a>
      </div>
    </section>
  );
}

function Contact({ year }: { year: number }) {
  return (
    <footer id="contato" className="l-section l-contact" aria-labelledby="contato-titulo">
      <h2 id="contato-titulo">{contactLanding.title}</h2>
      <div className="l-contact-ways">
        <a className="l-whats" href={whatsappLink(contactLanding.message)} {...external}>
          Falar no WhatsApp
          <NewTab />
        </a>
        <ul>
          <li>
            <span>WhatsApp</span>
            <a className="l-link" href={person.whatsapp.href} {...external}>
              {person.whatsapp.display}
              <NewTab />
            </a>
          </li>
          <li>
            <span>E-mail</span>
            <a className="l-link" href={`mailto:${person.email}`}>
              {person.email}
            </a>
            <CopyEmailLink email={person.email} />
          </li>
          {[
            { site: 'LinkedIn', href: person.linkedin },
            { site: 'GitHub', href: person.github },
          ].map(({ site, href }) => (
            <li key={site}>
              <span aria-hidden="true">{site}</span>
              <a className="l-link" href={href} {...external}>
                <span className="sr-only">{site}: </span>
                {href.split('/').pop()}
                <NewTab />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="l-foot">
        <span>
          © {year} {person.name}
        </span>
        <MotionSwitch />
      </p>
      <Ridge />
    </footer>
  );
}

/** A landing page: a oferta, a experiência como prova, os projetos, o jogo como convite e o contato. */
export function Landing({ projects, asOf }: { projects: ProjectsResult; asOf: string }) {
  return (
    <div className="l-root">
      <div className="l-nebula" aria-hidden="true" />
      <SkyGame />
      <div className="l-page">
        <a className="l-skip" href="#conteudo">
          Pular para o conteúdo
        </a>
        <TopBar name={person.name} whatsapp={whatsappLink(contactLanding.message)} />
        <main id="conteudo" tabIndex={-1}>
          <Hero />
          <Services />
          <Experience asOf={asOf} />
          <Startup />
          <Projects result={projects} />
          <Play />
        </main>
        <Contact year={Number(asOf.slice(0, 4))} />
      </div>
      <Visitors />
    </div>
  );
}
