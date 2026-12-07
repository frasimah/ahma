'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SiteSettings } from '@/types/content';

interface SiteChromeProps {
  settings: SiteSettings;
}

const NAV_LINKS = [
  { href: '/bureau', label: 'Бюро' },
  { href: '/method', label: 'Метод' },
  { href: '/projects', label: 'Проекты' },
  { href: '/ahma-dom', label: 'АХМА ДОМ' },
  { href: '/media', label: 'Медиа' },
];

export function SiteChrome({ settings }: SiteChromeProps) {
  const pathname = usePathname() || '/';
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const isOverlayHeader =
    pathname === '/' || pathname === '/ahma-dom' || pathname.startsWith('/projects/');

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  // Close drawer automatically on route change and reset header scroll/ink state
  useEffect(() => {
    setDrawerOpen(false);
    const header = headerRef.current;
    if (!header) return;
    header.classList.remove('is-scrolled', 'is-dark-ink');

    const updateHeaderOnScroll = () => {
      // On home page (`/`), GSAP ScrollTrigger manages `is-scrolled` and `is-dark-ink`
      if (pathname === '/' && window.__AHMA_GSAP_INTRO__) return;
      const threshold = isOverlayHeader ? Math.max(window.innerHeight * 0.45, 220) : 20;
      header.classList.toggle('is-scrolled', window.scrollY > threshold);
    };

    window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
    updateHeaderOnScroll();

    return () => {
      window.removeEventListener('scroll', updateHeaderOnScroll);
    };
  }, [pathname, isOverlayHeader]);

  // Body overflow lock + Escape key handling + GSAP link stagger on drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';

    if (drawerOpen && drawerRef.current) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) {
        const items = drawerRef.current.querySelectorAll(
          '.nav-drawer__links li, .nav-drawer__footer',
        );
        gsap.fromTo(
          items,
          { x: -20, opacity: 0, force3D: true },
          {
            x: 0,
            opacity: 1,
            force3D: true,
            duration: 0.5,
            stagger: 0.05,
            delay: 0.1,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'opacity,transform',
          },
        );
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const handleContactClick = () => {
    closeDrawer();
  };

  return (
    <>
      <header
        ref={headerRef}
        className={isOverlayHeader ? 'site-header' : 'site-header site-header--solid'}
        id="site-header"
      >
        <div className="site-header__inner">
          {pathname === '/' ? (
            <a href="#top" className="site-header__logo" aria-label="АХМА — на главную">
              <img decoding="async" src="/assets/logo-header.svg" alt="АХМА" width={90} height={20} />
            </a>
          ) : (
            <Link href="/" className="site-header__logo" aria-label="АХМА — на главную">
              <img decoding="async" src="/assets/logo-header.svg" alt="АХМА" width={90} height={20} />
            </Link>
          )}
          <button
            type="button"
            className="site-header__menu-btn"
            id="menu-toggle"
            aria-label="Открыть меню"
            aria-expanded={drawerOpen}
            aria-controls="nav-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <img decoding="async" src="/assets/menu-icon.svg" alt="" width={24} height={24} />
          </button>
        </div>
      </header>

      <div
        ref={drawerRef}
        className={drawerOpen ? 'nav-drawer is-open' : 'nav-drawer'}
        id="nav-drawer"
        aria-hidden={!drawerOpen}
      >
        <div className="nav-drawer__backdrop" onClick={closeDrawer} />
        <nav className="nav-drawer__panel" aria-label="Основная навигация">
          <div className="nav-drawer__top">
            {pathname === '/' ? (
              <a
                href="#top"
                className="nav-drawer__logo"
                onClick={closeDrawer}
                aria-label="АХМА — на главную"
              >
                <img
                  decoding="async"
                  src="/assets/logo-footer.svg"
                  alt="АХМА"
                  width={144}
                  height={32}
                />
              </a>
            ) : (
              <Link
                href="/"
                className="nav-drawer__logo"
                onClick={closeDrawer}
                aria-label="АХМА — на главную"
              >
                <img
                  decoding="async"
                  src="/assets/logo-footer.svg"
                  alt="АХМА"
                  width={144}
                  height={32}
                />
              </Link>
            )}
            <button
              type="button"
              className="nav-drawer__close"
              onClick={closeDrawer}
              aria-label="Закрыть меню"
            >
              <img decoding="async" src="/assets/arrow-icon.svg" alt="" width={18} height={18} />
            </button>
          </div>

          <ul className="nav-drawer__links">
            {NAV_LINKS.map((item) => {
              const isCurrent =
                pathname === item.href ||
                (item.href === '/projects' && pathname.startsWith('/projects/')) ||
                (item.href === '/media' && pathname.startsWith('/media/'));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={closeDrawer}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              {pathname === '/' ? (
                <a href="#contact" onClick={handleContactClick}>
                  Контакты
                </a>
              ) : (
                <Link href="/#contact" onClick={handleContactClick}>
                  Контакты
                </Link>
              )}
            </li>
          </ul>

          <div className="nav-drawer__footer">
            <div className="nav-drawer__contacts">
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
              <a href={settings.phoneHref}>{settings.phone}</a>
            </div>
            <div className="nav-drawer__socials">
              <a href={settings.whatsappUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              <a href={settings.pinterestUrl} target="_blank" rel="noopener noreferrer">
                Pinterest
              </a>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
