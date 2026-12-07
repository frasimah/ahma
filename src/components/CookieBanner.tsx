'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'ahma_cookie_consent';

export function CookieBanner() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === 'accepted') {
        return;
      }
    } catch {
      // ignore storage errors
    }

    setMounted(true);
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 450);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  if (!mounted) return null;

  const handleAccept = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'accepted');
    } catch {
      // ignore storage errors
    }
    setVisible(false);
    window.setTimeout(() => setMounted(false), 350);
  };

  return (
    <aside
      className={visible ? 'cookie-banner is-visible' : 'cookie-banner'}
      id="cookie-banner"
      role="dialog"
      aria-live="polite"
      aria-label="Уведомление об использовании файлов cookie"
    >
      <p className="cookie-banner__text">
        Мы используем файлы cookie, а также сервисы Яндекс.Метрика (ООО «ЯНДЕКС») и Google
        Analytics (Google LLC) для сбора маркетинговой статистики и стабильной работы сайта. Нажимая
        «Принять», вы соглашаетесь с{' '}
        <Link href="/privacy">Политикой обработки персональных данных</Link>.
      </p>
      <div className="cookie-banner__actions">
        <button
          type="button"
          className="cookie-banner__accept"
          id="cookie-accept"
          onClick={handleAccept}
        >
          Принять
        </button>
        <Link href="/privacy" className="cookie-banner__more">
          Подробнее
        </Link>
      </div>
    </aside>
  );
}
