import * as React from 'react';
import type { Metadata } from 'next';
import { DiscussDetailClient } from '@/components/discussions/DiscussDetailClient';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Answer, Question } from '@/hooks/useDiscussions';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

interface QuestionDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

interface QuestionDetailPayload {
  question: Question;
  answers: Answer[];
}

async function getQuestionDetail(id: number): Promise<QuestionDetailPayload | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  try {
    const response = await fetch(`${baseUrl}/discussions/${id}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;
    return (await response.json()) as QuestionDetailPayload;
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
}: QuestionDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const questionId = /^\d+$/.test(id) ? Number(id) : Number.NaN;
  const data = await getQuestionDetail(questionId);
  const canonical = absoluteUrl(`/discussions/${id}`);

  if (!data) {
    const title = 'Student question | CampusLens';
    const description = 'A question from the CampusLens student Q&A board.';
    return {
      title: 'Student question',
      description,
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: canonical,
        type: 'article',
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

  const { question } = data;
  const title = `${truncate(question.title, 40)} - Q&A`;
  const socialTitle = `${truncate(question.title, 55)} - Student Q&A | CampusLens`;
  const description = truncate(question.content);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      type: 'article',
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

function buildStructuredData(id: string, data: QuestionDetailPayload | null): unknown[] {
  if (!data) return [];
  const { question } = data;
  const answers = Array.isArray(data.answers) ? data.answers : [];
  const upvotes = Number(question.votes_score);
  const dateCreated = question.created_at ? new Date(question.created_at) : null;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'QAPage',
      url: absoluteUrl(`/discussions/${id}`),
      mainEntity: {
        '@type': 'Question',
        name: question.title,
        text: question.content,
        answerCount: answers.length,
        ...(Number.isFinite(upvotes) ? { upvoteCount: upvotes } : {}),
        ...(question.user_name ? { author: { '@type': 'Person', name: question.user_name } } : {}),
        ...(dateCreated && !Number.isNaN(dateCreated.getTime())
          ? { dateCreated: dateCreated.toISOString() }
          : {}),
        ...(answers.length > 0
          ? {
              suggestedAnswer: answers.map((answer) => {
                const answerUpvotes = Number(answer.votes_score);
                const answerDate = answer.created_at ? new Date(answer.created_at) : null;
                return {
                  '@type': 'Answer',
                  text: answer.content,
                  ...(Number.isFinite(answerUpvotes) ? { upvoteCount: answerUpvotes } : {}),
                  ...(answer.user_name
                    ? { author: { '@type': 'Person', name: answer.user_name } }
                    : {}),
                  ...(answerDate && !Number.isNaN(answerDate.getTime())
                    ? { dateCreated: answerDate.toISOString() }
                    : {}),
                };
              }),
            }
          : {}),
      },
    },
  ];
}

function DetailFallback() {
  return (
    <div className="flex-grow bg-background py-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading the question…</span>
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export default async function QuestionDetailPage({
  params,
  searchParams,
}: QuestionDetailPageProps) {
  const { id } = await params;
  // Keep the route search-dependent so Next 16.2's router cache cannot
  // restore a stripped one-shot intent param (vercel/next.js#92187).
  void (await searchParams);

  const questionId = /^\d+$/.test(id) ? Number(id) : Number.NaN;
  const data = await getQuestionDetail(questionId);
  const structuredData = buildStructuredData(id, data);

  return (
    <>
      <script
        type="application/ld+json"
        // Escape '<' so stored question text can never close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <React.Suspense fallback={<DetailFallback />}>
        <DiscussDetailClient questionId={questionId} />
      </React.Suspense>
    </>
  );
}
