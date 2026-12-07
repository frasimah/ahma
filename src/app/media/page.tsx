import type { Metadata } from 'next';
import { MediaArchive } from '@/components/MediaArchive';
import { getArticles } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Медиа — АХМА',
  description:
    'Новости, события, выставки и статьи архитектурного бюро АХМА об архитектуре, материалах, ландшафте и скрытой инженерии.',
  openGraph: {
    title: 'Медиа — АХМА',
    description: 'Новости, выставки и статьи архитектурного бюро АХМА.',
    type: 'website',
  },
};

export default async function MediaPage() {
  const articles = await getArticles();

  return (
    <main>
      <section className="page-title-block container">
        <h1>Медиа</h1>
      </section>

      <MediaArchive articles={articles} />
    </main>
  );
}
