import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  const url = new URL(request.url);
  const providedSecret =
    request.headers.get('x-revalidate-secret') || url.searchParams.get('secret') || '';

  if (secret && providedSecret !== secret) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  let body: { model?: string; slug?: string } = {};
  try {
    body = (await request.json()) as { model?: string; slug?: string };
  } catch {
    body = {};
  }

  revalidateTag('strapi');

  const model = body.model || '';
  if (model === 'project') {
    revalidateTag('projects');
    revalidatePath('/projects');
    if (body.slug) revalidatePath(`/projects/${body.slug}`);
  } else if (model === 'article') {
    revalidateTag('articles');
    revalidatePath('/media');
    if (body.slug) revalidatePath(`/media/${body.slug}`);
  } else if (model) {
    revalidateTag(model);
    revalidatePath('/', 'layout');
  } else {
    revalidatePath('/', 'layout');
  }

  return NextResponse.json({ ok: true, revalidated: true, model: model || 'all' });
}
