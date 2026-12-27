const FALLBACK_BASE = 'https://campuslens.invalid';

/**
 * Accepts only same-origin, single-slash relative paths. Rejects external
 * origins, protocol-relative URLs, backslashes, control chars, and auth/api
 * loops so callbackUrl can never become an open redirect.
 */
export function sanitizeCallbackUrl(
  raw: string | null | undefined,
  fallback = '/dashboard'
): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return fallback;
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  if (trimmed.includes('\\') || /[\u0000-\u001F\u007F]/.test(trimmed)) return fallback;

  try {
    const url = new URL(trimmed, FALLBACK_BASE);
    if (url.origin !== FALLBACK_BASE) return fallback;
    if (url.pathname.startsWith('/auth/') || url.pathname.startsWith('/api/')) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** Returns the current in-app pathname as a safe callback target. */
export function currentPathCallback(pathname: string | null | undefined, fallback = '/'): string {
  return sanitizeCallbackUrl(pathname || fallback, fallback);
}

export function buildAuthHref(
  authPath: '/auth/login' | '/auth/signup',
  callbackUrl?: string | null,
  extra?: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  const safeCallback = sanitizeCallbackUrl(callbackUrl, '/');
  params.set('callbackUrl', safeCallback);
  if (extra) {
    Object.entries(extra).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, value);
    });
  }
  return `${authPath}?${params.toString()}`;
}
