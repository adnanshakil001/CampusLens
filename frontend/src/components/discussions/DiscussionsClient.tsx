'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { MessageSquare, PenTool, RefreshCw, Search, SearchX, X } from 'lucide-react';
import { useQuestions, useCreateQuestion } from '@/hooks/useDiscussions';
import { QuestionCard } from './QuestionCard';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { SignInPrompt } from '@/components/auth/SignInPrompt';
import { INTENT_PARAM_KEYS, pathWithoutIntent, withIntent } from '@/lib/auth-intent';

type SortOption = 'newest' | 'votes' | 'answers';

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'votes', label: 'Most voted' },
  { value: 'answers', label: 'Most answered' },
];

function safeCount(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function timeValue(value: string): number {
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function QuestionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex justify-between gap-3">
        <Skeleton variant="text" className="h-3 w-12" />
        <Skeleton variant="text" className="h-3 w-24" />
      </div>
      <Skeleton variant="text" className="h-6 w-3/4" />
      <Skeleton variant="text" className="h-4 w-full" />
      <Skeleton variant="text" className="h-4 w-2/3" />
      <div className="flex gap-4 border-t border-border-subtle pt-3">
        <Skeleton variant="text" className="h-3 w-14" />
        <Skeleton variant="text" className="h-3 w-14" />
        <Skeleton variant="text" className="h-3 w-14" />
      </div>
    </div>
  );
}

/**
 * Q&A board. Search and sort stay client-side over the existing questions
 * feed; asking a question is gated by a sign-in prompt carrying a one-shot
 * intent that reopens the composer after authentication.
 */
