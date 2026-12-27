/**
 * Canonical site origin used for metadata, JSON-LD and sitemap entries.
 * Set NEXT_PUBLIC_SITE_URL in production; localhost keeps dev builds valid.
 */
const DEFAULT_SITE_URL = 'https://campuslens.in';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  try {
    return new URL(raw).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function absoluteUrl(path: string): string {
  try {
    return new URL(path, getSiteUrl()).toString();
  } catch {
    return getSiteUrl();
  }
}
