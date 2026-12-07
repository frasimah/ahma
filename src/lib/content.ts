import { LOCAL_ARTICLES } from '@/data/media';
import { LOCAL_PROJECTS } from '@/data/projects';
import {
  LOCAL_AHMA_DOM_DATA,
  LOCAL_BUREAU_DATA,
  LOCAL_HOME_DATA,
  LOCAL_METHOD_DATA,
  LOCAL_PRIVACY_DATA,
  LOCAL_SITE_SETTINGS,
} from '@/data/site';
import {
  resolveStrapiMedia,
  strapiFetch,
  unwrapCollection,
  unwrapEntity,
} from '@/lib/strapi';
import type {
  AhmaDomPageData,
  Article,
  BureauPageData,
  GalleryRow,
  HomePageData,
  MethodPageData,
  PrivacyPageData,
  Project,
  SiteSettings,
} from '@/types/content';

export async function getSiteSettings(): Promise<SiteSettings> {
  const raw = await strapiFetch<unknown>('/site-setting', {
    tags: ['site-setting'],
  });
  const entity = unwrapEntity<Partial<SiteSettings>>(raw);
  if (!entity) return LOCAL_SITE_SETTINGS;

  return {
    ...LOCAL_SITE_SETTINGS,
    ...entity,
  };
}

export async function getHomePage(): Promise<HomePageData> {
  const raw = await strapiFetch<unknown>('/home-page', {
    query: { populate: '*' },
    tags: ['home-page'],
  });
  const entity = unwrapEntity<Record<string, unknown>>(raw);
  if (!entity) return LOCAL_HOME_DATA;

  return {
    ...LOCAL_HOME_DATA,
    seoTitle: (entity.seoTitle as string) || LOCAL_HOME_DATA.seoTitle,
    seoDescription: (entity.seoDescription as string) || LOCAL_HOME_DATA.seoDescription,
    heroHeadlineLead: (entity.heroHeadlineLead as string) || LOCAL_HOME_DATA.heroHeadlineLead,
    heroHeadlineBody: (entity.heroHeadlineBody as string) || LOCAL_HOME_DATA.heroHeadlineBody,
    heroVideoUrl: resolveStrapiMedia(entity.heroVideo, LOCAL_HOME_DATA.heroVideoUrl),
    heroPosterUrl: resolveStrapiMedia(entity.heroPoster, LOCAL_HOME_DATA.heroPosterUrl),
    introHouseImage: resolveStrapiMedia(entity.introHouseImage, LOCAL_HOME_DATA.introHouseImage),
    foundersQuote: (entity.foundersQuote as string) || LOCAL_HOME_DATA.foundersQuote,
    foundersAuthor: (entity.foundersAuthor as string) || LOCAL_HOME_DATA.foundersAuthor,
    foundersPortrait: resolveStrapiMedia(entity.foundersPortrait, LOCAL_HOME_DATA.foundersPortrait),
    methodEyebrow: (entity.methodEyebrow as string) || LOCAL_HOME_DATA.methodEyebrow,
    methodTitle: (entity.methodTitle as string) || LOCAL_HOME_DATA.methodTitle,
    methodDescription: (entity.methodDescription as string) || LOCAL_HOME_DATA.methodDescription,
    methodVisualImage: resolveStrapiMedia(
      entity.methodVisualImage,
      LOCAL_HOME_DATA.methodVisualImage,
    ),
    contactEyebrow: (entity.contactEyebrow as string) || LOCAL_HOME_DATA.contactEyebrow,
    contactTitle: (entity.contactTitle as string) || LOCAL_HOME_DATA.contactTitle,
    recognitionItems: Array.isArray(entity.recognitionItems)
      ? (entity.recognitionItems as HomePageData['recognitionItems'])
      : LOCAL_HOME_DATA.recognitionItems,
    geographyItems: Array.isArray(entity.geographyItems)
      ? (entity.geographyItems as HomePageData['geographyItems'])
      : LOCAL_HOME_DATA.geographyItems,
    methodCards: Array.isArray(entity.methodCards)
      ? (entity.methodCards as HomePageData['methodCards'])
      : LOCAL_HOME_DATA.methodCards,
  };
}

