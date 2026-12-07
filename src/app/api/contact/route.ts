import { NextResponse } from 'next/server';
import { verifyAltchaPayload } from '@/lib/altcha';
import { isStrapiConfigured } from '@/lib/strapi';

interface ContactPayload {
  name?: string;
  phone?: string;
  email?: string;
  comment?: string;
  consent?: boolean;
  altcha?: string;
  sourcePage?: string;
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ ok: false, error: 'Некорректный формат запроса.' }, { status: 400 });
  }

  const name = (body.name || '').trim();
  const phone = (body.phone || '').trim();
  const email = (body.email || '').trim();
  const comment = (body.comment || '').trim();
  const consent = Boolean(body.consent);
  const altcha = typeof body.altcha === 'string' ? body.altcha.trim() : '';
  const phoneDigits = (phone.match(/\d/g) || []).length;

  if (!name) {
    return NextResponse.json(
      { ok: false, field: 'name', error: 'Пожалуйста, укажите имя.' },
      { status: 400 },
    );
  }
  if (!phone || phoneDigits < 7) {
    return NextResponse.json(
      { ok: false, field: 'phone', error: 'Пожалуйста, укажите корректный номер телефона.' },
      { status: 400 },
    );
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, field: 'email', error: 'Пожалуйста, проверьте адрес электронной почты.' },
      { status: 400 },
    );
  }
  if (!consent) {
    return NextResponse.json(
      {
        ok: false,
        field: 'consent',
        error: 'Необходимо подтвердить согласие на обработку персональных данных.',
      },
      { status: 400 },
    );
  }
  if (!altcha) {
    return NextResponse.json(
      {
        ok: false,
        field: 'altcha',
        error: 'Пожалуйста, подтвердите, что вы не робот.',
      },
      { status: 400 },
    );
  }

  const verification = await verifyAltchaPayload(altcha);
  if (!verification.verified) {
    return NextResponse.json(
      {
        ok: false,
        field: 'altcha',
        error: 'Проверка безопасности не пройдена или устарела. Попробуйте ещё раз.',
      },
      { status: 400 },
    );
  }

  if (isStrapiConfigured()) {
    const strapiUrl = (process.env.STRAPI_URL || '').trim().replace(/\/+$/, '');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    const token = process.env.STRAPI_API_TOKEN?.trim();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${strapiUrl}/api/contact-requests`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          data: {
            name,
            phone,
            email: email || null,
            comment: comment || null,
            consent,
            sourcePage: body.sourcePage || '/',
          },
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: 'Не удалось сохранить заявку в CMS. Попробуйте позже.' },
          { status: 502 },
        );
      }

      return NextResponse.json({ ok: true, mode: 'strapi' }, { status: 200 });
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Сервер заявок временно недоступен. Попробуйте позже.' },
        { status: 502 },
      );
    }
  }

  return NextResponse.json({ ok: true, mode: 'local' }, { status: 200 });
}
