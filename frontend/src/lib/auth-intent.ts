import { buildAuthHref, sanitizeCallbackUrl } from '@/lib/auth-redirect';

const BASE = 'https://campuslens.invalid';

/** Keys that carry a one-shot intent and must be stripped after it is consumed. */
export const INTENT_PARAM_KEYS = ['intent', 'target', 'dir'] as const;

export type AuthIntent = 'save' | 'review' | 'ask' | 'answer' | 'vote-question' | 'vote-answer';

/**
 * Adds a one-shot intent (and optional target/direction) to a validated
 * same-origin path, preserving existing query parameters.
 */
export function withIntent(
  rawPath: string,
  intent: AuthIntent,
  extra?: Record<string, string | number | undefined>
): string {
  const safePath = sanitizeCallbackUrl(rawPath, '/');
  const url = new URL(safePath, BASE);
  url.searchParams.set('intent', intent);

  if (extra) {
    Object.entries(extra).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

/** Builds a validated login/signup URL that returns to the intent-bearing path. */
export function buildIntentAuthHref(
  authPath: '/auth/login' | '/auth/signup',
  rawPath: string,
  intent: AuthIntent,
  extra?: Record<string, string | number | undefined>
): string {
  return buildAuthHref(authPath, withIntent(rawPath, intent, extra));
}

export function hasIntentParams(params: URLSearchParams): boolean {
  return INTENT_PARAM_KEYS.some((key) => params.has(key));
}

/** Returns a copy of search params without one-shot intent keys. */
export function stripIntentParams(params: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(params.toString());
  INTENT_PARAM_KEYS.forEach((key) => next.delete(key));
  return next;
}

/** Builds a pathname + query string (no hash) with intent keys removed. */
export function pathWithoutIntent(pathname: string, params: URLSearchParams): string {
  const next = stripIntentParams(params);
  const query = next.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function parsePositiveInt(value: string | null | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value.trim())) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
