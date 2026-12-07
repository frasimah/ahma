'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Project, ProjectCategory } from '@/types/content';

interface ProjectsCatalogProps {
  projects: Project[];
}

type FilterValue = 'all' | ProjectCategory;

interface FeedRow {
  type: 'wide' | 'pair';
  items: Project[];
}

export function ProjectsCatalog({ projects }: ProjectsCatalogProps) {
  const [filter, setFilter] = useState<FilterValue>('all');

  useEffect(() => {
    window.ScrollTrigger?.refresh();
    window.__AHMA_LENIS__?.resize();
  }, [filter]);

  // Reproduce exact layout cadence: wide -> pair -> wide -> pair ...
  const rows: FeedRow[] = [];
  let cursor = 0;
  let expectWide = true;
  while (cursor < projects.length) {
    if (expectWide) {
      rows.push({ type: 'wide', items: [projects[cursor]] });
      cursor += 1;
    } else {
      rows.push({ type: 'pair', items: projects.slice(cursor, cursor + 2) });
      cursor += 2;
    }
    expectWide = !expectWide;
  }

  return (
    <section className="container" aria-label="Каталог проектов">
      <nav className="projects-page__filters" aria-label="Категории проектов">
        <button
          type="button"
          className={
            filter === 'all' ? 'projects-page__filter is-active' : 'projects-page__filter'
          }
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          Все
        </button>
        <button
          type="button"
          className={
            filter === 'villas' ? 'projects-page__filter is-active' : 'projects-page__filter'
          }
          aria-pressed={filter === 'villas'}
          onClick={() => setFilter('villas')}
        >
          Виллы и дома
        </button>
        <button
          type="button"
          className={
            filter === 'public' ? 'projects-page__filter is-active' : 'projects-page__filter'
          }
          aria-pressed={filter === 'public'}
          onClick={() => setFilter('public')}
        >
          Общественная функция
        </button>
        <Link href="/ahma-dom" className="projects-page__filter">
          АХМА ДОМ
        </Link>
      </nav>

      <div className="projects-feed">
        {rows.map((row, rowIndex) => {
          if (row.type === 'wide') {
            const project = row.items[0];
            const isHidden = filter !== 'all' && project.category !== filter;
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className={
                  isHidden
                    ? 'projects-feed__card projects-feed__card--wide is-hidden'
                    : 'projects-feed__card projects-feed__card--wide'
                }
                data-project-cat={project.category}
              >
                <img decoding="async" src={project.cover} alt={project.title} />
                <span className="project-plate">
                  <span className="project-plate__title">{project.title}</span>
                </span>
              </Link>
            );
          }

          const anyVisible = row.items.some((p) => filter === 'all' || p.category === filter);
          return (
            <div
              key={`pair-${rowIndex}`}
              className={anyVisible ? 'projects-feed__pair' : 'projects-feed__pair is-hidden'}
            >
              {row.items.map((project) => {
                const isHidden = filter !== 'all' && project.category !== filter;
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className={
                      isHidden
                        ? 'projects-feed__card projects-feed__card--half is-hidden'
                        : 'projects-feed__card projects-feed__card--half'
                    }
                    data-project-cat={project.category}
                  >
                    <img decoding="async" src={project.cover} alt={project.title} />
                    <span className="project-plate">
                      <span className="project-plate__title">{project.title}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
