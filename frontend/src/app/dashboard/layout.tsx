import * as React from 'react';
import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

const TITLE = 'Student desk';
const DESCRIPTION =
  'Your saved college shortlist, kept together in one place with quick links to the directory, rank predictor and comparison matrix.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/dashboard') },
  robots: { index: false, follow: false },
  openGraph: {
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    url: absoluteUrl('/dashboard'),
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

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
