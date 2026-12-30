import { Fragment } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { channels } from '@/content/channels';
import { afterPath, contactLanding, hero, path, play, startup } from '@/content/landing';
import { education, jobs, person, skillGroups } from '@/content/profile';
import { services, whatsappLink } from '@/content/services';
import { formatDuration, formatMonth } from '@/lib/dates';
import type { Project, ProjectsResult } from '@/lib/vercel';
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
            <FaWhatsapp aria-hidden="true" focusable="false" />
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

function Services({ withProjects }: { withProjects: boolean }) {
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
              <p>{(withProjects && service.proofWithProjects) || service.proof}</p>
              <p className="l-tools">Com {new Intl.ListFormat('pt-BR').format(service.tools)}.</p>
              <a className="l-link" href={whatsappLink(service.message)} {...external}>
                <FaWhatsapp aria-hidden="true" focusable="false" />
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
                    Desde <time dateTime={job.start}>{formatMonth(job.start)}</time>, meu emprego atual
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
          <FaWhatsapp aria-hidden="true" focusable="false" />
          Falar no WhatsApp
          <NewTab />
        </a>
      </div>
    </section>
  );
}

function Startup() {
  return (
    <section id="pedra-negra" className="l-section l-startup" aria-labelledby="startup-titulo">
      <div>
        <h2 id="startup-titulo">{startup.name}</h2>
        <p>{startup.text}</p>
      </div>
      <span className="l-diorama" aria-hidden="true">
        <span style={{ backgroundImage: 'url(/landing/campo.png)' }} />
      </span>
      <ul>
        {startup.projects.map(({ id, name, text }) => (
          <li key={id}>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Projects({ projects }: { projects: Project[] }) {
  return (
    <section id="projetos" className="l-section" aria-labelledby="projetos-titulo">
      <div className="l-head">
        <h2 id="projetos-titulo">Projetos no ar</h2>
      </div>
      <ProjectPager projects={projects.map(({ id, title, url }) => ({ id, title, url }))} />
    </section>
  );
}

/** O convite para o jogo: a taverna do começo, com a arte de verdade. */
function Play() {
  return (
    <section className="l-play" aria-labelledby="jogo-titulo">
      <div className="l-scene" aria-hidden="true">
        <span className="l-scene-hero">
          <span className="l-strip" />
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
          <FaWhatsapp aria-hidden="true" focusable="false" />
          Falar no WhatsApp
          <NewTab />
        </a>
        <ul>
          {channels.map(({ id, label, detail, href, Icon, external: newTab }) => (
            <li key={id}>
              <span className="l-channel" aria-hidden="true">
                <Icon aria-hidden="true" focusable="false" />
                {label}
              </span>
              <a className="l-link" href={href} {...(newTab ? external : {})}>
                <span className="sr-only">{label}: </span>
                {detail}
                {newTab && <NewTab />}
              </a>
              {id === 'email' && <CopyEmailLink email={detail} />}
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
  // Sem projetos para mostrar, a seção, o item do menu e a menção no serviço somem juntos.
  const withProjects = projects.projects.length > 0;
  return (
    <div className="l-root">
      <div className="l-nebula" aria-hidden="true" />
      <SkyGame />
      <div className="l-page">
        <a className="l-skip" href="#conteudo">
          Pular para o conteúdo
        </a>
        <TopBar name={person.name} withProjects={withProjects} whatsapp={whatsappLink(contactLanding.message)} />
        <main id="conteudo" tabIndex={-1}>
          <Hero />
          <Services withProjects={withProjects} />
          <Experience asOf={asOf} />
          <Startup />
          {withProjects && <Projects projects={projects.projects} />}
          <Play />
        </main>
        <Contact year={Number(asOf.slice(0, 4))} />
      </div>
      <Visitors />
    </div>
  );
}
