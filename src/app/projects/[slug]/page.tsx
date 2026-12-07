import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LightboxButton } from '@/components/LightboxButton';
import { getProjectBySlug, getProjects } from '@/lib/content';
import type { LightboxItem } from '@/types/content';

interface ProjectDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({ params }: ProjectDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: 'Проект — АХМА' };
  }
  return {
    title: `${project.title} — АХМА`,
    description:
      project.concept[0] ||
      'Детальный обзор архитектурного проекта бюро АХМА: концепция, характеристики, планировки и визуализации.',
    openGraph: {
      title: `${project.title} — АХМА`,
      description: project.concept[0] || project.title,
      type: 'article',
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailProps) {
  const { slug } = await params;
  const projects = await getProjects();
  const idx = projects.findIndex((p) => p.id === slug);
  if (idx === -1) {
    notFound();
  }

  const project = projects[idx];
  const nextProject = projects[(idx + 1) % projects.length];

  // Collect all lightbox images on the page in DOM order so prev/next matches cleanly
  const lightboxItems: LightboxItem[] = [
    { src: project.hero, caption: project.title, noDim: false },
  ];

  const rowStartIndices: number[][] = [];
  for (const row of project.gallery) {
    const indices: number[] = [];
    for (const img of row.items) {
      indices.push(lightboxItems.length);
      lightboxItems.push({
        src: img.src,
        caption: `${project.title} · ${img.caption}`,
        noDim: img.noDim,
      });
    }
    rowStartIndices.push(indices);
  }

  return (
    <main id="project-page-root">
      <section className="case-hero" aria-label="Обложка проекта">
        <LightboxButton
          items={lightboxItems}
          index={0}
          className="case-hero__btn"
          ariaLabel={`Открыть обложку проекта: ${project.title}`}
        >
          <img decoding="async" src={project.hero} alt={project.title} />
        </LightboxButton>
        <div className="case-hero__vignette" aria-hidden="true" />
      </section>

      <section className="container">
        <div className="case-overview">
          <h1 className="display-heading">{project.title}</h1>
          <div className="case-specs">
            {project.specs.map((spec) => (
              <div key={spec.label} className="case-specs__row">
                <p>{spec.label}</p>
                <p>{spec.value}</p>
              </div>
            ))}
          </div>
          <div className="case-concept">
            <h2 className="display-sm">Концепция</h2>
            {project.concept.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="case-gallery">
          {project.gallery.map((row, rowIdx) => {
            if (row.type === 'pair') {
              return (
                <div key={`row-${rowIdx}`} className="case-gallery__pair">
                  {row.items.map((img, itemIdx) => (
                    <figure
                      key={img.src}
                      className={
                        img.noDim
                          ? 'case-gallery__pair-item case-gallery__plan-item'
                          : 'case-gallery__pair-item'
                      }
                    >
                      <LightboxButton
                        items={lightboxItems}
                        index={rowStartIndices[rowIdx][itemIdx]}
                        ariaLabel={`Увеличить: ${img.caption}`}
                      >
                        <img decoding="async" src={img.src} alt={img.caption} loading="lazy" />
                      </LightboxButton>
                    </figure>
                  ))}
                </div>
              );
            }

            const img = row.items[0];
            if (!img) return null;
            return (
              <figure
                key={`row-${rowIdx}`}
                className={
                  img.noDim ? 'case-gallery__wide case-gallery__plan-item' : 'case-gallery__wide'
                }
              >
                <LightboxButton
                  items={lightboxItems}
                  index={rowStartIndices[rowIdx][0]}
                  ariaLabel={`Увеличить: ${img.caption}`}
                >
                  <img decoding="async" src={img.src} alt={img.caption} loading="lazy" />
                </LightboxButton>
              </figure>
            );
          })}

          {project.video ? (
            <figure className="case-video">
              <video
                controls
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={project.hero}
              >
                <source src={project.video} type="video/mp4" />
              </video>
            </figure>
          ) : null}
        </div>

        <nav className="case-nav" aria-label="Навигация по проектам">
          <Link href="/projects">←&nbsp;&nbsp;Все проекты</Link>
          <Link href={`/projects/${nextProject.id}`}>{nextProject.title}&nbsp;&nbsp;→</Link>
        </nav>
      </section>
    </main>
  );
}
