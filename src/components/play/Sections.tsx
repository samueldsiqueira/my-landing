// Tecnologias, projetos e contato: o mesmo conteúdo no acampamento do jogo e na versão em texto.
import { channels } from '@/content/channels';
import { contact, person, skillGroups } from '@/content/profile';
import type { ProjectsResult } from '@/lib/vercel';
import { CopyEmail } from './CopyEmail';

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
const NewTab = () => <span className="p-sr"> (abre em nova aba)</span>;

export function Skills({ level: H = 'h3' }: { level?: 'h3' }) {
  return (
    <div className="p-skills">
      {skillGroups.map((g) => (
        <section key={g.id} aria-labelledby={`skill-${g.id}`}>
          <H id={`skill-${g.id}`}>{g.label}</H>
          <ul>
            {g.items.map(({ name, icon: Icon }) => (
              <li key={name}>
                <Icon aria-hidden="true" focusable="false" />
                {name}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Projects({ result }: { result: ProjectsResult }) {
  if (!result.projects.length)
    return (
      <p>
        Os projetos estão no{' '}
        <a href={person.github} {...external}>
          GitHub
          <NewTab />
        </a>
        .
      </p>
    );
  return (
    <ul className="p-projects">
      {result.projects.map((p) => (
        <li key={p.id}>
          <a href={p.url} {...external}>
            {p.title}
            <NewTab />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Contact() {
  return (
    <>
      <p>{contact.lead}</p>
      <ul className="p-channels">
        {channels.map(({ id, label, detail, href, Icon, external: newTab }, i) => (
          <li key={id} data-main={i === 0 || undefined}>
            <a href={href} {...(newTab ? external : {})}>
              <Icon aria-hidden="true" focusable="false" />
              <span>
                <b>{label}</b>
                <span>{detail}</span>
              </span>
              {newTab && <NewTab />}
            </a>
          </li>
        ))}
      </ul>
      <CopyEmail email={person.email} />
    </>
  );
}
