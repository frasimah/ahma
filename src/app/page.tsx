import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { HeroIntroStage } from '@/components/HeroIntroStage';
import { LightboxButton } from '@/components/LightboxButton';
import { getHomePage, getSiteSettings } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePage();
  return {
    title: home.seoTitle,
    description: home.seoDescription,
    openGraph: {
      title: home.seoTitle,
      description: 'Проектируем дома, где инженерия скрыта, а пространство интуитивно.',
      type: 'website',
    },
  };
}

export default async function HomePage() {
  const [home, settings] = await Promise.all([getHomePage(), getSiteSettings()]);

  const [wideTop, sculptTile, detailTile, rightTile, wideBottom] = home.featuredProjects;
  const authorLines = home.foundersAuthor.split('\n');
  const contactTitleLines = home.contactTitle.split('\n');
  const methodLightboxItems = [
    { src: home.methodVisualImage, caption: home.methodVisualCaption },
  ];

  return (
    <main>
      {/* Section 1 & 2: Scroll-driven Hero -> Sky Intro */}
      <HeroIntroStage data={home} />

      {/* Section 3: Projects Gallery */}
      <section className="projects container" id="projects" aria-label="Избранные проекты">
        {wideTop ? (
          <figure className="project-wide">
            <Link
              href={`/projects/${wideTop.slug}`}
              className="project-trigger"
              aria-label={wideTop.ariaLabel}
            >
              <img decoding="async" src={wideTop.image} alt={wideTop.alt} />
            </Link>
          </figure>
        ) : null}

        <div className="project-asymmetric">
          <div className="project-asymmetric__left">
            {sculptTile ? (
              <figure className="project-detail project-detail--sculpt">
                <Link
                  href={`/projects/${sculptTile.slug}`}
                  className="project-trigger"
                  aria-label={sculptTile.ariaLabel}
                >
                  <img
                    decoding="async"
                    src={sculptTile.image}
                    alt={sculptTile.alt}
                    className="project-detail__sculpt-img"
                  />
                </Link>
              </figure>
            ) : null}

            {detailTile ? (
              <figure className="project-detail">
                <Link
                  href={`/projects/${detailTile.slug}`}
                  className="project-trigger"
                  aria-label={detailTile.ariaLabel}
                >
                  <img decoding="async" src={detailTile.image} alt={detailTile.alt} />
                </Link>
              </figure>
            ) : null}
          </div>

          {rightTile ? (
            <figure className="project-asymmetric__right">
              <Link
                href={`/projects/${rightTile.slug}`}
                className="project-trigger"
                aria-label={rightTile.ariaLabel}
              >
                <img decoding="async" src={rightTile.image} alt={rightTile.alt} />
              </Link>
            </figure>
          ) : null}
        </div>

        {wideBottom ? (
          <figure className="project-wide">
            <Link
              href={`/projects/${wideBottom.slug}`}
              className="project-trigger"
              aria-label={wideBottom.ariaLabel}
            >
              <img decoding="async" src={wideBottom.image} alt={wideBottom.alt} />
            </Link>
          </figure>
        ) : null}

        <div className="projects__cta-wrap">
          <Link href="/projects" className="action-link">
            <span className="action-link__icon" aria-hidden="true">
              <img decoding="async" src="/assets/arrow-icon.svg" alt="" width={18} height={18} />
            </span>
            <span>Все проекты</span>
          </Link>
        </div>
      </section>

      {/* Section 4: Founders Quote & Portrait */}
      <section className="founders container" id="bureau" aria-label="О бюро">
        <div className="founders__inner">
          <div className="founders__text">
            <blockquote className="founders__quote">{home.foundersQuote}</blockquote>
            <p className="founders__author">
              {authorLines[0]}
              {authorLines[1] ? (
                <>
                  <br />
                  {authorLines[1]}
                </>
              ) : null}
            </p>
          </div>
          <div className="founders__portrait">
            <img
              decoding="async"
              src={home.foundersPortrait}
              alt={home.foundersPortraitAlt}
            />
          </div>
        </div>
      </section>

      {/* Section 5: Recognition & Geography */}
      <section className="credentials container" id="recognition" aria-label="Признание и география">
        <div className="credentials__column">
          <h2 className="section-eyebrow">Признание</h2>
          <ul className="lined-list">
            {home.recognitionItems.map((item) => (
              <li key={item.title} className="lined-list__item">
                <p className="lined-list__title">{item.title}</p>
                <p className="lined-list__meta">{item.meta}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="credentials__column">
          <h2 className="section-eyebrow">География</h2>
          <ul className="lined-list">
            {home.geographyItems.map((item) => (
              <li key={item.title} className="lined-list__item">
                <p className="lined-list__title">{item.title}</p>
                <p className="lined-list__meta">{item.meta}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 6: Method */}
      <section className="method container" id="method" aria-label="Метод работы">
        <div className="method__header">
          <div className="method__heading-col">
            <p className="section-eyebrow">{home.methodEyebrow}</p>
            <h2 className="display-heading">{home.methodTitle}</h2>
          </div>
          <div className="method__desc-col">
            <p className="body-copy">{home.methodDescription}</p>
          </div>
        </div>

        <ol className="method__cards">
          {home.methodCards.map((card) => (
            <li key={card.num} className="method__card">
              <span className="method__num">{card.num}</span>
              <p className="method__card-text">{card.text}</p>
            </li>
          ))}
        </ol>

        <figure className="method__visual">
          <LightboxButton
            items={methodLightboxItems}
            index={0}
            ariaLabel="Увеличить изображение проекта"
          >
            <img
              decoding="async"
              src={home.methodVisualImage}
              alt={home.methodVisualAlt}
            />
          </LightboxButton>
        </figure>
      </section>

      {/* Section 7: Contact / Form */}
      <section className="contact container" id="contact" aria-label="Контакты и обратная связь">
        <div className="contact__eyebrow-col">
          <p className="section-eyebrow">{home.contactEyebrow}</p>
        </div>

        <div className="contact__form-col">
          <h2 className="display-heading contact__title">
            {contactTitleLines[0]}
            {contactTitleLines[1] ? (
              <>
                <br />
                {contactTitleLines[1]}
              </>
            ) : null}
          </h2>

          <ContactForm />
        </div>

        <div className="contact__info-col">
          <div className="contact-links">
            <div className="contact-links__row">
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </div>
            <div className="contact-links__row">
              <a href={settings.phoneHref}>{settings.phone}</a>
            </div>
            <div className="contact-links__row contact-links__row--socials">
              <a href={settings.whatsappUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              <a href={settings.pinterestUrl} target="_blank" rel="noopener noreferrer">
                Pinterest
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
