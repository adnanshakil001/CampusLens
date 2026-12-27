import * as React from 'react';
import type { Metadata } from 'next';
import { CheckCircle2, FileCheck2 } from 'lucide-react';
import type { College } from '@/hooks/useColleges';
import { HeroPreview } from '@/components/home/HeroPreview';
import { CutoffField } from '@/components/home/CutoffField';
import { TrustBar } from '@/components/home/TrustBar';
import { ToolsBento } from '@/components/home/ToolsBento';
import { FeaturedDirectoryView } from '@/components/home/FeaturedDirectoryView';
import { PopularComparisons } from '@/components/home/PopularComparisons';
import { HowItWorks } from '@/components/home/HowItWorks';
import { QaPreview } from '@/components/home/QaPreview';
import { MethodologyFaq } from '@/components/home/MethodologyFaq';
import { FinalCta } from '@/components/home/FinalCta';
import { HOME_FAQS } from '@/components/home/faqs';
import { Reveal } from '@/components/motion/Reveal';
import { absoluteUrl, getSiteUrl } from '@/lib/site';

export const revalidate = 300;

const HOME_TITLE = 'CampusLens — Find the Indian college that fits your rank';
const HOME_DESCRIPTION =
  'Check your rank against recorded Indian college cutoffs, compare annual fees and placement outcomes side by side, and save a shortlist grounded in real data.';

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: absoluteUrl('/') },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: absoluteUrl('/'),
    type: 'website',
    locale: 'en_IN',
    siteName: 'CampusLens',
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

async function getHomeColleges(): Promise<College[] | undefined> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  try {
    const response = await fetch(`${baseUrl}/colleges?limit=24`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return undefined;
    const data: unknown = await response.json();
    return Array.isArray(data) && data.length > 0 ? (data as College[]) : undefined;
  } catch {
    // Backend asleep or unreachable during ISR — islands retry on the client.
    return undefined;
  }
}

async function getHomeExams(): Promise<string[] | undefined> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  try {
    const response = await fetch(`${baseUrl}/predictor/exams`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return undefined;
    const data: unknown = await response.json();
    if (!Array.isArray(data)) return undefined;
    const exams = data.filter(
      (exam): exam is string => typeof exam === 'string' && exam.trim().length > 0
    );
    return exams.length > 0 ? exams : undefined;
  } catch {
    return undefined;
  }
}

export default async function HomePage() {
  const [initialColleges, initialExams] = await Promise.all([
    getHomeColleges(),
    getHomeExams(),
  ]);

  const siteUrl = getSiteUrl();
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'CampusLens',
      url: absoluteUrl('/'),
      description: HOME_DESCRIPTION,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${siteUrl}/colleges?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'CampusLens',
      url: absoluteUrl('/'),
      sameAs: ['https://github.com/adnanshakil001/CampusLens'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];

  return (
    <div className="bg-background text-on-surface">
      <script
        type="application/ld+json"
        // Escape '<' so serialized FAQ/answer text can never close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      {/* Hero — server-rendered visible; no hidden LCP animation */}
      <section className="paper-grain relative isolate overflow-hidden border-b border-border-subtle bg-surface/60">
        <CutoffField className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] lg:block" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-x-[56px] lg:px-8 lg:py-24">
          <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-7">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
              Rank-first college discovery · India
            </p>
            <h1 className="max-w-3xl font-display text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-tight text-on-surface text-balance">
              Find the Indian college that{' '}
              <span className="text-secondary-text">fits your rank.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-on-surface-variant text-pretty sm:text-lg">
              For students and families weighing Indian colleges after entrance exams. Check
              which branches your rank can reach from recorded cutoffs, compare annual tuition
              against placement outcomes, and keep a shortlist you can return to.
            </p>
            <div className="flex w-full max-w-xl flex-col gap-2.5 border-t border-border-subtle pt-5 text-sm text-on-surface-variant">
              <p className="flex items-start gap-2">
                <CheckCircle2
                  aria-hidden="true"
                  size={16}
                  className="mt-0.5 shrink-0 text-status-success"
                />
                <span>No account needed to check a rank or browse colleges.</span>
              </p>
              <p className="flex items-start gap-2">
                <FileCheck2
                  aria-hidden="true"
                  size={16}
                  className="mt-0.5 shrink-0 text-primary-text"
                />
                <span>Only recorded fields are shown; missing values read “Not listed”.</span>
              </p>
            </div>
          </div>

          <div className="relative min-w-0 lg:col-span-5">
            <HeroPreview />
          </div>
        </div>
      </section>

      <TrustBar exams={initialExams ?? null} />

      <Reveal>
        <ToolsBento />
      </Reveal>

      <FeaturedDirectoryView initialColleges={initialColleges} />

      <PopularComparisons initialColleges={initialColleges} />

      <Reveal>
        <HowItWorks />
      </Reveal>

      <QaPreview />

      <Reveal>
        <MethodologyFaq />
      </Reveal>

      <Reveal>
        <FinalCta />
      </Reveal>
    </div>
  );
}
