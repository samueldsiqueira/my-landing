import { Landing } from '@/components/landing/Landing';
import { currentMonth } from '@/lib/dates';
import { getProjects } from '@/lib/vercel';

// Regenera a página a cada hora: projetos novos e durações atualizadas sem novo deploy.
export const revalidate = 3600;

export default async function Home() {
  return <Landing projects={await getProjects()} asOf={currentMonth()} />;
}
