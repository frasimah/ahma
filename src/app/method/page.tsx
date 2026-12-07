import type { Metadata } from 'next';
import { getMethodPage } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const method = await getMethodPage();
  return {
    title: method.seoTitle,
    description: method.seoDescription,
    openGraph: {
      title: method.seoTitle,
      description: 'Человек. Место. Архитектура. Точность — от сценария жизни до BIM-модели и реализации.',
      type: 'website',
    },
  };
}

export default async function MethodPage() {
  const method = await getMethodPage();

  return (
    <main>
      <section className="editorial-hero container">
        <div className="editorial-hero__row">
          <p className="section-eyebrow">{method.eyebrow}</p>
          <h1 className="display-xl">
            {method.heroTitleLines[0]}
            <br />
            {method.heroTitleLines[1]}
          </h1>
        </div>
        <div className="editorial-hero__intro">
          <p className="lead-copy editorial-hero__intro-body">{method.heroIntro}</p>
        </div>
      </section>

      <section className="method-principles container" aria-label="Пять принципов метода">
        {method.principles.map((item) => (
          <article key={item.num} className="method-principle">
            <p className="method-principle__num">{item.num}</p>
            <h2 className="display-md">{item.title}</h2>
            <p className="method-principle__desc">{item.description}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