export const DiscussionsClient: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();
  const { data: session } = useSession();
  const token = session?.user?.accessToken;

  const { data: questions = [], isLoading, error, isFetching, refetch } = useQuestions();
  const createQuestion = useCreateQuestion();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [sort, setSort] = React.useState<SortOption>('newest');
  const [manualAskOpen, setManualAskOpen] = React.useState(false);
  const [resumedAsk, setResumedAsk] = React.useState(false);
  const [promptOpen, setPromptOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [content, setContent] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);

  const intent = searchParams.get('intent');
  const askIntentOpen = intent === 'ask' && Boolean(token);
  // Latch the resumed composer before the one-shot intent params are stripped.
  if (askIntentOpen && !resumedAsk) {
    setResumedAsk(true);
  }
  const askOpen = resumedAsk || manualAskOpen;

  const stripIntent = React.useCallback(() => {
    const params = new URLSearchParams(paramsString);
    INTENT_PARAM_KEYS.forEach((key) => params.delete(key));
    const query = params.toString();
    router.replace(query ? `/discussions?${query}` : '/discussions', { scroll: false });
  }, [paramsString, router]);

  // A valid ask intent resumes once after auth, then is stripped from the URL.
  React.useEffect(() => {
    if (intent === 'ask' && token) stripIntent();
  }, [intent, token, stripIntent]);

  const rows = React.useMemo(
    () => (Array.isArray(questions) ? questions : []),
    [questions]
  );

  const visibleQuestions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? rows.filter((question) =>
          [question.title, question.content, question.user_name].some((value) =>
            (value || '').toLowerCase().includes(query)
          )
        )
      : [...rows];

    filtered.sort((a, b) => {
      if (sort === 'votes') {
        return (
          safeCount(b.votes_score) - safeCount(a.votes_score) ||
          timeValue(b.created_at) - timeValue(a.created_at)
        );
      }
      if (sort === 'answers') {
        return (
          safeCount(b.answers_count) - safeCount(a.answers_count) ||
          timeValue(b.created_at) - timeValue(a.created_at)
        );
      }
      return timeValue(b.created_at) - timeValue(a.created_at);
    });

    return filtered;
  }, [rows, searchQuery, sort]);

  const openAsk = () => {
    if (!token) {
      setPromptOpen(true);
      return;
    }
    setManualAskOpen(true);
  };

  const closeAsk = () => {
    setManualAskOpen(false);
    setResumedAsk(false);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (trimmedTitle.length < 5) {
      setFormError('Title must be at least 5 characters long.');
      return;
    }
    if (trimmedContent.length < 10) {
      setFormError('Question description must be at least 10 characters long.');
      return;
    }
    if (!token) {
      setPromptOpen(true);
      return;
    }

    try {
      await createQuestion.mutateAsync({
        title: trimmedTitle,
        content: trimmedContent,
        token,
      });
      setTitle('');
      setContent('');
      setManualAskOpen(false);
      setResumedAsk(false);
      toast.success('Question posted to the board');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to submit question.');
    }
  };

  const signInCallback = React.useMemo(() => {
    const base = pathWithoutIntent('/discussions', new URLSearchParams(paramsString));
    return withIntent(base, 'ask');
  }, [paramsString]);

  const activeFilterCount = (searchQuery.trim() ? 1 : 0) + (sort !== 'newest' ? 1 : 0);

  return (
    <div className="flex-grow bg-background text-on-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
              Student Q&amp;A · India
            </p>
            <h1 className="font-display text-[clamp(2rem,4.2vw,3rem)] font-semibold leading-[1.08] tracking-tight text-on-surface text-balance">
              Ask what the brochure leaves out.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant text-pretty sm:text-base">
              Questions about cutoffs, hostels, fees and placements, answered by students and
              ranked by votes.
            </p>
          </div>

          <Button variant="primary" onClick={openAsk} className="shrink-0 self-start sm:self-end">
            <PenTool aria-hidden="true" size={15} />
            <span>Ask a question</span>
          </Button>
        </header>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                aria-hidden="true"
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-outline"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search questions, answers or authors…"
                aria-label="Search questions"
                className="h-11 w-full rounded-xl border border-border-subtle bg-surface pl-10 pr-10 text-base text-on-surface transition-[border-color] duration-150 ease-[var(--ease-out)] placeholder:text-outline hover:border-outline focus:border-primary sm:text-sm"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear question search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface-muted hover:text-on-surface"
                >
                  <X aria-hidden="true" size={14} />
                </button>
              ) : null}
            </div>

            <div
              role="group"
              aria-label="Sort questions"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-surface-muted p-1"
            >
              {SORT_OPTIONS.map((option) => {
                const isActive = sort === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSort(option.value)}
                    className={
                      isActive
                        ? 'cursor-pointer rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-on-surface shadow-[var(--shadow-card)] transition-colors duration-150 ease-[var(--ease-out)]'
                        : 'cursor-pointer rounded-lg border border-transparent px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface/60 hover:text-on-surface'
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="break-words font-mono text-xs tabular-nums text-on-surface-variant [overflow-wrap:anywhere]">
            {isLoading
              ? 'Reading the board…'
              : `${visibleQuestions.length} of ${rows.length} ${
                  rows.length === 1 ? 'question' : 'questions'
                }`}
            {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
            {activeFilterCount > 0 ? ` · ${activeFilterCount} active` : ''}
          </p>
        </div>

        <h2 className="sr-only">Questions from the community</h2>
        {isLoading ? (
          <div aria-busy="true" aria-live="polite" className="flex flex-col gap-4">
            <span className="sr-only">Loading questions…</span>
            {Array.from({ length: 3 }).map((_, index) => (
              <QuestionSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={<RefreshCw aria-hidden="true" size={22} />}
            title="The Q&A board did not load"
            description="The discussions feed did not respond. Retry, or head back to the college directory while it reconnects."
            primaryAction={{
              label: isFetching ? 'Retrying…' : 'Retry feed',
              onClick: () => {
                void refetch();
              },
            }}
            secondaryAction={{ label: 'Browse colleges', href: '/colleges' }}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<MessageSquare aria-hidden="true" size={22} />}
            title="No questions yet"
            description="The board is quiet. Ask the first question about cutoffs, campus life or placements."
            primaryAction={{ label: 'Ask the first question', onClick: openAsk }}
            secondaryAction={{ label: 'Explore colleges', href: '/colleges' }}
          />
        ) : visibleQuestions.length === 0 ? (
          <EmptyState
            icon={<SearchX aria-hidden="true" size={22} />}
            title="No questions match"
            description={`Nothing on the board matches “${searchQuery.trim()}” with the current sort. Clear the search to see every question.`}
            primaryAction={{
              label: 'Clear search and sort',
              onClick: () => {
                setSearchQuery('');
                setSort('newest');
              },
            }}
          />
        ) : (
          <ul className="flex flex-col gap-4">
            {visibleQuestions.map((question, index) => (
              <li key={question.id}>
                <QuestionCard question={question} index={index} />
              </li>
            ))}
          </ul>
        )}

        {rows.length > 0 && !isLoading && !error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
            <p className="text-xs text-outline">
              Showing all {rows.length} {rows.length === 1 ? 'question' : 'questions'} from the
              board.
            </p>
            <Link
              href="/colleges"
              className="rounded-sm text-xs font-semibold text-primary-text underline-offset-4 hover:underline"
            >
              Browse the college directory
            </Link>
          </div>
        ) : null}
      </div>

      <Modal isOpen={askOpen} onClose={closeAsk} title="Ask the community">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <p className="text-sm leading-relaxed text-on-surface-variant">
            Be specific: name the college, branch, exam or year so answers stay useful.
          </p>

          {formError ? (
            <div
              id="ask-form-error"
              role="alert"
              className="rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-xs font-medium leading-relaxed text-error"
            >
              {formError}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="ask-title" className="text-sm font-semibold text-on-surface-variant">
              Question title
            </label>
            <input
              id="ask-title"
              type="text"
              value={title}
              maxLength={160}
              onChange={(event) => setTitle(event.target.value)}
              aria-describedby={formError ? 'ask-form-error ask-title-help' : 'ask-title-help'}
              placeholder="e.g. Is the hostel fee included in the listed tuition?"
              className="h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-on-surface transition-[border-color] duration-150 ease-[var(--ease-out)] placeholder:text-outline hover:border-outline focus:border-primary sm:text-sm"
            />
            <div className="flex items-baseline justify-between gap-3">
              <p id="ask-title-help" className="text-xs leading-relaxed text-outline">
                At least 5 characters.
              </p>
              <span className="font-mono text-xs tabular-nums text-outline">
                {title.length}/160
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="ask-content" className="text-sm font-semibold text-on-surface-variant">
              Question description
            </label>
            <textarea
              id="ask-content"
              rows={5}
              value={content}
              maxLength={2000}
              onChange={(event) => setContent(event.target.value)}
              aria-describedby={formError ? 'ask-form-error ask-content-help' : 'ask-content-help'}
              placeholder="Add background: exam rank, category, branch, year, or what you already checked…"
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-base text-on-surface transition-[border-color] duration-150 ease-[var(--ease-out)] placeholder:text-outline hover:border-outline focus:border-primary sm:text-sm"
            />
            <div className="flex items-baseline justify-between gap-3">
              <p id="ask-content-help" className="text-xs leading-relaxed text-outline">
                At least 10 characters. Public and tied to your account name.
              </p>
              <span className="font-mono text-xs tabular-nums text-outline">
                {content.length}/2000
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            type="submit"
            isLoading={createQuestion.isPending}
            className="w-full"
          >
            <span>Post question</span>
          </Button>
        </form>
      </Modal>

      <SignInPrompt
        open={promptOpen}
        onClose={() => setPromptOpen(false)}
        title="Sign in to ask a question"
        description="Sign in to post to the Q&A board. You will return here and the question form will reopen."
        callbackUrl={signInCallback}
      />
    </div>
  );
};
