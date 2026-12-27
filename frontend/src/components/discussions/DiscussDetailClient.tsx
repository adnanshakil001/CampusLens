'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import {
  ChevronRight,
  Eye,
  LogIn,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useCreateAnswer, useQuestionDetail, useVoteQuestion } from '@/hooks/useDiscussions';
import { AnswerCard } from './AnswerCard';
import { VoteRail } from './VoteRail';
import { formatIndianNumber } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { SignInPrompt } from '@/components/auth/SignInPrompt';
import {
  INTENT_PARAM_KEYS,
  parsePositiveInt,
  pathWithoutIntent,
  withIntent,
} from '@/lib/auth-intent';

export interface DiscussDetailClientProps {
  questionId: number;
}

interface AuthPromptState {
  title: string;
  description: string;
  callbackUrl: string;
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

function DetailSkeleton() {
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

/**
 * Question detail. Votes and the answer composer use the existing mutation
 * hooks; signed-out actions preserve a one-shot intent that resumes the vote
 * once or refocuses the composer after authentication.
 */
export const DiscussDetailClient: React.FC<DiscussDetailClientProps> = ({ questionId }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();
  const { data: session } = useSession();
  const token = session?.user?.accessToken;

  const { data, isLoading, error, isFetching, refetch } = useQuestionDetail(questionId);
  const voteQuestion = useVoteQuestion(questionId);
  const createAnswer = useCreateAnswer(questionId);

  const [answerContent, setAnswerContent] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);
  const [lastQuestionVote, setLastQuestionVote] = React.useState<'up' | 'down' | null>(null);
  const [authPrompt, setAuthPrompt] = React.useState<AuthPromptState | null>(null);
  const answerRef = React.useRef<HTMLTextAreaElement>(null);

  const intent = searchParams.get('intent');
  const intentTarget = parsePositiveInt(searchParams.get('target'));
  const rawDir = searchParams.get('dir');
  const intentDir: 'up' | 'down' | null = rawDir === 'up' || rawDir === 'down' ? rawDir : null;

  const stripIntent = React.useCallback(() => {
    const params = new URLSearchParams(paramsString);
    INTENT_PARAM_KEYS.forEach((key) => params.delete(key));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname || `/discussions/${questionId}`, {
      scroll: false,
    });
  }, [paramsString, pathname, router, questionId]);

  const requestAuth = React.useCallback(
    (
      nextIntent: 'vote-question' | 'vote-answer' | 'answer',
      extra: Record<string, string | number | undefined> | undefined,
      title: string,
      description: string
    ) => {
      const base = pathWithoutIntent(
        pathname || `/discussions/${questionId}`,
        new URLSearchParams(paramsString)
      );
      setAuthPrompt({
        title,
        description,
        callbackUrl: withIntent(base, nextIntent, extra),
      });
    },
    [pathname, paramsString, questionId]
  );

  // Resume a one-shot question vote exactly once.
  const handledQuestionVote = React.useRef(false);
  React.useEffect(() => {
    if (handledQuestionVote.current) return;
    if (intent !== 'vote-question') return;
    if (!intentDir) {
      handledQuestionVote.current = true;
      stripIntent();
      return;
    }
    if (!token) return;
    handledQuestionVote.current = true;
    voteQuestion.mutate(
      { voteType: intentDir, token },
      {
        onSuccess: () => {
          setLastQuestionVote(intentDir);
          toast.success('Vote recorded');
        },
        onError: (mutationError) =>
          toast.error(mutationError.message || 'Failed to record vote.'),
        onSettled: stripIntent,
      }
    );
  }, [intent, intentDir, token, voteQuestion, stripIntent]);

  // After auth, return to the answer composer and focus it; never auto-submit.
  // Wait for the question payload so the textarea is actually mounted.
  React.useEffect(() => {
    if (intent !== 'answer' || !token || !data) return;
    answerRef.current?.focus();
    stripIntent();
  }, [intent, token, data, stripIntent]);

