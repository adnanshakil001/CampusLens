import * as React from 'react';
import type { Metadata } from 'next';
import { CollegeDetailClient } from '@/components/colleges/CollegeDetailClient';
import { Skeleton } from '@/components/ui/Skeleton';
import type { College } from '@/hooks/useColleges';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

interface CollegeDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function getCollege(slug: string): Promise<College | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  try {
    const response = await fetch(`${baseUrl}/colleges/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;
    return (await response.json()) as College;
  } catch {
    return null;
  }
}

function truncate(value: string, max = 155): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

export async function generateMetadata({
  params,
}: CollegeDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const college = await getCollege(slug);
  const canonical = absoluteUrl(`/colleges/${college?.slug || slug}`);

  if (!college) {
    const title = 'College directory entry | CampusLens';
    const description = 'Fees, placements and recorded cutoffs for an Indian college.';
    return {
      title: 'College directory entry',
      description,
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: canonical,
        type: 'website',
        locale: 'en_IN',
        siteName: 'CampusLens',
        images: [OG_IMAGE],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [TWITTER_IMAGE],
      },
    };
  }

  const title = `${truncate(college.name, 30)} - Fees & Cutoffs`;
  const description = truncate(
    college.overview ||
      `Fees, placements and recorded cutoffs for ${college.name}${
        college.location ? ` in ${college.location}` : ''
      }.`
  );
  const socialTitle = `${truncate(college.name, 45)} - Fees & Cutoffs | CampusLens`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      type: 'website',
      locale: 'en_IN',
      siteName: 'CampusLens',
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [TWITTER_IMAGE],
    },
  };
}

function buildStructuredData(slug: string, college: College | null): unknown[] {
  const url = absoluteUrl(`/colleges/${college?.slug || slug}`);
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Directory', item: absoluteUrl('/colleges') },
      { '@type': 'ListItem', position: 3, name: college?.name || slug, item: url },
    ],
  };

  if (!college) return [breadcrumb];

  const address = {
    '@type': 'PostalAddress',
    ...(college.location ? { streetAddress: college.location } : {}),
    ...(college.city ? { addressLocality: college.city } : {}),
    ...(college.state ? { addressRegion: college.state } : {}),
    addressCountry: 'IN',
  };

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollegeOrUniversity',
      name: college.name,
      url,
      ...(college.overview ? { description: college.overview } : {}),
      ...(college.established ? { foundingDate: String(college.established) } : {}),
      ...(college.location || college.city || college.state ? { address } : {}),
      ...(college.logo_url ? { logo: college.logo_url } : {}),
    },
    breadcrumb,
  ];
}

function DetailFallback() {
  return (
    <div className="flex-grow bg-background" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading college details…</span>
      <div className="border-b border-border-subtle bg-primary">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-3 w-48 bg-on-primary/20" />
          <Skeleton className="h-12 w-full max-w-2xl bg-on-primary/20" />
          <Skeleton className="h-4 w-64 bg-on-primary/20" />
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-11 w-full max-w-md" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-2xl lg:col-span-8" />
          <Skeleton className="h-64 rounded-2xl lg:col-span-4" />
        </div>
      </div>
    </div>
  );
}

export default async function CollegeDetailPage({ params }: CollegeDetailPageProps) {
  const { slug } = await params;
  const college = await getCollege(slug);
  const structuredData = buildStructuredData(slug, college);

  return (
    <>
      <script
        type="application/ld+json"
        // Escape '<' so stored overview text can never close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <React.Suspense fallback={<DetailFallback />}>
        <CollegeDetailClient key={slug} slug={slug} />
      </React.Suspense>
    </>
  );
}
