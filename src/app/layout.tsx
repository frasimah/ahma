import type { Metadata } from 'next';
import { Fragment, type ReactNode } from 'react';
import { CookieBanner } from '@/components/CookieBanner';
import { LightboxProvider } from '@/components/LightboxProvider';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { YandexMetrika } from '@/components/YandexMetrika';
import { getSiteSettings } from '@/lib/content';
import '@/styles/styles.css';
import '@/styles/pages.css';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: 'АХМА — Архитектурное бюро',
      template: '%s',
    },
    description:
      'Архитектурное бюро АХМА. Проектируем дома, где инженерия скрыта, а пространство интуитивно.',
    icons: {
      icon: [{ url: '/assets/favicon.svg', type: 'image/svg+xml' }],
    },
    verification: {
      yandex: settings.yandexVerification,
    },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <html lang="ru">
      <body id="top">
        <YandexMetrika counterId={settings.yandexMetrikaId} />
        <LightboxProvider>
          <SmoothScrollProvider />
          <SiteChrome settings={settings} />
          <Fragment>{children}</Fragment>
          <SiteFooter settings={settings} />
          <CookieBanner />
        </LightboxProvider>
      </body>
    </html>
  );
}
