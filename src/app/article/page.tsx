import { redirect } from 'next/navigation';

interface LegacyArticlePageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function LegacyArticleRedirectPage({ searchParams }: LegacyArticlePageProps) {
  const { id } = await searchParams;
  const slug = (id || 'pool-villa').trim();
  redirect(`/media/${slug}`);
}
