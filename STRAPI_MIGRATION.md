# Подключение Strapi v5 CMS к Next.js сайту АХМА

Проект `ahma-next` полностью готов к работе со Strapi v5, при этом **не требует** запущенного локально Strapi для сборки и работы. Пока `STRAPI_URL` не задан (или сервер Strapi недоступен), Next.js автоматически использует локальные типизированные данные из `src/data/` с сохранением 100% контента и ассетов из `public/assets/`.

## 1. Переменные окружения (`.env.local`)

Скопируйте `.env.example` в `.env.local` и заполните параметры вашего Strapi-сервера:

```env
STRAPI_URL=https://cms.ahma.example.com
STRAPI_API_TOKEN=ваш_readonly_или_full_api_token
STRAPI_REVALIDATE_SECONDS=60
REVALIDATE_SECRET=придуманный_секрет_для_webhook
ALTCHA_HMAC_KEY=секрет_для_подписи_капчи_openssl_rand_hex_32
NEXT_PUBLIC_SITE_URL=https://ahma.example.com
```

- `STRAPI_URL`, `STRAPI_API_TOKEN` и `ALTCHA_HMAC_KEY` используются только на сервере (Server Components и API routes `/api/contact`, `/api/altcha/challenge`).
- Если `STRAPI_URL` пуст — `strapiFetch()` мгновенно возвращает `null` без сетевых запросов и задержек.

## 2. Content Types в Strapi

В папке `strapi-schemas/` подготовлены готовые схемы Strapi v5:

### Collections (`api/*`)
- `project` (`/api/projects`) — проекты портфолио (`slug`, `title`, `category` = `villas` | `public`, `categoryLabel`, `order`, `cover`, `hero`, `specs`, `concept`, `gallery`, `video`).
- `article` (`/api/articles`) — материалы и новости медиа-раздела (`slug`, `tag`, `date`, `order`, `title`, `lead`, `cover`, `coverCaption`, `coverNoDim`, `sections`, `extraImage`, `extraCaption`).
- `contact-request` (`/api/contact-requests`) — приём заявок с формы обратной связи (`POST /api/contact` в Next.js автоматически пересылает заявки в Strapi, если задан `STRAPI_URL`).

### Single Types (`api/*`)
- `site-setting` (`/api/site-setting`)
- `home-page` (`/api/home-page`)
- `bureau-page` (`/api/bureau-page`)
- `method-page` (`/api/method-page`)
- `ahma-dom-page` (`/api/ahma-dom-page`)
- `privacy-page` (`/api/privacy-page`)

### Shared Components (`components/shared/*`)
`spec-row.json`, `gallery-image.json`, `gallery-row.json`, `article-section.json`, `lined-item.json`, `method-card.json`, `geo-bubble.json`, `geo-city.json`.

## 3. Права доступа в Strapi

1. Либо выдайте `API Token` с правами `find` / `findOne` на все типы выше + `create` на `contact-request` (рекомендуется, хранится в `STRAPI_API_TOKEN`).
2. Либо откройте `Public -> find / findOne` на опубликованные типы данных в **Settings → Users & Permissions Plugin → Roles → Public**.

## 4. Мгновенное обновление кэша (Webhook Revalidation)

В Strapi создайте Webhook (`Settings → Webhooks`):
- **URL:** `https://ваш-домен/api/revalidate`
- **Headers:** `x-revalidate-secret: <значение REVALIDATE_SECRET>`
- **Events:** `entry.publish`, `entry.unpublish`, `entry.update`, `entry.delete`

Next.js вызовет `revalidateTag` / `revalidatePath` и обновит страницы сразу после публикации в Strapi.
