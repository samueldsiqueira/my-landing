import { Play } from '@/components/play/Play';
import { Contact, Projects, Skills } from '@/components/play/Sections';
import { anchors, captions, facts, stops } from '@/content/game';
import { stages } from '@/content/journey';
import { about, person } from '@/content/profile';
import { getProjects } from '@/lib/vercel';

// Regenera a página a cada hora, para entrarem projetos novos sem novo deploy.
export const revalidate = 3600;

/** O que ele faz com as tecnologias vem antes da lista delas. */
function Magic() {
  return (
    <>
      {about
        .filter((a) => a.id !== 'analista')
        .map((a) => (
          <p key={a.id}>
            <strong>{a.title}:</strong> {a.text}
          </p>
        ))}
      <Skills />
    </>
  );
}

export default async function GamePage() {
  const projects = await getProjects();
  const live = projects.projects.length > 0;
  return (
    <>
      <noscript>
        <style>{'.p-stage { display: none; }'}</style>
        <p className="p-loading">
          <span>
            O jogo precisa de JavaScript. <a href="/jogo/texto">Leia a versão em texto</a>.
          </span>
        </p>
      </noscript>
      <Play
        name={person.name}
        stops={stops}
        captions={live ? captions : { ...captions, projetos: { ...captions.projetos, text: 'Meus projetos no GitHub' } }}
        anchors={anchors}
        facts={facts}
        panels={{
          grimorio: { title: 'Grimório', body: <Magic /> },
          projetos: { title: live ? 'Projetos no ar' : 'Projetos', body: <Projects result={projects} /> },
          contato: { title: stages.find((s) => s.id === 'contato')!.title, body: <Contact /> },
        }}
      />
    </>
  );
}