  const handleQuestionVote = (direction: 'up' | 'down') => {
    if (!token) {
      requestAuth(
        'vote-question',
        { dir: direction },
        'Sign in to vote',
        'Sign in to record your vote on this question. You will return here and the vote will be applied once.'
      );
      return;
    }
    if (voteQuestion.isPending) return;

    setLastQuestionVote(direction);
    voteQuestion.mutate(
      { voteType: direction, token },
      {
        onSuccess: () => toast.success('Vote recorded'),
        onError: (mutationError) => {
          setLastQuestionVote(null);
          toast.error(mutationError.message || 'Failed to record vote.');
        },
      }
    );
  };

  const handlePostAnswer = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmed = answerContent.trim();
    if (trimmed.length < 5) {
      setFormError('Your answer must be at least 5 characters long.');
      return;
    }
    if (!token) {
      requestAuth(
        'answer',
        undefined,
        'Sign in to answer',
        'Sign in to answer this question. You will return here with the composer focused; your answer is never submitted automatically.'
      );
      return;
    }

    try {
      await createAnswer.mutateAsync({ content: trimmed, token });
      setAnswerContent('');
      toast.success('Answer posted');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to post answer.');
    }
  };

  if (isLoading) return <DetailSkeleton />;

  if (error || !data) {
    return (
      <div className="flex-grow bg-background">
        <div className="mx-auto flex max-w-3xl flex-col px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            icon={<RefreshCw aria-hidden="true" size={22} />}
            title="Question not found"
            description="This question may have been removed, or the discussions API is offline right now."
            primaryAction={{
              label: isFetching ? 'Retrying…' : 'Retry',
              onClick: () => {
                void refetch();
              },
            }}
            secondaryAction={{ label: 'Back to Q&A board', href: '/discussions' }}
          />
        </div>
      </div>
    );
  }

  const { question } = data;
  const answerRows = Array.isArray(data.answers) ? data.answers : [];
  const date = formatDate(question.created_at);
  const author = question.user_name?.trim() || 'Student';
  const views = safeCount(question.views);

  return (
    <div className="flex-grow bg-background text-on-surface">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-outline">
            <li>
              <Link href="/" className="rounded-sm underline-offset-4 hover:text-on-surface hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} />
            </li>
            <li>
              <Link href="/discussions" className="rounded-sm underline-offset-4 hover:text-on-surface hover:underline">
                Q&amp;A
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} />
            </li>
            <li aria-current="page" className="max-w-[220px] truncate text-on-surface-variant">
              Question #{question.id}
            </li>
          </ol>
        </nav>

        <article className="flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <VoteRail
              score={safeCount(question.votes_score)}
              upLabel="Upvote question"
              downLabel="Downvote question"
              upPressed={lastQuestionVote === 'up'}
              downPressed={lastQuestionVote === 'down'}
              disabled={voteQuestion.isPending}
              onUp={() => handleQuestionVote('up')}
              onDown={() => handleQuestionVote('down')}
            />

            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-outline">
                <span className="font-mono font-medium uppercase tracking-[0.08em] text-secondary-text">
                  Question
                </span>
                <span className="min-w-0 max-w-full break-words font-semibold text-on-surface-variant [overflow-wrap:anywhere]">
                  Posted by {author}
                </span>
                {date ? (
                  <time dateTime={question.created_at} className="font-mono tabular-nums">
                    {date}
                  </time>
                ) : null}
                <span className="inline-flex items-center gap-1">
                  <Eye aria-hidden="true" size={13} />
                  <span className="font-mono tabular-nums">{formatIndianNumber(views)}</span>
                  <span>{views === 1 ? 'view' : 'views'}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageCircle aria-hidden="true" size={13} />
                  <span className="font-mono tabular-nums">{answerRows.length}</span>
                  <span>{answerRows.length === 1 ? 'answer' : 'answers'}</span>
                </span>
              </div>

              <h1 className="break-words font-display text-2xl font-semibold leading-tight tracking-tight text-on-surface text-balance [overflow-wrap:anywhere] sm:text-3xl">
                {question.title}
              </h1>

              <p className="max-w-prose whitespace-pre-line break-words text-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere] sm:text-base">
                {question.content}
              </p>
            </div>
          </div>
        </article>

        <section aria-labelledby="answers-heading" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
            <h2
              id="answers-heading"
              className="font-display text-2xl font-semibold tracking-tight text-on-surface"
            >
              Community answers
            </h2>
            <span className="font-mono text-xs tabular-nums text-outline">
              {answerRows.length} {answerRows.length === 1 ? 'answer' : 'answers'}
            </span>
          </div>

          {answerRows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-border-subtle bg-surface px-6 py-10 text-center shadow-[var(--shadow-card)]">
              <MessageSquare aria-hidden="true" size={24} className="text-outline" />
              <p className="font-display text-xl font-semibold text-on-surface">No answers yet</p>
              <p className="max-w-sm text-sm leading-relaxed text-on-surface-variant">
                Be the first to answer. Useful answers name what you checked and what you found.
              </p>
            </div>
          ) : (
            <ol className="flex flex-col gap-4">
              {answerRows.map((answer, index) => (
                <li key={answer.id}>
                  <AnswerCard
                    answer={answer}
                    questionId={questionId}
                    index={index}
                    token={token}
                    intent={intent}
                    intentTarget={intentTarget}
                    intentDir={intentDir}
                    onVoteSignedOut={(answerId, direction) =>
                      requestAuth(
                        'vote-answer',
                        { target: answerId, dir: direction },
                        'Sign in to vote',
                        'Sign in to record your vote on this answer. You will return here and the vote will be applied once.'
                      )
                    }
                    onConsumeIntent={stripIntent}
                  />
                </li>
              ))}
            </ol>
          )}
        </section>

        <section
          aria-labelledby="answer-form-heading"
          className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <h2
            id="answer-form-heading"
            className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-on-surface"
          >
            <MessageSquare aria-hidden="true" size={18} className="text-primary-text" />
            <span>Your answer</span>
          </h2>

          <form onSubmit={handlePostAnswer} noValidate className="flex flex-col gap-3">
            <label htmlFor="answer-content" className="sr-only">
              Your answer
            </label>
            <textarea
              ref={answerRef}
              id="answer-content"
              rows={5}
              maxLength={2000}
              value={answerContent}
              onChange={(event) => {
                setAnswerContent(event.target.value);
                if (formError) setFormError(null);
              }}
              aria-invalid={formError ? true : undefined}
              aria-describedby={
                formError ? 'answer-error answer-help' : 'answer-help'
              }
              placeholder="Share what you found: cutoffs, hostel life, placements, or campus advice…"
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-base text-on-surface transition-[border-color] duration-150 ease-[var(--ease-out)] placeholder:text-outline hover:border-outline focus:border-primary sm:text-sm"
            />

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p id="answer-help" className="text-xs leading-relaxed text-outline">
                At least 5 characters. Answers are public and tied to this question.
              </p>
              <span className="font-mono text-xs tabular-nums text-outline">
                {answerContent.length}/2000
              </span>
            </div>

            {formError ? (
              <p
                id="answer-error"
                role="alert"
                className="rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-xs font-medium leading-relaxed text-error"
              >
                {formError}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                variant="primary"
                isLoading={createAnswer.isPending}
              >
                {token ? (
                  <>
                    <Send aria-hidden="true" size={14} />
                    <span>Post answer</span>
                  </>
                ) : (
                  <>
                    <LogIn aria-hidden="true" size={14} />
                    <span>Sign in to answer</span>
                  </>
                )}
              </Button>
              {!token ? (
                <p className="text-xs leading-relaxed text-outline">
                  Your draft stays here while the sign-in dialog is open.
                </p>
              ) : null}
            </div>
          </form>
        </section>
      </div>

      <SignInPrompt
        open={authPrompt !== null}
        onClose={() => setAuthPrompt(null)}
        title={authPrompt?.title ?? 'Sign in'}
        description={authPrompt?.description ?? ''}
        callbackUrl={authPrompt?.callbackUrl ?? '/discussions'}
      />
    </div>
  );
};
