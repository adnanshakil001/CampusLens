import * as React from 'react';
import type { Metadata } from 'next';
import { CollegesClient } from '@/components/colleges/CollegesClient';
import { College } from '@/hooks/useColleges';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

export const revalidate = 300;

const TITLE = 'College directory';
const DESCRIPTION =
  'Search Indian colleges by name, city, state, tuition, rating or entrance cutoff, then compare them side by side. Every field comes from the directory record.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/colleges') },
  openGraph: {
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    url: absoluteUrl('/colleges'),
    type: 'website',
    locale: 'en_IN',
    siteName: 'CampusLens',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    images: [TWITTER_IMAGE],
  },
};

async function getInitialColleges(): Promise<College[] | undefined> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  try {
    const res = await fetch(`${baseUrl}/colleges?limit=24`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : undefined;
  } catch {
    // Fall back gracefully if backend is cold-starting or unreachable during ISR
    return undefined;
  }
}

function DirectoryFallback() {
  return (
    <div className="flex-grow bg-background text-on-surface" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading the college directory…</span>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <header className="flex flex-col gap-6 border-b border-border-subtle pb-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="flex flex-col gap-3 lg:col-span-7">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
                College directory · India
              </p>
              <h1 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-on-surface text-balance">
                Every college, on the record.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant text-pretty sm:text-base">
                Search the directory by name, city, state, tuition or rank. Every field comes from
                the stored record; a missing value reads “Not listed” instead of being guessed.
              </p>
            </div>
            <div className="flex flex-col gap-2 lg:col-span-5">
              <div className="h-13 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]" />
              <div className="h-4 w-56 animate-pulse rounded bg-surface-muted" />
            </div>
          </div>
        </header>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="hidden h-96 animate-pulse rounded-2xl border border-border-subtle bg-surface lg:col-span-3 lg:block" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3 lg:gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl border border-border-subtle bg-surface"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function CollegesPage() {
  const initialColleges = await getInitialColleges();

  return (
    <React.Suspense fallback={<DirectoryFallback />}>
      <CollegesClient initialColleges={initialColleges} />
    </React.Suspense>
  );
}