export async function getBureauPage(): Promise<BureauPageData> {
  const raw = await strapiFetch<unknown>('/bureau-page', {
    query: { populate: '*' },
    tags: ['bureau-page'],
  });
  const entity = unwrapEntity<Record<string, unknown>>(raw);
  if (!entity) return LOCAL_BUREAU_DATA;

  return {
    ...LOCAL_BUREAU_DATA,
    seoTitle: (entity.seoTitle as string) || LOCAL_BUREAU_DATA.seoTitle,
    seoDescription: (entity.seoDescription as string) || LOCAL_BUREAU_DATA.seoDescription,
    heroTitle: (entity.heroTitle as string) || LOCAL_BUREAU_DATA.heroTitle,
    heroIntro: (entity.heroIntro as string) || LOCAL_BUREAU_DATA.heroIntro,
    quoteText: (entity.quoteText as string) || LOCAL_BUREAU_DATA.quoteText,
    quoteAuthorName: (entity.quoteAuthorName as string) || LOCAL_BUREAU_DATA.quoteAuthorName,
    quoteAuthorRole: (entity.quoteAuthorRole as string) || LOCAL_BUREAU_DATA.quoteAuthorRole,
    geoEyebrow: (entity.geoEyebrow as string) || LOCAL_BUREAU_DATA.geoEyebrow,
    geoTitle: (entity.geoTitle as string) || LOCAL_BUREAU_DATA.geoTitle,
    geoSubtitle: (entity.geoSubtitle as string) || LOCAL_BUREAU_DATA.geoSubtitle,
    globeImage: resolveStrapiMedia(entity.globeImage, LOCAL_BUREAU_DATA.globeImage),
  };
}

export async function getMethodPage(): Promise<MethodPageData> {
  const raw = await strapiFetch<unknown>('/method-page', {
    query: { populate: '*' },
    tags: ['method-page'],
  });
  const entity = unwrapEntity<Record<string, unknown>>(raw);
  if (!entity) return LOCAL_METHOD_DATA;

  return {
    ...LOCAL_METHOD_DATA,
    seoTitle: (entity.seoTitle as string) || LOCAL_METHOD_DATA.seoTitle,
    seoDescription: (entity.seoDescription as string) || LOCAL_METHOD_DATA.seoDescription,
    eyebrow: (entity.eyebrow as string) || LOCAL_METHOD_DATA.eyebrow,
    heroIntro: (entity.heroIntro as string) || LOCAL_METHOD_DATA.heroIntro,
    principles: Array.isArray(entity.principles)
      ? (entity.principles as MethodPageData['principles'])
      : LOCAL_METHOD_DATA.principles,
  };
}

export async function getProjects(): Promise<Project[]> {
  const raw = await strapiFetch<unknown>('/projects', {
    query: {
      'sort[0]': 'order:asc',
      'populate[specs]': '*',
      'populate[gallery][populate][items][populate]': '*',
      'populate[cover]': '*',
      'populate[hero]': '*',
      'populate[video]': '*',
    },
    tags: ['projects'],
  });

  const items = unwrapCollection<Record<string, unknown>>(raw);
  if (!items.length) return LOCAL_PROJECTS;

  return items.map((item) => mapStrapiProject(item));
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((project) => project.id === slug) ?? null;
}

export async function getAhmaDomPage(): Promise<AhmaDomPageData> {
  const raw = await strapiFetch<unknown>('/ahma-dom-page', {
    query: { populate: '*' },
    tags: ['ahma-dom-page'],
  });
  const entity = unwrapEntity<Record<string, unknown>>(raw);
  if (!entity) return LOCAL_AHMA_DOM_DATA;

  return {
    ...LOCAL_AHMA_DOM_DATA,
    seoTitle: (entity.seoTitle as string) || LOCAL_AHMA_DOM_DATA.seoTitle,
    seoDescription: (entity.seoDescription as string) || LOCAL_AHMA_DOM_DATA.seoDescription,
    ctaLabel: (entity.ctaLabel as string) || LOCAL_AHMA_DOM_DATA.ctaLabel,
    ctaNote: (entity.ctaNote as string) || LOCAL_AHMA_DOM_DATA.ctaNote,
  };
}

