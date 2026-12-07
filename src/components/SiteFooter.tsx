'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SiteSettings } from '@/types/content';

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const pathname = usePathname() || '/';
  const isHome = pathname === '/';

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        {isHome ? (
          <a href="#top" className="site-footer__logo" aria-label="АХМА — наверх">
            <img
              decoding="async"
              src="/assets/logo-footer.svg"
              alt="АХМА"
              width={315}
              height={70}
            />
          </a>
        ) : (
          <Link href="/" className="site-footer__logo" aria-label="АХМА — на главную">
            <img
              decoding="async"
              src="/assets/logo-footer.svg"
              alt="АХМА"
              width={315}
              height={70}
            />
          </Link>
        )}

        <nav className="site-footer__nav" aria-label="Навигация в подвале">
          <Link href="/bureau">Бюро</Link>
          <Link href="/method">Метод</Link>
          <Link href="/projects">Проекты</Link>
          <Link href="/ahma-dom">АХМА ДОМ</Link>
          <Link href="/media">Медиа</Link>
          {isHome ? <a href="#contact">Контакты</a> : <Link href="/#contact">Контакты</Link>}
        </nav>

        {isHome ? (
          <a href="#contact" className="action-link site-footer__cta">
            <span className="action-link__icon" aria-hidden="true">
              <img decoding="async" src="/assets/arrow-icon.svg" alt="" width={18} height={18} />
            </span>
            <span>Обсудить ваш проект</span>
          </a>
        ) : (
          <Link href="/#contact" className="action-link site-footer__cta">
            <span className="action-link__icon" aria-hidden="true">
              <img decoding="async" src="/assets/arrow-icon.svg" alt="" width={18} height={18} />
            </span>
            <span>Обсудить ваш проект</span>
          </Link>
        )}
      </div>

      <div className="site-footer__legal">
        <span>{settings.copyright}</span>
        <Link href="/privacy" aria-current={pathname === '/privacy' ? 'page' : undefined}>
          Политика обработки персональных данных
        </Link>
      </div>
    </footer>
  );
}
