import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main>
      <section className="editorial-hero container">
        <div className="editorial-hero__row">
          <p className="section-eyebrow">404</p>
          <h1 className="display-xl">Страница не найдена</h1>
        </div>
        <div className="editorial-hero__intro">
          <div className="editorial-hero__intro-body">
            <p className="lead-copy" style={{ marginBottom: '28px' }}>
              Запрашиваемая страница перенесена или больше не существует.
            </p>
            <Link href="/" className="action-link">
              <span className="action-link__icon" aria-hidden="true">
                <img decoding="async" src="/assets/arrow-icon.svg" alt="" width={18} height={18} />
              </span>
              <span>На главную</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
