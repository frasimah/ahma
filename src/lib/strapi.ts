export interface StrapiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

const getBaseUrl = (): string => {
  return (process.env.STRAPI_URL || '').trim().replace(/\/+$/, '');
};

export const isStrapiConfigured = (): boolean => Boolean(getBaseUrl());

const getRevalidateSeconds = (): number => {
  const parsed = Number(process.env.STRAPI_REVALIDATE_SECONDS || '60');
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 60;
};

/**
 * Normalizes a Strapi v5 (flat) or v4 (nested `attributes`) entity to a plain object.
 */
export function unwrapEntity<T extends Record<string, unknown>>(entity: unknown): T | null {
  if (!entity || typeof entity !== 'object') return null;
  const obj = entity as Record<string, unknown>;
  if ('data' in obj && obj.data !== undefined) {
    return unwrapEntity<T>(obj.data);
  }
  if ('attributes' in obj && obj.attributes && typeof obj.attributes === 'object') {
    const { attributes, id, documentId } = obj as {
      attributes: Record<string, unknown>;
      id?: number | string;
      documentId?: string;
    };
    return {
      ...(id !== undefined ? { id } : {}),
      ...(documentId !== undefined ? { documentId } : {}),
      ...attributes,
    } as T;
  }
  return obj as T;
}

/**
 * Unwraps a Strapi collection response (`data: [...]`) into plain items.
 */
export function unwrapCollection<T extends Record<string, unknown>>(payload: unknown): T[] {
  if (!payload || typeof payload !== 'object') return [];
  const obj = payload as Record<string, unknown>;
  const rawList = Array.isArray(obj.data) ? obj.data : Array.isArray(payload) ? payload : [];
  return rawList.map((item) => unwrapEntity<T>(item)).filter((item): item is T => item !== null);
}

/**
 * Resolves a Strapi Media field (v4 nested, v5 flat, or raw string URL) into an image URL.
 */
export function resolveStrapiMedia(media: unknown, fallback = ''): string {
  if (!media) return fallback;
  if (typeof media === 'string') {
    if (
      media.startsWith('http://') ||
      media.startsWith('https://') ||
      media.startsWith('/assets/')
    ) {
      return media;
    }
    const base = getBaseUrl();
    if (!base) return media.startsWith('/') ? media : `/${media}`;
    return media.startsWith('/') ? `${base}${media}` : `${base}/${media}`;
  }

  const entity = unwrapEntity<{ url?: string }>(media);
  if (entity?.url) {
    return resolveStrapiMedia(entity.url, fallback);
  }
  return fallback;
}

/**
 * Executes a cached GET request against Strapi v5 REST API.
 * Returns `null` immediately when STRAPI_URL is unset or when Strapi is unreachable,
 * allowing callers to seamlessly fall back to local data.
 */
export async function strapiFetch<T>(
  endpoint: string,
  options?: {
    query?: Record<string, string>;
    tags?: string[];
  },
): Promise<T | null> {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    return null;
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = new URL(`${baseUrl}/api${normalizedEndpoint}`);

  if (options?.query) {
    for (const [key, value] of Object.entries(options.query)) {
      url.searchParams.set(key, value);
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  const token = process.env.STRAPI_API_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers,
      next: {
        revalidate: getRevalidateSeconds(),
        tags: options?.tags ?? ['strapi'],
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}
