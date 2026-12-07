'use client';

import 'altcha/types/react';
import { useEffect, useRef } from 'react';

interface AltchaWidgetProps {
  onVerify: (payload: string | null, state: string) => void;
  hasError?: boolean;
}

export function AltchaWidget({ onVerify, hasError = false }: AltchaWidgetProps) {
  const widgetRef = useRef<HTMLElement>(null);
  const onVerifyRef = useRef(onVerify);
  onVerifyRef.current = onVerify;

  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;

    (async () => {
      await Promise.all([import('altcha'), import('altcha/i18n/ru')]);
      if (!active || !widgetRef.current) return;

      const el = widgetRef.current;
      const handleStateChange = (event: Event) => {
        const customEvent = event as CustomEvent<{ state?: string; payload?: string | null }>;
        const state = customEvent.detail?.state || 'unverified';
        const payload = state === 'verified' ? customEvent.detail?.payload || null : null;
        onVerifyRef.current(payload, state);
      };

      el.addEventListener('statechange', handleStateChange);
      cleanup = () => {
        el.removeEventListener('statechange', handleStateChange);
      };
    })();

    return () => {
      active = false;
      cleanup?.();
    };
  }, []);

  return (
    <div className={hasError ? 'contact-form__captcha is-invalid' : 'contact-form__captcha'}>
      <altcha-widget
        ref={widgetRef}
        challenge="/api/altcha/challenge"
        name="altcha"
        language="ru"
        auto="off"
        type="checkbox"
        display="standard"
      />
    </div>
  );
}
