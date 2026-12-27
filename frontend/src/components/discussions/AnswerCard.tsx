'use client';

import * as React from 'react';
import { toast } from 'sonner';
import type { Answer } from '@/hooks/useDiscussions';
import { useVoteAnswer } from '@/hooks/useDiscussions';
import { VoteRail } from './VoteRail';

export interface AnswerCardProps {
  answer: Answer;
  questionId: number;
  index: number;
  token?: string;
  intent?: string | null;
  intentTarget?: number | null;
  intentDir?: 'up' | 'down' | null;
  onVoteSignedOut: (answerId: number, direction: 'up' | 'down') => void;
  onConsumeIntent: () => void;
}

function safeCount(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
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
 * One answer in the thread. Votes use the existing useVoteAnswer hook; a
 * signed-out vote is routed to the shared sign-in prompt, and a one-shot
 * vote intent for this answer resumes exactly once after authentication.
 */
export const AnswerCard: React.FC<AnswerCardProps> = ({
  answer,
  questionId,
  index,
  token,
  intent,
  intentTarget,
  intentDir,
  onVoteSignedOut,
  onConsumeIntent,
}) => {
  const voteAnswer = useVoteAnswer(questionId, answer.id);
  const [lastVote, setLastVote] = React.useState<'up' | 'down' | null>(null);
  const handledIntent = React.useRef(false);

  React.useEffect(() => {
    if (handledIntent.current) return;
    if (intent !== 'vote-answer' || intentTarget !== answer.id) return;
    if (!token) return;
    if (!intentDir) {
      handledIntent.current = true;
      onConsumeIntent();
      return;
    }
    handledIntent.current = true;
    voteAnswer.mutate(
      { voteType: intentDir, token },
      {
        onSuccess: () => {
          setLastVote(intentDir);
          toast.success('Vote recorded');
        },
        onError: (error) => toast.error(error.message || 'Failed to record vote.'),
        onSettled: onConsumeIntent,
      }
    );
  }, [intent, intentTarget, intentDir, token, answer.id, voteAnswer, onConsumeIntent]);

  const handleVote = (direction: 'up' | 'down') => {
    if (!token) {
      onVoteSignedOut(answer.id, direction);
      return;
    }
    if (voteAnswer.isPending) return;

    setLastVote(direction);
    voteAnswer.mutate(
      { voteType: direction, token },
      {
        onSuccess: () => toast.success('Vote recorded'),
        onError: (error) => {
          setLastVote(null);
          toast.error(error.message || 'Failed to record vote.');
        },
      }
    );
  };

  const date = formatDate(answer.created_at);
  const author = answer.user_name?.trim() || 'Student';

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-start sm:gap-5">
      <VoteRail
        score={safeCount(answer.votes_score)}
        upLabel={`Upvote answer ${index + 1}`}
        downLabel={`Downvote answer ${index + 1}`}
        upPressed={lastVote === 'up'}
        downPressed={lastVote === 'down'}
        disabled={voteAnswer.isPending}
        onUp={() => handleVote('up')}
        onDown={() => handleVote('down')}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            Answer {String(index + 1).padStart(2, '0')}
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-outline">
            <span className="min-w-0 max-w-full break-words font-semibold text-on-surface-variant [overflow-wrap:anywhere]">
              {author}
            </span>
            {date ? (
              <time dateTime={answer.created_at} className="font-mono tabular-nums">
                {date}
              </time>
            ) : null}
          </div>
        </div>

        <p className="max-w-prose whitespace-pre-line break-words text-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
          {answer.content}
        </p>
      </div>
    </article>
  );
};
