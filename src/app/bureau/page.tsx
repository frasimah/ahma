import type { Metadata } from 'next';
import Link from 'next/link';
import { BureauGlobe } from '@/components/BureauGlobe';
import { LightboxButton } from '@/components/LightboxButton';
import { getBureauPage } from '@/lib/content';
import type { LightboxItem } from '@/types/content';

export async function generateMetadata(): Promise<Metadata> {
  const bureau = await getBureauPage();
  return {
    title: bureau.seoTitle,
    description: bureau.seoDescription,
    openGraph: {
      title: bureau.seoTitle,
      description: 'АХМА соединяет архитектурное видение с опытом реализации.',
      type: 'website',
    },
  };
}

export default async function BureauPage() {
  const bureau = await getBureauPage();
  const galleryItems: LightboxItem[] = [
    bureau.gallery.largeTop,
    bureau.gallery.detailTop,
    bureau.gallery.wideMiddle,
    bureau.gallery.detailBottom,
    bureau.gallery.largeBottom,
  ];

  return (
    <main>
      <section className="editorial-hero container">
        <div className="editorial-hero__row">
          <p className="section-eyebrow">{bureau.eyebrow}</p>
          <h1 className="display-xl">{bureau.heroTitle}</h1>
        </div>
        <div className="editorial-hero__intro">
          <p className="lead-copy editorial-hero__intro-body">{bureau.heroIntro}</p>
        </div>
      </section>

      <section className="bureau-quote container">
        <div className="bureau-quote__box">
          <div className="bureau-quote__row">
            <span className="bureau-quote__mark" aria-hidden="true">
              «
            </span>
            <blockquote className="display-md">{bureau.quoteText}</blockquote>
          </div>
          <div className="bureau-quote__author-row">
            <p className="bureau-quote__author">
              {bureau.quoteAuthorName}
              <br />
              {bureau.quoteAuthorRole}
            </p>
          </div>
        </div>
      </section>

      <section className="container" aria-label="Ключевые проекты">
        <div className="bureau-gallery">
          <div className="bureau-gallery__split">
            <figure className="bureau-gallery__large">
              <LightboxButton
                items={galleryItems}
                index={0}
                ariaLabel={bureau.gallery.largeTop.caption}
              >
                <img
                  decoding="async"
                  src={bureau.gallery.largeTop.src}
                  alt="Общий вид проекта"
                  loading="lazy"
                />
              </LightboxButton>
            </figure>
            <figure className="bureau-gallery__detail">
              <LightboxButton
                items={galleryItems}
                index={1}
                ariaLabel={bureau.gallery.detailTop.caption}
              >
                <img
                  decoding="async"
                  src={bureau.gallery.detailTop.src}
                  alt="Деталь проекта"
                  loading="lazy"
                />
              </LightboxButton>
            </figure>
          </div>

          <figure className="bureau-gallery__wide">
            <LightboxButton
              items={galleryItems}
              index={2}
              ariaLabel={bureau.gallery.wideMiddle.caption}
            >
              <img
                decoding="async"
                src={bureau.gallery.wideMiddle.src}
                alt="Загородная резиденция"
                loading="lazy"
              />
            </LightboxButton>
          </figure>

          <div className="bureau-gallery__split bureau-gallery__split--reverse">
            <figure className="bureau-gallery__detail">
              <LightboxButton
                items={galleryItems}
                index={3}
                ariaLabel={bureau.gallery.detailBottom.caption}
              >
                <img
                  decoding="async"
                  src={bureau.gallery.detailBottom.src}
                  alt="Деталь проекта"
                  loading="lazy"
                />
              </LightboxButton>
            </figure>
            <figure className="bureau-gallery__large">
              <LightboxButton
                items={galleryItems}
                index={4}
                ariaLabel={bureau.gallery.largeBottom.caption}
              >
                <img
                  decoding="async"
                  src={bureau.gallery.largeBottom.src}
                  alt="Общий вид проекта"
                  loading="lazy"
                />
              </LightboxButton>
            </figure>
          </div>
        </div>

        <div className="bureau-gallery__links">
          <Link href="/method" className="bureau-gallery__text-link">
            подробнее о методе ахма +
          </Link>
          <Link href="/projects" className="bureau-gallery__text-link">
            смотреть все проекты +
          </Link>
        </div>
      </section>

      <BureauGlobe
        eyebrow={bureau.geoEyebrow}
        title={bureau.geoTitle}
        subtitle={bureau.geoSubtitle}
        globeImage={bureau.globeImage}
        globeAlt={bureau.globeAlt}
        cities={bureau.geoCities}
      />
    </main>
  );
}
