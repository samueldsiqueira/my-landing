// Tecnologias, projetos e contato: o mesmo conteúdo no acampamento do jogo e na versão em texto.
import { FaGithub, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';
import { FiMail } from 'react-icons/fi';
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
  if (result.status !== 'ok' || !result.projects.length)
    return (
      <p>
        {result.status === 'error' ? 'A lista não carregou agora. ' : ''}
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

const CHANNELS = [
  { label: 'WhatsApp', detail: person.whatsapp.display, href: person.whatsapp.href, Icon: FaWhatsapp, ext: true },
  { label: 'E-mail', detail: person.email, href: `mailto:${person.email}`, Icon: FiMail, ext: false },
  { label: 'LinkedIn', detail: 'samuel-d-siqueira', href: person.linkedin, Icon: FaLinkedinIn, ext: true },
  { label: 'GitHub', detail: person.githubUser, href: person.github, Icon: FaGithub, ext: true },
];

export function Contact() {
  return (
    <>
      <p>{contact.lead}</p>
      <ul className="p-channels">
        {CHANNELS.map(({ label, detail, href, Icon, ext }, i) => (
          <li key={label} data-main={i === 0 || undefined}>
            <a href={href} {...(ext ? external : {})}>
              <Icon aria-hidden="true" focusable="false" />
              <span>
                <b>{label}</b>
                <span>{detail}</span>
              </span>
              {ext && <NewTab />}
            </a>
          </li>
        ))}
      </ul>
      <CopyEmail email={person.email} />
    </>
  );
}
