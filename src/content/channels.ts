// Os contatos com o ícone de cada um: a mesma lista na landing, no jogo e na versão em texto.
import type { IconType } from 'react-icons';
import { FaGithub, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';
import { FiMail } from 'react-icons/fi';
import { person } from './profile';

export interface Channel {
  id: 'whatsapp' | 'email' | 'linkedin' | 'github';
  label: string;
  detail: string;
  href: string;
  Icon: IconType;
  /** Abre em nova aba. */
  external: boolean;
}

export const channels: Channel[] = [
  { id: 'whatsapp', label: 'WhatsApp', detail: person.whatsapp.display, href: person.whatsapp.href, Icon: FaWhatsapp, external: true },
  { id: 'email', label: 'E-mail', detail: person.email, href: `mailto:${person.email}`, Icon: FiMail, external: false },
  { id: 'linkedin', label: 'LinkedIn', detail: 'samuel-d-siqueira', href: person.linkedin, Icon: FaLinkedinIn, external: true },
  { id: 'github', label: 'GitHub', detail: person.githubUser, href: person.github, Icon: FaGithub, external: true },
];
