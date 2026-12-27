import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 3600;

const LAST_UPDATED = new Date('2026-12-22T00:00:00.000Z');
const PAGE_SIZE = 100;
const MAX_PAGES = 10;

interface ListedCollege {
  slug?: unknown;
  updated_at?: unknown;
}

async function getDirectoryEntries(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  try {
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const response = await fetch(
        `${baseUrl}/colleges?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
        {
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(2500),
        }
      );
      if (!response.ok) break;

      const data: unknown = await response.json();
      if (!Array.isArray(data) || data.length === 0) break;

      let added = 0;
      for (const raw of data as ListedCollege[]) {
        const slug = typeof raw?.slug === 'string' ? raw.slug.trim() : '';
        if (!slug || /[\s/?#]/.test(slug) || seen.has(slug)) continue;
        seen.add(slug);
        added += 1;
        const modified =
          typeof raw.updated_at === 'string' && !Number.isNaN(Date.parse(raw.updated_at))
            ? new Date(raw.updated_at)
            : LAST_UPDATED;
        entries.push({
          url: absoluteUrl(`/colleges/${encodeURIComponent(slug)}`),
          lastModified: modified,
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }

      if (data.length < PAGE_SIZE || added === 0) break;
    }
  } catch {
    // Backend asleep or unreachable at build: keep the static routes only.
  }

  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl('/'),
      lastModified: LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: absoluteUrl('/colleges'),
      lastModified: LAST_UPDATED,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/predictor'),
      lastModified: LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/compare'),
      lastModified: LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/discussions'),
      lastModified: LAST_UPDATED,
      changeFrequency: 'daily',
      priority: 0.7,
    },
    {
      url: absoluteUrl('/privacy'),
      lastModified: LAST_UPDATED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: absoluteUrl('/terms'),
      lastModified: LAST_UPDATED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  const collegeRoutes = await getDirectoryEntries();
  return [...staticRoutes, ...collegeRoutes];
}
