'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MEDIA_GRID_CARDS, MEDIA_NEWS_SLUGS } from '@/data/media';
import type { Article } from '@/types/content';

interface MediaArchiveProps {
  articles: Article[];
}

export function MediaArchive({ articles }: MediaArchiveProps) {
  const newsArticles = MEDIA_NEWS_SLUGS.map((slug) =>
    articles.find((article) => article.id === slug),
  ).filter((item): item is Article => Boolean(item));

  const fallbackNews = newsArticles.length ? newsArticles : articles.slice(0, 3);
  const [activeSlug, setActiveSlug] = useState<string>(fallbackNews[0]?.id || 'archmoscow-2025');

  const activeNews =
    fallbackNews.find((item) => item.id === activeSlug) || fallbackNews[0] || articles[0];

  const col1Cards = MEDIA_GRID_CARDS.filter((c) => c.col === 1);
  const col1Large = col1Cards.find((c) => !c.inPair);
  const col1Pair = col1Cards.filter((c) => c.inPair);

  const col2Cards = MEDIA_GRID_CARDS.filter((c) => c.col === 2);
  const col2Pair = col2Cards.filter((c) => c.inPair);
  const col2Large = col2Cards.find((c) => !c.inPair);

  return (
    <>
      <section className="media-top container" aria-label="Новости бюро">
        <div className="media-news-list">
          {fallbackNews.map((item) => {
            const isActive = item.id === activeNews?.id;
            return (
              <article
                key={item.id}
                className={isActive ? 'media-news-item is-active' : 'media-news-item'}
                onMouseEnter={() => setActiveSlug(item.id)}
                onClick={(event) => {
                  const target = event.target as HTMLElement | null;
                  if (target?.closest('a')) return;
                  setActiveSlug(item.id);
                }}
              >
                <h2 className="media-news-item__title">{item.title}</h2>
                <Link href={`/media/${item.id}`} className="action-link">
                  <span className="action-link__icon" aria-hidden="true">
                    <img
                      decoding="async"
                      src="/assets/arrow-icon.svg"
                      alt=""
                      width={18}
                      height={18}
                    />
                  </span>
                  <span>Читать</span>
                </Link>
              </article>
            );
          })}
        </div>

        <div className="media-news-preview">
          {activeNews ? (
            <Link
              href={`/media/${activeNews.id}`}
              id="media-preview-link"
              aria-label="Перейти к выбранной новости"
            >
              <img
                decoding="async"
                id="media-preview-img"
                src={activeNews.cover}
                alt="Превью выбранной новости"
              />
            </Link>
          ) : null}
        </div>
      </section>

      <section className="media-grid container" id="media-articles" aria-label="Статьи и другие материалы">
        <div className="media-col">
          {col1Large ? (
            <Link href={`/media/${col1Large.slug}`} className="media-card media-card--large">
              <img
                decoding="async"
                className="media-card__img"
                src={col1Large.image}
                alt={col1Large.alt}
                loading="lazy"
              />
              <span className="media-card__overlay">
                <span className="media-card__title">{col1Large.title}</span>
                <span className="media-card__cta">+ Читать</span>
              </span>
            </Link>
          ) : null}

          <div className="media-pair">
            {col1Pair.map((card) => (
              <Link
                key={card.slug}
                href={`/media/${card.slug}`}
                className="media-card media-card--small"
              >
                <img
                  decoding="async"
                  className="media-card__img"
                  src={card.image}
                  alt={card.alt}
                  loading="lazy"
                />
                <span className="media-card__overlay">
                  <span className="media-card__title">{card.title}</span>
                  <span className="media-card__cta">+ Читать</span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="media-col">
          <div className="media-pair">
            {col2Pair.map((card) => (
              <Link
                key={card.slug}
                href={`/media/${card.slug}`}
                className="media-card media-card--small"
              >
                <img
                  decoding="async"
                  className="media-card__img"
                  src={card.image}
                  alt={card.alt}
                  loading="lazy"
                />
                <span className="media-card__overlay">
                  <span className="media-card__title">{card.title}</span>
                  <span className="media-card__cta">+ Читать</span>
                </span>
              </Link>
            ))}
          </div>

          {col2Large ? (
            <Link href={`/media/${col2Large.slug}`} className="media-card media-card--large">
              <img
                decoding="async"
                className="media-card__img"
                src={col2Large.image}
                alt={col2Large.alt}
                loading="lazy"
              />
              <span className="media-card__overlay">
                <span className="media-card__title">{col2Large.title}</span>
                <span className="media-card__cta">+ Читать</span>
              </span>
            </Link>
          ) : null}
        </div>
      </section>
    </>
  );
}
