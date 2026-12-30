import { Play } from '@/components/play/Play';
import { person } from '@/content/profile';
import { stages } from '@/content/journey';
import { formatMonth } from '@/lib/dates';

export default function Preview() {
  const quest = stages.find((q) => q.id === 'indra')!;
  const job = quest.job!;
  return (
    <Play
      name={person.name}
      mission={{ company: job.company, period: `${formatMonth(job.start)} a ${formatMonth(job.end!)}`, tasks: quest.tasks ?? [] }}
    />
  );
}
