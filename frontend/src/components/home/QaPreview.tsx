'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Eye,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  ThumbsUp,
} from 'lucide-react';
import { useQuestions, type Question } from '@/hooks/useDiscussions';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/motion/Reveal';
import { revealDelay } from '@/lib/motion';
import { buttonStyles } from '@/lib/button-styles';

function formatQuestionDate(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function safeCount(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function QuestionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-col gap-2">
        <Skeleton variant="text" className="h-5 w-4/5" />
        <Skeleton variant="text" className="h-4 w-full" />
        <Skeleton variant="text" className="h-4 w-2/3" />
      </div>
      <div className="mt-auto flex flex-col gap-3 border-t border-border-subtle pt-3">
        <div className="flex gap-4">
          <Skeleton variant="text" className="h-3 w-14" />
          <Skeleton variant="text" className="h-3 w-14" />
          <Skeleton variant="text" className="h-3 w-14" />
        </div>
        <Skeleton variant="text" className="h-3 w-2/5" />
      </div>
    </div>
  );
}

/**
 * Three real questions from the existing Q&A feed. The dev database is empty
 * today, so the designed empty state is the expected first render; loading
 * and error states are explicit and recoverable.
 */
export const QaPreview: React.FC = () => {
  const { data, isLoading, isError, isFetching, refetch } = useQuestions();

  const topQuestions = React.useMemo<Question[]>(() => {
    if (!Array.isArray(data)) return [];
    return [...data]
      .sort((a, b) => {
        const voteDiff = safeCount(b.votes_score) - safeCount(a.votes_score);
        if (voteDiff !== 0) return voteDiff;
        const answerDiff = safeCount(b.answers_count) - safeCount(a.answers_count);
        if (answerDiff !== 0) return answerDiff;
        const bTime = new Date(b.created_at).getTime();
        const aTime = new Date(a.created_at).getTime();
        return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime);
      })
      .slice(0, 3);
  }, [data]);

  return (
    <section aria-labelledby="qa-preview-heading" className="bg-surface-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
              05 — Student Q&amp;A
            </p>
            <h2
              id="qa-preview-heading"
              className="font-display text-3xl font-semibold tracking-tight text-on-surface text-balance sm:text-4xl"
            >
              Ask what the brochure leaves out
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant text-pretty">
              Questions from students about cutoffs, hostels, fees and placements, answered by
              the community and ranked by votes.
            </p>
          </div>
          <Link
            href="/discussions"
            className={buttonStyles({ variant: 'outline', size: 'md', className: 'self-start lg:self-auto' })}
          >
            <MessageSquare aria-hidden="true" size={15} />
            <span>Open Q&amp;A board</span>
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>

        {isLoading ? (
          <div
            aria-busy="true"
            aria-live="polite"
            className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            <span className="sr-only">Loading student questions…</span>
            {Array.from({ length: 3 }).map((_, index) => (
              <QuestionSkeleton key={index} />
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-error/25 bg-error/10 p-6 sm:flex-row sm:items-center"
          >
            <div>
              <h3 className="font-display text-xl font-semibold text-on-surface">
                Student questions could not be loaded
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
                The Q&amp;A feed did not respond. Retry, or open the board to try again there.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  void refetch();
                }}
                isLoading={isFetching}
              >
                {!isFetching ? <RefreshCw aria-hidden="true" size={14} /> : null}
                <span>Retry feed</span>
              </Button>
              <Link
                href="/discussions"
                className={buttonStyles({ variant: 'primary', size: 'md' })}
              >
                <span>Open Q&amp;A board</span>
                <ArrowRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </div>
        ) : topQuestions.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<MessageSquare aria-hidden="true" size={22} />}
              title="No student questions yet"
              description="The Q&A board is quiet right now. Be the first to ask about cutoffs, hostels or placements."
              primaryAction={{ label: 'Ask the first question', href: '/discussions' }}
              secondaryAction={{ label: 'Explore colleges', href: '/colleges' }}
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {topQuestions.map((question, index) => {
              const date = formatQuestionDate(question.created_at);
              const votes = safeCount(question.votes_score);
              const answers = safeCount(question.answers_count);
              const views = safeCount(question.views);
              const author = question.user_name?.trim() || 'Student';
              return (
                <Reveal key={question.id} delay={revealDelay(index)} className="h-full">
                  <Card className="relative flex h-full flex-col gap-3 rounded-2xl p-5">
                    <h3 className="font-display text-lg font-semibold leading-snug text-on-surface text-balance">
                      <Link
                        href={`/discussions/${question.id}`}
                        className="rounded-sm after:absolute after:inset-0 after:content-[''] transition-colors duration-150 ease-[var(--ease-out)] hover:text-primary-text"
                      >
                        {question.title?.trim() || 'Untitled question'}
                      </Link>
                    </h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-on-surface-variant">
                      {question.content}
                    </p>

                    <div className="mt-auto flex flex-col gap-3 border-t border-border-subtle pt-3">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-on-surface-variant">
                        <span className="inline-flex items-center gap-1.5">
                          <ThumbsUp aria-hidden="true" size={13} className="text-outline" />
                          <span className="font-mono tabular-nums text-on-surface">{votes}</span>
                          <span>{votes === 1 ? 'vote' : 'votes'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MessageCircle aria-hidden="true" size={13} className="text-outline" />
                          <span className="font-mono tabular-nums text-on-surface">{answers}</span>
                          <span>{answers === 1 ? 'answer' : 'answers'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Eye aria-hidden="true" size={13} className="text-outline" />
                          <span className="font-mono tabular-nums text-on-surface">{views}</span>
                          <span>{views === 1 ? 'view' : 'views'}</span>
                        </span>
                      </div>
                      <p className="text-xs text-outline">
                        Asked by {author}
                        {date ? (
                          <>
                            {' · '}
                            <time dateTime={question.created_at}>{date}</time>
                          </>
                        ) : null}
                      </p>
                    </div>
                  </Card>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
