import { redirect } from 'next/navigation';

interface LegacyProjectPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function LegacyProjectRedirectPage({ searchParams }: LegacyProjectPageProps) {
  const { id } = await searchParams;
  const slug = (id || 'bolshoe-ozero').trim();
  redirect(`/projects/${slug}`);
}
