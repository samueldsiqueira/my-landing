// Os lugares do jogo e o que o Samuel fez em cada um. Os fatos vêm de profile.ts; aqui ficam o nome do lugar e
// as tarefas resumidas, usados no jogo (game.ts) e na versão em texto.
import type { SceneId } from './profile';

export interface Stage {
  id: SceneId;
  /** Nome do lugar no mapa. */
  place: string;
  title: string;
  tasks: string[];
}

export const stages: Stage[] = [
  {
    id: 'origem',
    place: 'Taverna dos Jogadores',
    title: 'O código do MMO',
    tasks: [
      'Encontrar o código-fonte do jogo num fórum',
      'Ler, testar e aprender até o código funcionar',
      'Fazer o jogo rodar em diversas ocasiões',
    ],
  },
  {
    id: 'indra',
    place: 'Guilda do Suporte',
    title: 'Suporte para o mundo todo',
    tasks: [
      'Suporte especializado em softwares Microsoft para uma multinacional com mais de 50 mil funcionários',
      'Atender usuários no Brasil, na América Latina, nos EUA e na Europa',
      'Analisar mais de 20 requisições por dia, com melhoria contínua',
      'Criar novos padrões e processos de atendimento',
    ],
  },
  {
    id: 'faculdade',
    place: 'Torre da Universidade',
    title: 'Análise e Desenvolvimento de Sistemas',
    tasks: [
      'Ingressar na graduação em fevereiro de 2022',
      'Cursar até julho de 2024, na área de Tecnologia da Informação',
      'Conciliar os estudos com o suporte na Indra e com o estágio na TIM',
    ],
  },
  {
    id: 'tim',
    place: 'Torres de Transmissão',
    title: 'Automação na engenharia de telecom',
    tasks: [
      'Analisar processos internos repetitivos da engenharia de telecomunicações',
      'Automatizar processos legados com Python e JavaScript',
      'Web scraping com Playwright e Selenium',
      'Melhorar a eficiência operacional com automação inteligente',
    ],
  },
  {
    id: 'senai',
    place: 'Santuário da Saúde',
    title: 'Sistemas para a saúde',
    tasks: [
      'Análise técnica e integrações de sistemas',
      'Evoluir e manter sistemas voltados à área da saúde',
      'Definir requisitos, melhorar processos e integrar plataformas',
      'Alinhar tecnologia, desempenho e conformidade técnica',
    ],
  },
  {
    id: 'educacao',
    place: 'Laboratório Virtual',
    title: 'Tecnologia para a educação',
    tasks: [
      'Atuar em projetos de tecnologia para a educação',
      'Trabalhar com o Moodle, ambiente virtual de aprendizagem',
      'Laboratórios de realidade virtual com Unity',
      'Simuladores para a área da educação com Unity',
    ],
  },
  {
    id: 'contato',
    place: 'Acampamento',
    title: 'Próxima missão: a sua',
    tasks: [],
  },
];
