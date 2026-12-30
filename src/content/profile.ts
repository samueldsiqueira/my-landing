import type { IconType } from 'react-icons';
import { DiMsqlServer } from 'react-icons/di';
import { FaMasksTheater } from 'react-icons/fa6';
import { TbGhost2, TbRocket, TbTemperature } from 'react-icons/tb';
import {
  SiClaude,
  SiCss,
  SiDocker,
  SiEspressif,
  SiFastapi,
  SiGit,
  SiGooglegemini,
  SiHtml5,
  SiJavascript,
  SiLinux,
  SiMariadb,
  SiMoodle,
  SiNextdotjs,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPuppeteer,
  SiPython,
  SiRabbitmq,
  SiReact,
  SiSelenium,
  SiTypescript,
  SiUnity,
  SiVuedotjs,
} from 'react-icons/si';

export const person = {
  name: "Samuel D' Siqueira",
  givenName: 'Samuel',
  familyName: "D' Siqueira",
  roles: ['Desenvolvedor de Software', 'Analista de Sistemas', 'Especialista em IA'],
  summary: 'Analista de Sistemas e desenvolvedor de software. Integra sistemas nas áreas de saúde e educação e cria agentes de IA.',
  email: 'samueldsiqueira@gmail.com',
  whatsapp: { display: '(22) 99233-5107', href: 'https://wa.me/5522992335107' },
  linkedin: 'https://www.linkedin.com/in/samuel-d-siqueira',
  github: 'https://github.com/samueldsiqueira',
  githubUser: 'samueldsiqueira',
} as const;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://my-landing-olive.vercel.app';

/** Etapas da jornada, na ordem do caminho. `aliases`: âncoras antigas e em português. */
export const scenes = [
  { id: 'inicio', label: 'Início', aliases: ['home'] },
  { id: 'origem', label: 'Origem', aliases: ['sobre', 'about'] },
  { id: 'indra', label: 'Guilda do Suporte', aliases: ['experiencia', 'experience'] },
  { id: 'faculdade', label: 'Universidade', aliases: ['formacao', 'academia', 'universidade'] },
  { id: 'tim', label: 'Torres de Transmissão', aliases: ['torres'] },
  { id: 'senai', label: 'Santuário da Saúde', aliases: ['atual', 'santuario'] },
  { id: 'educacao', label: 'Laboratório Virtual', aliases: ['laboratorio', 'simuladores'] },
  { id: 'grimorio', label: 'Grimório', aliases: ['tecnologias', 'skills'] },
  { id: 'projetos', label: 'Missões secundárias', aliases: ['projects'] },
  { id: 'contato', label: 'Próxima missão', aliases: ['contact'] },
] as const;

export type SceneId = (typeof scenes)[number]['id'];

export const about = [
  {
    id: 'analista',
    title: 'Analista de Sistemas',
    text: 'Minha carreira é focada em implementações estratégicas na interseção entre tecnologia e saúde.',
  },
  {
    id: 'desenvolvimento',
    title: 'Desenvolvimento',
    text: 'Atualmente, dedico-me a integrar soluções avançadas, incluindo agentes de Inteligência Artificial, para otimizar processos e criar valor.',
  },
  {
    id: 'consultoria',
    title: 'Consultoria',
    text: 'Também desenvolvo projetos de software como consultor para terceiros, buscando sempre aplicar as tecnologias mais atuais.',
  },
] as const;

export interface Skill {
  name: string;
  icon: IconType;
}

export interface SkillGroup {
  id: string;
  label: string;
  items: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'linguagens',
    label: 'Linguagens',
    items: [
      { name: 'TypeScript', icon: SiTypescript },
      { name: 'JavaScript', icon: SiJavascript },
      { name: 'Python', icon: SiPython },
      { name: 'PHP', icon: SiPhp },
      { name: 'HTML', icon: SiHtml5 },
      { name: 'CSS', icon: SiCss },
    ],
  },
  {
    id: 'frameworks',
    label: 'Frameworks e runtime',
    items: [
      { name: 'React', icon: SiReact },
      { name: 'Next.js', icon: SiNextdotjs },
      { name: 'Vue.js', icon: SiVuedotjs },
      { name: 'Node.js', icon: SiNodedotjs },
      { name: 'FastAPI', icon: SiFastapi },
    ],
  },
  {
    id: 'ia',
    label: 'IA e agentes',
    items: [
      { name: 'Claude Code', icon: SiClaude },
      { name: 'Gemini', icon: SiGooglegemini },
      { name: 'Kiro', icon: TbGhost2 },
      { name: 'Antigravity', icon: TbRocket },
    ],
  },
  {
    id: 'hardware',
    label: 'Hardware e sensores',
    items: [
      { name: 'ESP32', icon: SiEspressif },
      { name: 'Sensores', icon: TbTemperature },
    ],
  },
  {
    id: 'educacao',
    label: 'Educação e realidade virtual',
    items: [
      { name: 'Moodle', icon: SiMoodle },
      { name: 'Unity', icon: SiUnity },
    ],
  },
  {
    id: 'automacao',
    label: 'Automação e testes',
    items: [
      { name: 'Playwright', icon: FaMasksTheater },
      { name: 'Puppeteer', icon: SiPuppeteer },
      { name: 'Selenium', icon: SiSelenium },
    ],
  },
  {
    id: 'infra',
    label: 'Dados, filas e infraestrutura',
    items: [
      { name: 'PostgreSQL', icon: SiPostgresql },
      { name: 'SQL Server', icon: DiMsqlServer },
      { name: 'MariaDB', icon: SiMariadb },
      { name: 'RabbitMQ', icon: SiRabbitmq },
      { name: 'Docker', icon: SiDocker },
      { name: 'Git', icon: SiGit },
      { name: 'Linux', icon: SiLinux },
    ],
  },
];

