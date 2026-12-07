export type ProjectCategory = 'villas' | 'public';

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface GalleryImage {
  src: string;
  caption: string;
  noDim?: boolean;
}

export interface GalleryRow {
  type: 'wide' | 'pair';
  items: GalleryImage[];
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  cover: string;
  hero: string;
  specs: ProjectSpec[];
  concept: string[];
  gallery: GalleryRow[];
  video?: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface Article {
  id: string;
  tag: string;
  date: string;
  title: string;
  lead: string;
  cover: string;
  coverCaption?: string;
  coverNoDim?: boolean;
  sections: ArticleSection[];
  extraImage?: string;
  extraCaption?: string;
}

export interface MediaGridCard {
  slug: string;
  size: 'large' | 'small';
  image: string;
  alt: string;
  title: string;
  col: 1 | 2;
  inPair?: boolean;
}

export interface LinedItem {
  title: string;
  meta: string;
}

export interface MethodCardItem {
  num: string;
  text: string;
}

export interface FeaturedProjectTile {
  slug: string;
  layout: 'wide' | 'sculpt' | 'detail' | 'right';
  image: string;
  alt: string;
  ariaLabel: string;
}

export interface SiteSettings {
  brandName: string;
  email: string;
  phone: string;
  phoneHref: string;
  whatsappUrl: string;
  pinterestUrl: string;
  copyright: string;
  yandexMetrikaId: number;
  yandexVerification: string;
}

export interface HomePageData {
  seoTitle: string;
  seoDescription: string;
  heroHeadlineLead: string;
  heroHeadlineBody: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  introHouseImage: string;
  introHouseAlt: string;
  featuredProjects: FeaturedProjectTile[];
  foundersQuote: string;
  foundersAuthor: string;
  foundersPortrait: string;
  foundersPortraitAlt: string;
  recognitionItems: LinedItem[];
  geographyItems: LinedItem[];
  methodEyebrow: string;
  methodTitle: string;
  methodDescription: string;
  methodCards: MethodCardItem[];
  methodVisualImage: string;
  methodVisualAlt: string;
  methodVisualCaption: string;
  contactEyebrow: string;
  contactTitle: string;
}

export interface GeoBubbleProject {
  title: string;
  meta: string;
  thumb: string;
  slug: string;
  x: number;
  y: number;
}

export interface GeoCity {
  key: 'spb' | 'msk' | 'rnd' | 'bali';
  city: string;
  country: string;
  pinLeft: number;
  pinTop: number;
  projects: GeoBubbleProject[];
}

export interface BureauPageData {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroIntro: string;
  quoteText: string;
  quoteAuthorName: string;
  quoteAuthorRole: string;
  gallery: {
    largeTop: GalleryImage;
    detailTop: GalleryImage;
    wideMiddle: GalleryImage;
    detailBottom: GalleryImage;
    largeBottom: GalleryImage;
  };
  geoEyebrow: string;
  geoTitle: string;
  geoSubtitle: string;
  globeImage: string;
  globeAlt: string;
  geoCities: GeoCity[];
}

export interface MethodPrinciple {
  num: string;
  title: string;
  description: string;
}

export interface MethodPageData {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  heroTitleLines: [string, string];
  heroIntro: string;
  principles: MethodPrinciple[];
}

export interface AhmaDomBlock {
  eyebrow?: string;
  title: string;
  paragraphs?: string[];
  list?: string[];
  afterListParagraph?: string;
}

export interface AhmaDomPageData {
  seoTitle: string;
  seoDescription: string;
  heroImage: GalleryImage;
  introBlock: AhmaDomBlock;
  topPair: [GalleryImage, GalleryImage];
  firstBlocks: AhmaDomBlock[];
  wideNightImage: GalleryImage;
  middlePair: [GalleryImage, GalleryImage];
  engineeringBlocks: AhmaDomBlock[];
  yardWideImage: GalleryImage;
  budgetBlock: AhmaDomBlock;
  siteCheckBlock: AhmaDomBlock;
  ctaLabel: string;
  ctaNote: string;
}

export interface LegalListItem {
  strong?: string;
  text: string;
  link?: {
    href: string;
    label: string;
    external?: boolean;
  };
}

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  groups?: {
    strongTitle: string;
    items: LegalListItem[];
  }[];
  list?: LegalListItem[];
  introParagraph?: string;
  contactLines?: {
    label: string;
    email?: string;
    phone?: { label: string; href: string };
  }[];
}

export interface PrivacyPageData {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroIntro: string;
  sections: LegalSection[];
}

export interface LightboxItem {
  src: string;
  caption: string;
  noDim?: boolean;
}
