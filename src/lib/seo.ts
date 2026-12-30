import { education, jobs, person, siteUrl, skillGroups } from '@/content/profile';
import { services } from '@/content/services';

/** Dados estruturados de quem assina o site (as duas páginas). */
export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${siteUrl}/#samuel`,
  name: person.name,
  jobTitle: jobs[0].title,
  worksFor: { '@type': 'Organization', name: jobs[0].company },
  alumniOf: education.map((item) => ({ '@type': 'CollegeOrUniversity', name: item.institution })),
  description: person.summary,
  url: siteUrl,
  image: `${siteUrl}/og.png`,
  email: `mailto:${person.email}`,
  sameAs: [person.linkedin, person.github],
  knowsAbout: skillGroups.flatMap((group) => group.items.map((item) => item.name)),
};

/** Os serviços oferecidos na landing. */
export const servicesJsonLd = services.map((service) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: service.name,
  description: service.result,
  provider: { '@id': `${siteUrl}/#samuel` },
}));

export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });
