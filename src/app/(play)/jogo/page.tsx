import { Play } from '@/components/play/Play';
import { Contact, Projects, Skills } from '@/components/play/Sections';
import { anchors, captions, facts, stops } from '@/content/game';
import { stages } from '@/content/journey';
import { person } from '@/content/profile';
import { getProjects } from '@/lib/vercel';

// Regenera a página a cada hora, para entrarem projetos novos sem novo deploy.
export const revalidate = 3600;

export default async function GamePage() {
  const projects = await getProjects();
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
        captions={captions}
        anchors={anchors}
        facts={facts}
        panels={{
          grimorio: { title: 'Grimório', body: <Skills /> },
          projetos: { title: 'Projetos no ar', body: <Projects result={projects} /> },
          contato: { title: stages.find((s) => s.id === 'contato')!.title, body: <Contact /> },
        }}
      />
    </>
  );
}
