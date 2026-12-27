import * as React from 'react';
import Link from 'next/link';
import { Eye, MessageCircle, ThumbsUp } from 'lucide-react';
import type { Question } from '@/hooks/useDiscussions';
import { formatIndianNumber } from '@/lib/format';

export interface QuestionCardProps {
  question: Question;
  index?: number;
}

function safeCount(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function formatDate(value: string): string | null {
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

/**
 * Board card with a stretched title link, two-line excerpt, and a stat row.
 * Counts come straight from the question row.
 */
export const QuestionCard: React.FC<QuestionCardProps> = ({ question, index }) => {
  const votes = safeCount(question.votes_score);
  const answers = safeCount(question.answers_count);
  const views = safeCount(question.views);
  const date = formatDate(question.created_at);
  const author = question.user_name?.trim() || 'Student';

  return (
    <article className="group relative flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-outline hover:shadow-[var(--shadow-lift)]">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs tabular-nums text-outline">
          {typeof index === 'number' ? `Q-${String(index + 1).padStart(2, '0')}` : 'Question'}
        </span>
        {date ? (
          <time dateTime={question.created_at} className="font-mono text-xs tabular-nums text-outline">
            {date}
          </time>
        ) : null}
      </div>

      <h3 className="break-words font-display text-lg font-semibold leading-snug text-on-surface transition-colors duration-150 ease-[var(--ease-out)] [overflow-wrap:anywhere] group-hover:text-primary-text sm:text-xl">
        <Link
          href={`/discussions/${question.id}`}
          className="rounded-sm break-words after:absolute after:inset-0 after:content-[''] [overflow-wrap:anywhere]"
        >
          {question.title?.trim() || 'Untitled question'}
        </Link>
      </h3>

      <p className="line-clamp-2 break-words text-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
        {question.content}
      </p>

      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border-subtle pt-3 text-xs font-medium text-on-surface-variant">
        <span className="inline-flex items-center gap-1.5">
          <ThumbsUp aria-hidden="true" size={13} className="text-outline" />
          <span className="font-mono tabular-nums text-on-surface">{formatIndianNumber(votes)}</span>
          <span>{votes === 1 ? 'vote' : 'votes'}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle aria-hidden="true" size={13} className="text-outline" />
          <span className="font-mono tabular-nums text-on-surface">{formatIndianNumber(answers)}</span>
          <span>{answers === 1 ? 'answer' : 'answers'}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Eye aria-hidden="true" size={13} className="text-outline" />
          <span className="font-mono tabular-nums text-on-surface">{formatIndianNumber(views)}</span>
          <span>{views === 1 ? 'view' : 'views'}</span>
        </span>
        <span className="ml-auto min-w-0 max-w-full break-words text-right text-outline [overflow-wrap:anywhere]">
          Asked by {author}
        </span>
      </div>
    </article>
  );
};
