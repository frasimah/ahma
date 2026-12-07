import type { Metadata } from 'next';
import { getPrivacyPage } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const privacy = await getPrivacyPage();
  return {
    title: privacy.seoTitle,
    description: privacy.seoDescription,
    openGraph: {
      title: privacy.seoTitle,
      description:
        'Условия обработки данных форм обратной связи, маркетинговой статистики Яндекс.Метрики и Google Analytics на сайте АХМА.',
      type: 'website',
    },
  };
}

export default async function PrivacyPage() {
  const privacy = await getPrivacyPage();

  return (
    <main>
      <section className="editorial-hero container">
        <div className="editorial-hero__row">
          <p className="section-eyebrow">{privacy.eyebrow}</p>
          <h1 className="display-xl">{privacy.heroTitle}</h1>
        </div>
        <div className="editorial-hero__intro">
          <p className="lead-copy editorial-hero__intro-body">{privacy.heroIntro}</p>
        </div>
      </section>

      <section className="legal-sections container" aria-label="Разделы политики">
        {privacy.sections.map((section) => (
          <article key={section.heading} className="legal-section">
            <p className="legal-section__heading">{section.heading}</p>
            <div className="legal-section__body">
              {section.paragraphs?.map((paragraph, pIdx) => {
                if (paragraph.includes('ahma_cookie_consent')) {
                  const [before, after] = paragraph.split('ahma_cookie_consent');
                  return (
                    <p key={pIdx}>
                      {before}
                      <code>ahma_cookie_consent</code>
                      {after}
                    </p>
                  );
                }
                if (paragraph.includes('ahma@bureau.ru')) {
                  const [before, after] = paragraph.split('ahma@bureau.ru');
                  return (
                    <p key={pIdx}>
                      {before}
                      <a href="mailto:ahma@bureau.ru">ahma@bureau.ru</a>
                      {after}
                    </p>
                  );
                }
                return <p key={pIdx}>{paragraph}</p>;
              })}

              {section.groups?.map((group) => (
                <div key={group.strongTitle}>
                  <p>
                    <strong>{group.strongTitle}</strong>
                  </p>
                  <ul className="legal-list">
                    {group.items.map((item, iIdx) => (
                      <li key={iIdx}>
                        {item.strong ? <strong>{item.strong}</strong> : null} {item.text}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {section.introParagraph ? <p>{section.introParagraph}</p> : null}

              {section.list ? (
                <ul className="legal-list">
                  {section.list.map((item, idx) => (
                    <li key={idx}>
                      {item.strong ? <strong>{item.strong}</strong> : null}{' '}
                      {item.text.includes('ahma@bureau.ru') ? (
                        <>
                          Архитектурное бюро АХМА — ИП Солодилов Алексей Александрович, ИНН
                          612704926997, ОГРНИП 322619600211992, 344029, Россия, Ростовская область,
                          г. Ростов-на-Дону, пр-кт Мира, д. 27, кв. 18, e-mail:{' '}
                          <a href="mailto:ahma@bureau.ru">ahma@bureau.ru</a>, тел.:{' '}
                          <a href="tel:+79381221138">+7 938 122 11 38</a>.
                        </>
                      ) : (
                        item.text
                      )}
                      {item.link ? (
                        <>
                          {' '}
                          <a
                            href={item.link.href}
                            target={item.link.external ? '_blank' : undefined}
                            rel={item.link.external ? 'noopener noreferrer' : undefined}
                          >
                            {item.link.label}
                          </a>
                          .
                        </>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.contactLines ? (
                <p>
                  {section.contactLines.map((line, lIdx) => (
                    <span key={lIdx}>
                      {line.label}{' '}
                      {line.email ? (
                        <a href={`mailto:${line.email}`}>{line.email}</a>
                      ) : null}
                      {line.phone ? <a href={line.phone.href}>{line.phone.label}</a> : null}
                      {lIdx < section.contactLines!.length - 1 ? <br /> : null}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