export interface Job {
  id: string;
  title: string;
  company: string;
  type: string;
  location: string;
  /** Mês de início no formato AAAA-MM. */
  start: string;
  /** Mês de término no formato AAAA-MM; null para o emprego atual. */
  end: string | null;
  description: string[];
  /** Funções na mesma empresa, da primeira para a última, com o mês em que cada uma começou. */
  roles?: { title: string; start: string }[];
  note?: string;
}

/** Do mais recente para o mais antigo. */
export const jobs: Job[] = [
  {
    id: 'senai',
    title: 'Analista de Sistemas',
    company: 'SENAI Soluções Digitais',
    type: 'Tempo integral',
    location: 'Remota',
    start: '2024-11',
    end: null,
    description: [
      'Atuo como Analista de Sistemas, com foco em análise técnica, integrações de sistemas e apoio ao desenvolvimento de soluções corporativas.',
      'Participo da evolução e manutenção de sistemas voltados à área da saúde, contribuindo com a definição de requisitos, melhoria de processos e integração entre plataformas.',
      'Busco sempre alinhar tecnologia, desempenho e conformidade técnica, garantindo soluções eficientes e seguras.',
    ],
  },
  {
    id: 'tim',
    title: 'Estagiário de Desenvolvimento de Software',
    company: 'TIM Brasil',
    type: 'Estágio',
    location: 'Híbrida',
    start: '2022-11',
    end: '2024-11',
    description: [
      'Integrante da equipe de engenharia de telecomunicações, minha função envolveu a análise de processos internos repetitivos para desenvolver automações eficientes.',
      'Desenvolvi projetos de automação de processos legados, empregando habilidades em Python e JavaScript, utilizando bibliotecas como Playwright e Selenium para web scraping.',
      'Meu papel visou melhorar a eficiência operacional e contribuir para a inovação contínua por meio da automação inteligente.',
    ],
  },
  {
    id: 'indra',
    title: 'Analista de Suporte Nível 2',
    company: 'Indra',
    type: 'Tempo integral',
    location: 'Presencial',
    start: '2014-12',
    end: '2022-07',
    roles: [
      { title: 'Analista de Suporte Técnico', start: '2014-12' },
      { title: 'Analista de Suporte Nível 2', start: '2017-12' },
    ],
    description: [
      'Execução de suporte especializado em softwares Microsoft (ligados ao desenvolvimento, bibliotecas e extensões) para uma multinacional com mais de 50 mil funcionários.',
      'Atendimento personalizado para usuários lotados no Brasil, América Latina, EUA e Europa.',
      'Acompanhamento e análise de mais de 20 requisições por dia, avaliando desvios com base no conceito de melhoria contínua (Gestão da Qualidade).',
      'Desenvolvimento de novos padrões e processos para otimização do atendimento.',
    ],
    note: 'Esta função engloba a função anterior de "Analista de Suporte Técnico".',
  },
];

export interface Education {
  id: string;
  institution: string;
  course: string;
  field: string;
  /** Mês de início no formato AAAA-MM. */
  start: string;
  /** Mês de término no formato AAAA-MM. */
  end: string;
}

export const education: Education[] = [
  {
    id: 'ucam',
    institution: 'Universidade Candido Mendes',
    course: 'Tecnologia em Análise e Desenvolvimento de Sistemas',
    field: 'Tecnologia da Informação',
    start: '2022-02',
    end: '2024-07',
  },
];

export const contact = {
  title: 'Fale comigo',
  lead: 'Projetos, consultoria ou oportunidades: escolha o canal.',
} as const;
