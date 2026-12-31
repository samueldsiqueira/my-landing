// Serviços da landing page. Só fatos: "proof" aponta para um trabalho que existe (empregos em
// profile.ts, a startup em landing.ts, este site, projetos que o Samuel confirmou), e os exemplos de
// "result" descrevem o serviço, não um cliente.
import { person } from './profile';

export interface Service {
  id: string;
  name: string;
  /** O que muda para quem contrata. */
  result: string;
  /** De onde vem a experiência. */
  proof: string;
  /** Usado no lugar de `proof` quando a seção "Projetos no ar" está na página. */
  proofWithProjects?: string;
  tools: string[];
  /** Texto do link e começo da conversa no WhatsApp. */
  ask: string;
  message: string;
}

export const services: Service[] = [
  {
    id: 'automacao',
    name: 'Automação de processos',
    result:
      'Tarefas que alguém repete todo dia, como copiar dados entre telas, baixar relatórios e preencher formulários, passam a rodar sozinhas.',
    proof: 'Já fiz: na TIM, automatizei processos legados da engenharia de telecomunicações, com coleta automática de dados na web (web scraping).',
    tools: ['Python', 'JavaScript', 'Playwright', 'Puppeteer', 'Selenium'],
    ask: 'Falar sobre automação',
    message: 'Olá, Samuel! Vi o seu site e quero automatizar um processo.',
  },
  {
    id: 'integracao',
    name: 'Integração de sistemas',
    result: 'Dois sistemas que não se falam passam a trocar dados direto, sem planilha no meio.',
    proof: 'Faço hoje: no SENAI Soluções Digitais, trabalho com integração entre plataformas em sistemas da área da saúde.',
    tools: ['Node.js', 'FastAPI', 'RabbitMQ', 'PostgreSQL'],
    ask: 'Falar sobre integração',
    message: 'Olá, Samuel! Vi o seu site e preciso integrar sistemas.',
  },
  {
    id: 'web',
    name: 'Sites e sistemas web',
    result: 'Do levantamento de requisitos ao sistema no ar.',
    proof: 'Veja: este site e o jogo que vive nele.',
    proofWithProjects: 'Veja: este site, o jogo que vive nele e os projetos no ar, mais abaixo.',
    tools: ['TypeScript', 'React', 'Next.js', 'Node.js'],
    ask: 'Falar sobre um site ou sistema',
    message: 'Olá, Samuel! Vi o seu site e quero criar um site ou sistema.',
  },
  {
    id: 'sensores',
    name: 'Automação com sensores',
    result:
      'Sensores medem condições como temperatura e umidade. Os equipamentos ligam e desligam sozinhos, e os dados chegam até você.',
    proof:
      'Faço hoje: na Pedra Negra Agrosystems, startup que fundei com dois sócios, usamos ESP32 e sensores para ligar a bomba da irrigação e medir a temperatura de colmeias e a umidade da composteira.',
    tools: ['ESP32', 'sensores'],
    ask: 'Falar sobre sensores',
    message: 'Olá, Samuel! Vi o seu site e quero um projeto com sensores.',
  },
  {
    id: 'ia',
    name: 'Agentes de IA',
    result: 'Agentes ligados aos seus sistemas, para tirar etapas manuais de um processo.',
    // Dois exemplos entre outros. O jogo vai sem nome e sem detalhe.
    proof:
      'Faço hoje, em vários projetos: num jogo online, oito agentes cuidam do código, dos requisitos aos testes, e eu decido o que entra. No SkillGuard, ferramenta de segurança que fiz em um curso de IA, um agente corrige as regras e outro tenta burlar cada correção.',
    tools: ['Claude Code', 'Gemini', 'Kiro', 'Antigravity'],
    ask: 'Falar sobre agentes de IA',
    message: 'Olá, Samuel! Vi o seu site e quero usar agentes de IA.',
  },
];

/** Link do WhatsApp com a mensagem já escrita. */
export const whatsappLink = (text: string) => `${person.whatsapp.href}?text=${encodeURIComponent(text)}`;
