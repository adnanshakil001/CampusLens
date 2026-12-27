import * as React from 'react';
import type { Metadata } from 'next';
import { DiscussionsClient } from '@/components/discussions/DiscussionsClient';
import { Skeleton } from '@/components/ui/Skeleton';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

const TITLE = 'Student Q&A';
const DESCRIPTION =
  'Ask and answer questions about Indian college cutoffs, hostels, fees and placements. The board is ranked by votes and open to every student.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/discussions') },
  openGraph: {
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    url: absoluteUrl('/discussions'),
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

function BoardFallback() {
  return (
    <div className="flex-grow bg-background py-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading the Q&amp;A board…</span>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-6">
          <div className="h-3 w-40 animate-pulse rounded bg-surface-muted" />
          <div className="h-10 w-full max-w-lg animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded bg-surface-muted" />
        </div>
        <div className="h-16 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface" />
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5"
          >
            <Skeleton variant="text" className="h-6 w-3/4" />
            <Skeleton variant="text" className="h-4 w-full" />
            <Skeleton variant="text" className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function DiscussionsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Awaiting searchParams keeps this route search-dependent. Next 16.2's
  // router cache otherwise restores a stripped intent param on the next
  // navigation (vercel/next.js#92187).
  void (await searchParams);

  return (
    <React.Suspense fallback={<BoardFallback />}>
      <DiscussionsClient />
    </React.Suspense>
  );
}
