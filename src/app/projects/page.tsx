import type { Metadata } from 'next';
import { ProjectsCatalog } from '@/components/ProjectsCatalog';
import { getProjects } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Проекты — АХМА',
  description:
    'Портфолио архитектурного бюро АХМА: частные виллы и загородные резиденции, коттеджные посёлки, отели и курорты.',
  openGraph: {
    title: 'Проекты — АХМА',
    description: 'Частные виллы, резиденции, отели и курорты от архитектурного бюро АХМА.',
    type: 'website',
  },
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main>
      <section className="page-title-block container">
        <h1>Проекты</h1>
      </section>

      <ProjectsCatalog projects={projects} />
    </main>
  );
}