export async function getArticles(): Promise<Article[]> {
  const raw = await strapiFetch<unknown>('/articles', {
    query: {
      'sort[0]': 'order:asc',
      'populate[sections]': '*',
      'populate[cover]': '*',
      'populate[extraImage]': '*',
    },
    tags: ['articles'],
  });

  const items = unwrapCollection<Record<string, unknown>>(raw);
  if (!items.length) return LOCAL_ARTICLES;

  return items.map((item) => mapStrapiArticle(item));
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const articles = await getArticles();
  return articles.find((article) => article.id === slug) ?? null;
}

export async function getPrivacyPage(): Promise<PrivacyPageData> {
  const raw = await strapiFetch<unknown>('/privacy-page', {
    query: { populate: '*' },
    tags: ['privacy-page'],
  });
  const entity = unwrapEntity<Record<string, unknown>>(raw);
  if (!entity) return LOCAL_PRIVACY_DATA;

  return {
    ...LOCAL_PRIVACY_DATA,
    seoTitle: (entity.seoTitle as string) || LOCAL_PRIVACY_DATA.seoTitle,
    seoDescription: (entity.seoDescription as string) || LOCAL_PRIVACY_DATA.seoDescription,
    heroTitle: (entity.heroTitle as string) || LOCAL_PRIVACY_DATA.heroTitle,
    heroIntro: (entity.heroIntro as string) || LOCAL_PRIVACY_DATA.heroIntro,
  };
}

function mapStrapiProject(item: Record<string, unknown>): Project {
  const slug = (item.slug as string) || (item.id as string) || 'project';
  const fallback = LOCAL_PROJECTS.find((p) => p.id === slug);

  const gallery: GalleryRow[] = Array.isArray(item.gallery)
    ? item.gallery.map((row: Record<string, unknown>) => ({
        type: row.type === 'pair' ? 'pair' : 'wide',
        items: Array.isArray(row.items)
          ? row.items.map((img: Record<string, unknown>) => ({
              src: resolveStrapiMedia(img.image ?? img.src, ''),
              caption: String(img.caption || ''),
              noDim: Boolean(img.noDim),
            }))
          : [],
      }))
    : fallback?.gallery || [];

  const concept: string[] = Array.isArray(item.concept)
    ? item.concept.map((p) => String(p))
    : typeof item.concept === 'string'
      ? item.concept
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      : fallback?.concept || [];

  return {
    id: slug,
    title: (item.title as string) || fallback?.title || slug,
    category: item.category === 'public' ? 'public' : 'villas',
    categoryLabel:
      (item.categoryLabel as string) ||
      (item.category === 'public' ? 'Общественная функция' : 'Виллы и дома'),
    cover: resolveStrapiMedia(item.cover, fallback?.cover || ''),
    hero: resolveStrapiMedia(item.hero, fallback?.hero || ''),
    specs: Array.isArray(item.specs)
      ? (item.specs as Project['specs'])
      : fallback?.specs || [],
    concept,
    gallery,
    video: resolveStrapiMedia(item.video, fallback?.video || '') || undefined,
  };
}

function mapStrapiArticle(item: Record<string, unknown>): Article {
  const slug = (item.slug as string) || (item.id as string) || 'article';
  const fallback = LOCAL_ARTICLES.find((a) => a.id === slug);

  const sections = Array.isArray(item.sections)
    ? item.sections.map((sec: Record<string, unknown>) => ({
        heading: String(sec.heading || ''),
        paragraphs: Array.isArray(sec.paragraphs)
          ? sec.paragraphs.map((p) => String(p))
          : typeof sec.body === 'string'
            ? sec.body
                .split(/\n{2,}/)
                .map((p) => p.trim())
                .filter(Boolean)
            : [],
      }))
    : fallback?.sections || [];

  return {
    id: slug,
    tag: (item.tag as string) || fallback?.tag || 'Статья',
    date: (item.date as string) || fallback?.date || '2025',
    title: (item.title as string) || fallback?.title || slug,
    lead: (item.lead as string) || fallback?.lead || '',
    cover: resolveStrapiMedia(item.cover, fallback?.cover || ''),
    coverCaption: (item.coverCaption as string) || fallback?.coverCaption,
    coverNoDim:
      typeof item.coverNoDim === 'boolean' ? item.coverNoDim : fallback?.coverNoDim,
    sections,
    extraImage: resolveStrapiMedia(item.extraImage, fallback?.extraImage || '') || undefined,
    extraCaption: (item.extraCaption as string) || fallback?.extraCaption,
  };
}
