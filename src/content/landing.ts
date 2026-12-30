// Textos da landing page que não são currículo (este fica em profile.ts) nem serviço (services.ts).
// Só entram fatos confirmados pelo Samuel ou pelo LinkedIn dele.

export const hero = {
  title: 'Faço seus sistemas conversarem e tiro o trabalho repetitivo das suas mãos.',
  /** Trecho do título que o rebocador puxa (visitors/scenes.ts). */
  tow: 'o trabalho repetitivo',
  lead: "Sou Samuel D' Siqueira, desenvolvedor e Analista de Sistemas no SENAI Soluções Digitais. Como consultor, crio automações, integrações, sistemas web e agentes de IA.",
} as const;

/** Resumo de cada emprego (id de `jobs`), na ordem do caminho: o primeiro emprego vem primeiro. */
export const path = [
  {
    job: 'indra',
    role: 'Suporte técnico e, a partir de dez/2017, suporte nível 2',
    text: 'Mais de 20 requisições por dia, de usuários no Brasil, na América Latina, nos EUA e na Europa.',
  },
  {
    job: 'tim',
    role: 'Estágio em desenvolvimento de software',
    text: 'Automações para a engenharia de telecomunicações com Python e JavaScript.',
  },
  {
    job: 'senai',
    role: 'Analista de Sistemas',
    text: 'Na saúde, requisitos, integrações e evolução de sistemas. Na educação, em 2026, Moodle, realidade virtual e simuladores em Unity.',
  },
] as const;

/** Convite para conversar logo depois da experiência, quando a prova acabou de ser lida. */
export const afterPath = 'Precisa de alguém com essa experiência?';

/**
 * Startup do Samuel: não é emprego nem cliente, por isso fica fora de `jobs`. Os projetos são
 * privados: aqui entra só o tema de cada um, sem nome de código nem detalhe técnico.
 */
export const startup = {
  name: 'Pedra Negra Agrosystems',
  text: 'Startup que fundei com dois sócios. Criamos tecnologia para o campo.',
  building: [
    'Estação meteorológica para o campo',
    'Monitoramento de água e irrigação',
    'Aplicativo para grupos que cuidam juntos de composteiras',
  ],
} as const;

export const play = {
  title: 'Prefere jogar?',
  text: 'Minha carreira também é um jogo em pixel art, em que cada emprego é uma missão. Roda aqui mesmo, no navegador.',
  action: 'Jogar minha história',
} as const;

export const contactLanding = {
  title: 'Me conte o que você quer resolver.',
  message: 'Olá, Samuel! Vi o seu site e quero conversar sobre um projeto.',
} as const;
