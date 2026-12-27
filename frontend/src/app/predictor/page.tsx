import * as React from 'react';
import type { Metadata } from 'next';
import { PredictorClient } from '@/components/predictor/PredictorClient';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

const TITLE = 'Rank & Cutoff Predictor';
const DESCRIPTION =
  'Check which Indian colleges and branches your entrance-exam rank can reach. Cutoff matches are labelled Safe, Target or Reach from recorded closing ranks.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/predictor') },
  openGraph: {
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    url: absoluteUrl('/predictor'),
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

function PredictorFallback() {
  return (
    <div className="flex-grow bg-background py-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading the rank predictor…</span>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-6">
          <div className="h-3 w-48 animate-pulse rounded bg-surface-muted" />
          <div className="h-10 w-full max-w-lg animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-surface-muted" />
        </div>
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-[520px] animate-pulse rounded-2xl border border-border-subtle bg-surface lg:col-span-4" />
          <div className="h-[420px] animate-pulse rounded-2xl border border-border-subtle bg-surface lg:col-span-8" />
        </div>
      </div>
    </div>
  );
}

export default async function PredictorPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Awaiting searchParams keeps this route search-dependent. Next 16.2's
  // router cache otherwise restores stale query strings when a bare
  // /predictor is requested after a shared ?exam=... link (vercel/next.js#92187).
  void (await searchParams);

  return (
    <React.Suspense fallback={<PredictorFallback />}>
      <PredictorClient />
    </React.Suspense>
  );
}
