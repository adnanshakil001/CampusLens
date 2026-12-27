import * as React from 'react';
import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

const TITLE = 'Create account';
const DESCRIPTION =
  'Create a CampusLens account to build a college shortlist, compare fees and placements, and join student Q&A.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/auth/signup') },
  openGraph: {
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    url: absoluteUrl('/auth/signup'),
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

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
