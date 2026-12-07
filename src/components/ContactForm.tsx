'use client';

import Link from 'next/link';
import { useCallback, useRef, useState, type FormEvent } from 'react';
import { AltchaWidget } from '@/components/AltchaWidget';

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const commentRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const [invalidField, setInvalidField] = useState<'name' | 'phone' | 'email' | 'altcha' | null>(
    null,
  );
  const [altchaPayload, setAltchaPayload] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleCaptchaState = useCallback((payload: string | null, state: string) => {
    setAltchaPayload(payload);
    if (state === 'verified') {
      setInvalidField((prev) => (prev === 'altcha' ? null : prev));
    }
  }, []);

  const resetCaptcha = () => {
    setAltchaPayload(null);
    setCaptchaKey((prev) => prev + 1);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInvalidField(null);

    const nameVal = nameRef.current?.value.trim() || '';
    const phoneVal = phoneRef.current?.value.trim() || '';
    const emailVal = emailRef.current?.value.trim() || '';
    const commentVal = commentRef.current?.value.trim() || '';
    const consentChecked = Boolean(consentRef.current?.checked);
    const phoneDigits = (phoneVal.match(/\d/g) || []).length;

    const missingName = !nameVal;
    const invalidPhone = !phoneVal || phoneDigits < 7;
    const invalidEmail = Boolean(emailVal) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

    if (missingName) {
      setInvalidField('name');
      setIsError(true);
      setStatusMessage('Пожалуйста, укажите имя.');
      nameRef.current?.focus();
      return;
    }

    if (invalidPhone) {
      setInvalidField('phone');
      setIsError(true);
      setStatusMessage('Пожалуйста, укажите корректный номер телефона.');
      phoneRef.current?.focus();
      return;
    }

    if (invalidEmail) {
      setInvalidField('email');
      setIsError(true);
      setStatusMessage('Пожалуйста, проверьте адрес электронной почты.');
      emailRef.current?.focus();
      return;
    }

    if (!consentChecked) {
      setIsError(true);
      setStatusMessage('Необходимо подтвердить согласие на обработку персональных данных.');
      consentRef.current?.focus();
      return;
    }

    if (!altchaPayload) {
      setInvalidField('altcha');
      setIsError(true);
      setStatusMessage('Пожалуйста, подтвердите, что вы не робот.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameVal,
          phone: phoneVal,
          email: emailVal,
          comment: commentVal,
          consent: consentChecked,
          altcha: altchaPayload,
          sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        field?: string;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        setIsError(true);
        if (result.field === 'altcha') {
          setInvalidField('altcha');
          resetCaptcha();
        }
        setStatusMessage(result.error || 'Не удалось отправить заявку. Попробуйте позже.');
        return;
      }

      setIsError(false);
      setStatusMessage('Спасибо! Заявка отправлена — мы свяжемся с вами в ближайшее время.');
      formRef.current?.reset();
      resetCaptcha();
    } catch {
      setIsError(true);
      setStatusMessage('Не удалось отправить заявку. Проверьте подключение к сети.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      className="contact-form"
      id="contact-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="contact-form__fields">
        <label
          className={
            invalidField === 'name' ? 'contact-form__field is-invalid' : 'contact-form__field'
          }
        >
          <span className="sr-only">Имя</span>
          <input
            ref={nameRef}
            type="text"
            name="name"
            placeholder="имя*"
            required
            autoComplete="name"
          />
        </label>

        <label
          className={
            invalidField === 'phone' ? 'contact-form__field is-invalid' : 'contact-form__field'
          }
        >
          <span className="sr-only">Номер телефона</span>
          <input
            ref={phoneRef}
            type="tel"
            name="phone"
            placeholder="номер телефона*"
            required
            autoComplete="tel"
          />
        </label>

        <label
          className={
            invalidField === 'email' ? 'contact-form__field is-invalid' : 'contact-form__field'
          }
        >
          <span className="sr-only">Электронная почта</span>
          <input
            ref={emailRef}
            type="email"
            name="email"
            placeholder="электронная почта"
            autoComplete="email"
          />
        </label>

        <label className="contact-form__field">
          <span className="sr-only">Комментарий</span>
          <input ref={commentRef} type="text" name="comment" placeholder="комментарий" />
        </label>
      </div>

      <label className="contact-form__consent">
        <input ref={consentRef} type="checkbox" name="consent" required />
        <span className="contact-form__checkbox" aria-hidden="true" />
        <span className="contact-form__consent-text">
          Я даю согласие на обработку моих персональных данных в соответствии с Федеральным законом
          от 27.07.2006 года №152-ФЗ «О персональных данных», на условиях и для целей,
          определенных в{' '}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            Политике обработки персональных данных
          </Link>
          .
        </span>
      </label>

      <AltchaWidget
        key={captchaKey}
        onVerify={handleCaptchaState}
        hasError={invalidField === 'altcha'}
      />

      <div className="contact-form__actions">
        <button type="submit" className="action-link contact-form__submit" disabled={submitting}>
          <span className="action-link__icon" aria-hidden="true">
            <img decoding="async" src="/assets/arrow-icon.svg" alt="" width={18} height={18} />
          </span>
          <span>Отправить</span>
        </button>
        <p
          className={isError ? 'contact-form__status is-error' : 'contact-form__status'}
          id="form-status"
          role="status"
          aria-live="polite"
        >
          {statusMessage}
        </p>
      </div>
    </form>
  );
}
