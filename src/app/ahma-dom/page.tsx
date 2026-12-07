import type { Metadata } from 'next';
import Link from 'next/link';
import { LightboxButton } from '@/components/LightboxButton';
import { getAhmaDomPage } from '@/lib/content';
import type { LightboxItem } from '@/types/content';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getAhmaDomPage();
  return {
    title: data.seoTitle,
    description: data.seoDescription,
    openGraph: {
      title: data.seoTitle,
      description: 'Готовая архитектурная основа с персональной адаптацией к участку и образу жизни.',
      type: 'website',
    },
  };
}

export default async function AhmaDomPage() {
  const data = await getAhmaDomPage();

  const lightboxItems: LightboxItem[] = [
    data.heroImage,
    data.topPair[0],
    data.topPair[1],
    data.wideNightImage,
    data.middlePair[0],
    data.middlePair[1],
    data.yardWideImage,
  ];

  return (
    <main>
      <section className="case-hero">
        <LightboxButton
          items={lightboxItems}
          index={0}
          className="case-hero__btn"
          ariaLabel={data.heroImage.caption}
        >
          <img decoding="async" src={data.heroImage.src} alt="АХМА ДОМ" />
        </LightboxButton>
        <div className="case-hero__vignette" aria-hidden="true" />
      </section>

      <section className="container">
        <div className="ahmadom-section">
          <div className="ahmadom-block">
            {data.introBlock.eyebrow ? (
              <p className="section-eyebrow">{data.introBlock.eyebrow}</p>
            ) : null}
            <h1 className="display-heading ahmadom-title">{data.introBlock.title}</h1>
            {data.introBlock.paragraphs?.map((p, idx) => (
              <p key={idx} className="body-copy">
                {p}
              </p>
            ))}
          </div>
        </div>

        <div className="case-gallery__pair">
          <figure className="case-gallery__pair-item">
            <LightboxButton items={lightboxItems} index={1} ariaLabel={data.topPair[0].caption}>
              <img
                decoding="async"
                src={data.topPair[0].src}
                alt={data.topPair[0].caption}
                loading="lazy"
              />
            </LightboxButton>
          </figure>
          <figure className="case-gallery__pair-item">
            <LightboxButton items={lightboxItems} index={2} ariaLabel={data.topPair[1].caption}>
              <img
                decoding="async"
                src={data.topPair[1].src}
                alt={data.topPair[1].caption}
                loading="lazy"
              />
            </LightboxButton>
          </figure>
        </div>

        <div className="ahmadom-section">
          {data.firstBlocks.map((block) => (
            <article key={block.title} className="ahmadom-block">
              {block.eyebrow ? <p className="section-eyebrow">{block.eyebrow}</p> : null}
              <h2 className="display-sm">{block.title}</h2>
              {block.paragraphs?.map((p, idx) => (
                <p key={idx} className="body-copy">
                  {p}
                </p>
              ))}
            </article>
          ))}
        </div>

        <div className="case-gallery ahmadom-gallery">
          <figure className="case-gallery__wide">
            <LightboxButton
              items={lightboxItems}
              index={3}
              ariaLabel={data.wideNightImage.caption}
            >
              <img
                decoding="async"
                src={data.wideNightImage.src}
                alt={data.wideNightImage.caption}
                loading="lazy"
              />
            </LightboxButton>
          </figure>

          <div className="case-gallery__pair">
            <figure className="case-gallery__pair-item">
              <LightboxButton items={lightboxItems} index={4} ariaLabel={data.middlePair[0].caption}>
                <img
                  decoding="async"
                  src={data.middlePair[0].src}
                  alt="АХМА ДОМ — интерьер"
                  loading="lazy"
                />
              </LightboxButton>
            </figure>
            <figure className="case-gallery__pair-item">
              <LightboxButton items={lightboxItems} index={5} ariaLabel={data.middlePair[1].caption}>
                <img
                  decoding="async"
                  src={data.middlePair[1].src}
                  alt="АХМА ДОМ — материалы"
                  loading="lazy"
                />
              </LightboxButton>
            </figure>
          </div>
        </div>

        <div className="ahmadom-section ahmadom-section--tight-top">
          {data.engineeringBlocks.map((block) => (
            <article key={block.title} className="ahmadom-block">
              {block.eyebrow ? <p className="section-eyebrow">{block.eyebrow}</p> : null}
              <h2 className="display-sm">{block.title}</h2>
              {block.paragraphs?.map((p, idx) => (
                <p key={idx} className="body-copy">
                  {p}
                </p>
              ))}
            </article>
          ))}
        </div>

        <figure className="case-gallery__wide">
          <LightboxButton items={lightboxItems} index={6} ariaLabel={data.yardWideImage.caption}>
            <img
              decoding="async"
              src={data.yardWideImage.src}
              alt="АХМА ДОМ — двор"
              loading="lazy"
            />
          </LightboxButton>
        </figure>

        <div className="ahmadom-section">
          <article className="ahmadom-block">
            {data.budgetBlock.eyebrow ? (
              <p className="section-eyebrow">{data.budgetBlock.eyebrow}</p>
            ) : null}
            <h2 className="display-sm">{data.budgetBlock.title}</h2>
            {data.budgetBlock.paragraphs?.map((p, idx) => (
              <p key={idx} className="body-copy">
                {p}
              </p>
            ))}
            {data.budgetBlock.list ? (
              <ul className="ahmadom-list">
                {data.budgetBlock.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {data.budgetBlock.afterListParagraph ? (
              <p className="body-copy">{data.budgetBlock.afterListParagraph}</p>
            ) : null}
          </article>

          <article className="ahmadom-block">
            <h2 className="display-sm">{data.siteCheckBlock.title}</h2>
            {data.siteCheckBlock.paragraphs?.map((p, idx) => (
              <p key={idx} className="body-copy">
                {p}
              </p>
            ))}
            {data.siteCheckBlock.list ? (
              <ul className="ahmadom-list">
                {data.siteCheckBlock.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </article>

          <div className="ahmadom-block">
            <Link href="/#contact" className="action-link">
              <span className="action-link__icon" aria-hidden="true">
                <img decoding="async" src="/assets/arrow-icon.svg" alt="" width={18} height={18} />
              </span>
              <span>{data.ctaLabel}</span>
            </Link>
            <p className="ahmadom-note">{data.ctaNote}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
