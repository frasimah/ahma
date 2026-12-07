import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LightboxButton } from '@/components/LightboxButton';
import { getArticleBySlug, getArticles } from '@/lib/content';
import type { LightboxItem } from '@/types/content';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.id }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    return { title: 'Медиа — АХМА' };
  }
  return {
    title: `${article.title} — Медиа — АХМА`,
    description: article.lead || 'Статья и новости архитектурного бюро АХМА.',
    openGraph: {
      title: `${article.title} — Медиа — АХМА`,
      description: article.lead || article.title,
      type: 'article',
    },
  };
}

export default async function MediaArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const articles = await getArticles();
  const idx = articles.findIndex((a) => a.id === slug);
  if (idx === -1) {
    notFound();
  }

  const article = articles[idx];
  const nextArticle = articles[(idx + 1) % articles.length];

  const lightboxItems: LightboxItem[] = [
    {
      src: article.cover,
      caption: article.coverCaption || article.title,
      noDim: article.coverNoDim,
    },
  ];
  if (article.extraImage) {
    lightboxItems.push({
      src: article.extraImage,
      caption: article.extraCaption || article.title,
      noDim: false,
    });
  }

  return (
    <main id="article-page-root">
      <article className="container">
        <header className="article-hero">
          <div className="article-meta">
            <Link href="/media" className="article-back">
              ←&nbsp;&nbsp;Все материалы
            </Link>
            <span>
              {article.tag} · {article.date}
            </span>
          </div>
          <h1 className="display-heading article-title">{article.title}</h1>
          <p className="lead-copy article-lead">{article.lead}</p>
        </header>

        <figure className="article-cover">
          <LightboxButton items={lightboxItems} index={0} ariaLabel="Увеличить обложку">
            <img decoding="async" src={article.cover} alt={article.title} />
          </LightboxButton>
        </figure>

        <div className="article-body">
          {article.sections.map((sec) => (
            <div key={sec.heading} className="article-section">
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>
          ))}

          {article.extraImage ? (
            <figure className="article-figure">
              <div className="article-figure__frame">
                <LightboxButton items={lightboxItems} index={1} ariaLabel="Увеличить изображение">
                  <img
                    decoding="async"
                    src={article.extraImage}
                    alt={article.extraCaption || article.title}
                    loading="lazy"
                  />
                </LightboxButton>
              </div>
              {article.extraCaption ? <figcaption>{article.extraCaption}</figcaption> : null}
            </figure>
          ) : null}
        </div>

        <nav className="case-nav" aria-label="Навигация по материалам">
          <Link href="/media">←&nbsp;&nbsp;Все материалы</Link>
          <Link href={`/media/${nextArticle.id}`}>{nextArticle.title}&nbsp;&nbsp;→</Link>
        </nav>
      </article>
    </main>
  );
}
