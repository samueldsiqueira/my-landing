// O que o jogo diz em cada parada. Os fatos vêm de profile.ts, journey.ts e landing.ts; aqui só se monta a
// frase. Roda no servidor: o navegador recebe pronto.
import type { PlaceId } from '@/play/art';
import type { Facts } from '@/play/facts';
import { formatMonth } from '@/lib/dates';
import { stages } from './journey';
import { startup } from './landing';
import { education, jobs, scenes } from './profile';

export interface Stop {
  id: PlaceId;
  /** Nome do lugar no mapa. */
  place: string;
  /** Empresa, curso ou assunto, com o período. */
  what: string;
  /** "para seguir até ..." depois da missão. */
  next: string;
  /** Placar da missão: o que se conta, e a explicação curta. */
  mission?: { label: string; brief: string };
  /** Fala do fim da missão. */
  card?: { title: string; who?: string; text: string; badge?: string; tasks: string[] };
}

const job = (id: string) => jobs.find((j) => j.id === id)!;
const tasks = (id: string) => stages.find((s) => s.id === id)!.tasks;
const place = (id: string) => stages.find((s) => s.id === id)!.place;
const span = (j: { start: string; end: string | null }) => (j.end ? `${formatMonth(j.start)} a ${formatMonth(j.end)}` : `desde ${formatMonth(j.start)}`);

const [indra, tim, senai] = [job('indra'), job('tim'), job('senai')];
const course = education[0];
const field = course.course.replace(/^Tecnologia em /, '');

export const stops: Stop[] = [
  {
    id: 'origem', place: place('origem'), what: 'O começo', next: 'a guilda do suporte',
    mission: { label: 'Código', brief: 'Junte os pedaços e faça o jogo rodar.' },
    card: { title: 'O jogo rodou', text: 'Num fórum, encontrei o código-fonte do jogo MMO que eu jogava. Li, testei e aprendi até fazer ele rodar, em diversas ocasiões.', tasks: tasks('origem') },
  },
  {
    id: 'indra', place: place('indra'), what: `${indra.company}, ${span(indra)}`, next: 'a universidade',
    mission: { label: 'Chamados', brief: 'Eram mais de 20 por dia. Resolva 10.' },
    card: { title: 'Missão cumprida', who: indra.company, text: `suporte de ${span(indra)}, para usuários no Brasil, na América Latina, nos EUA e na Europa.`, tasks: tasks('indra') },
  },
  {
    id: 'faculdade', place: place('faculdade'), what: `${course.institution}, ${span(course)}`, next: 'as torres da TIM',
    mission: { label: 'Mês', brief: `Estudos e trabalho: mantenha as chamas acesas até ${formatMonth(course.end)}.` },
    card: { title: 'Chamas acesas até o fim', who: course.institution, text: `${field}, de ${span(course)}, junto com o suporte na ${indra.company} e depois com o estágio na TIM.`, tasks: tasks('faculdade') },
  },
  {
    id: 'tim', place: place('tim'), what: `${tim.company}, ${span(tim)}`, next: 'o SENAI',
    mission: { label: 'Robôs', brief: 'Faça 3 formulários em cada esteira: o robô aprende e assume.' },
    card: { title: 'Agora eles trabalham sozinhos', who: tim.company, text: `estágio em desenvolvimento de software, de ${span(tim)}, automatizando processos repetitivos.`, tasks: tasks('tim') },
  },
  {
    id: 'senai', place: place('senai'), what: `${senai.company}, ${span(senai)}`, next: 'o laboratório',
    mission: { label: 'Ligações', brief: 'Leve o fio de luz de cada cristal até o par dele.' },
    card: { title: 'Tudo conectado', who: senai.company, text: `${senai.title} ${span(senai)}, com integrações e sistemas voltados à saúde.`, badge: 'Emprego atual', tasks: tasks('senai') },
  },
  {
    id: 'educacao', place: place('educacao'), what: `${senai.company}, projetos de educação`, next: 'o campo da Pedra Negra',
    mission: { label: 'Argolas', brief: 'Voe por dentro das argolas.' },
    card: { title: 'Voo completo', who: senai.company, text: 'também trabalho em projetos de tecnologia para a educação, com Moodle, realidade virtual e simuladores em Unity.', badge: 'Emprego atual', tasks: tasks('educacao') },
  },
  { id: 'pedra-negra', place: 'Campo da Pedra Negra', what: `${startup.name}, startup`, next: 'o acampamento' },
  { id: 'contato', place: place('contato'), what: 'Tecnologias, projetos e contato', next: '' },
];

const farm = (id: (typeof startup.projects)[number]['id']) => startup.projects.find((p) => p.id === id)!;

/** Legenda do que está diante do mago nos lugares sem missão. */
export const captions: Record<string, { title: string; text: string }> = {
  placa: { title: startup.name, text: startup.text },
  ...Object.fromEntries(startup.projects.map(({ id, name, text }) => [id, { title: name, text }])),
  // A composteira do cenário conta os dois projetos: o sensor e o site.
  composteira: { title: farm('composteira').name, text: `${farm('composteira').text} ${farm('comunidade').text}` },
  grimorio: { title: 'Grimório', text: 'As tecnologias que eu uso' },
  projetos: { title: 'Mural', text: 'Projetos que estão no ar' },
  contato: { title: 'Fogueira', text: 'Senta aí, vamos conversar' },
};

/** Âncora do endereço → parada, com os apelidos antigos. As do acampamento já abrem o painel. */
export const anchors: Record<string, { place: PlaceId; panel?: string }> = {
  ...Object.fromEntries(
    scenes.flatMap(({ id, aliases }) => {
      const stop = stops.find((s) => s.id === id);
      const to = id === 'inicio' ? { place: 'origem' as const } : stop && id !== 'contato' ? { place: stop.id } : { place: 'contato' as const, panel: id };
      return [id, ...aliases].map((a) => [a, to]);
    }),
  ),
  'pedra-negra': { place: 'pedra-negra' },
  startup: { place: 'pedra-negra' },
};

export const facts: Facts = { course: { start: course.start, end: course.end }, indraEnd: indra.end!, timStart: tim.start };
