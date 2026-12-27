'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { m, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  ChevronDown,
  Copy,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { usePredictorExams, usePredictColleges } from '@/hooks/usePredictor';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { ChanceBadge } from './ChanceBadge';
import { PredictionCard } from './PredictionCard';
import { ResultDistribution } from './ResultDistribution';
import { EASE_OUT } from '@/lib/motion';
import { buttonStyles } from '@/lib/button-styles';
import { cn } from '@/lib/cn';

const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS'] as const;
const QUOTAS = ['AI', 'HS'] as const;

type Category = (typeof CATEGORIES)[number];
type Quota = (typeof QUOTAS)[number];
type ChanceFilter = 'All' | 'Safe' | 'Target' | 'Reach';

const CHANCE_FILTERS: ChanceFilter[] = ['All', 'Safe', 'Target', 'Reach'];

function parseRankParam(value: string | null | undefined): number | null {
  if (!value || !/^\d+$/.test(value.trim())) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function parseCategory(value: string | null): Category {
  return CATEGORIES.includes(value as Category) ? (value as Category) : 'General';
}

function parseQuota(value: string | null): Quota {
  return QUOTAS.includes(value as Quota) ? (value as Quota) : 'AI';
}

function quotaLabel(quota: string): string {
  return quota === 'AI' ? 'All India' : quota === 'HS' ? 'Home State' : quota;
}

const SegmentButton: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ active, onClick, children }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      'cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-95',
      active
        ? 'border-border-subtle bg-surface text-on-surface shadow-[var(--shadow-card)]'
        : 'border-transparent text-on-surface-variant hover:bg-surface/60 hover:text-on-surface'
    )}
  >
    {children}
  </button>
);

function ResultsSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">Finding matches for your rank…</span>
      <Skeleton className="h-24 w-full rounded-2xl" />
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5"
        >
          <div className="flex justify-between gap-3">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

/**
 * Predictor client. All values come from the existing predictor hooks; the
 * URL is validated, prefills the form, auto-runs once, and is rewritten on
 * submit so results stay shareable.
 */
export const PredictorClient: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    data: exams,
    isLoading: isExamsLoading,
    isError: isExamsError,
    isFetching: isExamsFetching,
    refetch: refetchExams,
  } = usePredictorExams();
  const predictMutation = usePredictColleges();

  const [exam, setExam] = React.useState(() => searchParams.get('exam') || '');
  const [rank, setRank] = React.useState(() => {
    const parsed = parseRankParam(searchParams.get('rank'));
    return parsed !== null ? String(parsed) : '';
  });
  const [category, setCategory] = React.useState<Category>(() =>
    parseCategory(searchParams.get('category'))
  );
  const [quota, setQuota] = React.useState<Quota>(() => parseQuota(searchParams.get('quota')));
  const [error, setError] = React.useState<string | null>(() => {
    const rawRank = searchParams.get('rank');
    if (!rawRank) return null;
    return parseRankParam(rawRank) === null
      ? 'The shared link had an invalid rank, so it was cleared. Enter a positive whole number.'
      : null;
  });
  const [chanceFilter, setChanceFilter] = React.useState<ChanceFilter>('All');
  const prefersReducedMotion = useReducedMotion();

  const selectedExam = React.useMemo(() => {
    if (exams && exams.length > 0) {
      return exam && exams.includes(exam) ? exam : exams[0];
    }
    return exam;
  }, [exam, exams]);

  const examOptions = React.useMemo(
    () => (exams ?? []).map((name) => ({ value: name, label: name })),
    [exams]
  );

  // Auto-run exactly once when the URL carries a valid exam + rank.
  const autoRun = React.useRef(false);
  React.useEffect(() => {
    if (autoRun.current) return;
    if (!exams || exams.length === 0) return;
    const examParam = searchParams.get('exam');
    const rankParam = parseRankParam(searchParams.get('rank'));
    if (!examParam || !exams.includes(examParam) || rankParam === null) return;
    autoRun.current = true;
    predictMutation.mutate({ exam: examParam, rank: rankParam, category, quota });
  }, [exams, searchParams, category, quota, predictMutation]);

  const results = React.useMemo(() => predictMutation.data ?? [], [predictMutation.data]);
  const counts = React.useMemo(
    () => ({
      Safe: results.filter((result) => result.chance === 'Safe').length,
      Target: results.filter((result) => result.chance === 'Target').length,
      Reach: results.filter((result) => result.chance === 'Reach').length,
    }),
    [results]
  );
  const filteredResults =
    chanceFilter === 'All'
      ? results
      : results.filter((result) => result.chance === chanceFilter);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const userRank = parseRankParam(rank);
    if (!selectedExam) {
      setError('Choose an entrance exam first.');
      return;
    }
    if (userRank === null) {
      setError('Enter a positive whole-number rank.');
      return;
    }

    setChanceFilter('All');
    const params = new URLSearchParams({
      exam: selectedExam,
      rank: String(userRank),
      category,
      quota,
    });
    router.replace(`/predictor?${params.toString()}`, { scroll: false });
    predictMutation.mutate(
      { exam: selectedExam, rank: userRank, category, quota },
      {
        onError: (mutationError) =>
          setError(mutationError.message || 'Prediction failed. Try again.'),
      }
    );
  };

  const handleReset = () => {
    setExam('');
    setRank('');
    setCategory('General');
    setQuota('AI');
    setError(null);
    setChanceFilter('All');
    predictMutation.reset();
    router.replace('/predictor', { scroll: false });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy the link. Copy it from the address bar.');
    }
  };

  return (
    <div className="flex-grow bg-background text-on-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-2 border-b border-border-subtle pb-6">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            Admission predictor · Recorded cutoffs
          </p>
          <h1 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-on-surface text-balance">
            Rank &amp; Cutoff Predictor
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant text-pretty sm:text-base">
            Enter your entrance-exam rank, category and quota. The predictor keeps recorded cutoff
            rows where the closing rank is at or above yours, then labels each match Safe, Target
            or Reach.
            {exams && exams.length > 0 ? ` ${exams.length} exams are in the feed.` : ''}
          </p>
        </header>

        <div aria-live="polite" className="sr-only">
          {predictMutation.isPending
            ? 'Finding matches…'
            : predictMutation.isSuccess
              ? `${results.length} matching options found.`
              : ''}
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-24">
              <h2 className="flex items-center gap-2 border-b border-border-subtle pb-3 text-sm font-semibold text-on-surface">
                <Calculator aria-hidden="true" size={16} className="text-primary-text" />
                <span>Rank calculator</span>
              </h2>

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {isExamsLoading ? (
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-11 w-full rounded-xl" />
                  </div>
                ) : isExamsError ? (
                  <div
                    role="alert"
                    className="flex flex-col items-start gap-2 rounded-xl border border-error/25 bg-error/10 p-3"
                  >
                    <p className="text-sm leading-relaxed text-on-surface">
                      The exam list could not be loaded.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        void refetchExams();
                      }}
                      isLoading={isExamsFetching}
                    >
                      <span>Retry exams</span>
                    </Button>
                  </div>
                ) : (
                  <Select
                    label="Entrance exam"
                    options={examOptions}
                    value={selectedExam}
                    onChange={(event) => setExam(event.target.value)}
                  />
                )}

                <Input
                  label="Your rank"
                  placeholder="e.g. 2500"
                  inputMode="numeric"
                  autoComplete="off"
                  value={rank}
                  onChange={(event) => setRank(event.target.value.replace(/[^0-9]/g, ''))}
                  className="font-mono tabular-nums"
                />
                <p className="-mt-2 text-xs leading-relaxed text-outline">
                  Rank is your entrance-exam position, not a score.
                </p>

                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-semibold text-on-surface-variant">
                    Category
                  </legend>
                  <div className="flex flex-wrap gap-1 rounded-xl border border-border-subtle bg-surface-muted p-1">
                    {CATEGORIES.map((value) => (
                      <SegmentButton
                        key={value}
                        active={category === value}
                        onClick={() => setCategory(value)}
                      >
                        {value === 'General' ? 'General / Open' : value}
                      </SegmentButton>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-semibold text-on-surface-variant">
                    Quota
                  </legend>
                  <div className="flex flex-wrap gap-1 rounded-xl border border-border-subtle bg-surface-muted p-1">
                    {QUOTAS.map((value) => (
                      <SegmentButton
                        key={value}
                        active={quota === value}
                        onClick={() => setQuota(value)}
                      >
                        {value === 'AI' ? 'All India (AI)' : 'Home State (HS)'}
                      </SegmentButton>
                    ))}
                  </div>
                </fieldset>

                {error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-xs font-medium leading-relaxed text-error"
                  >
                    <AlertCircle aria-hidden="true" size={15} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                <Button
                  variant="primary"
                  type="submit"
                  isLoading={predictMutation.isPending}
                  className="mt-1 w-full"
                >
                  <span>Predict colleges</span>
                </Button>
              </form>

              <details className="group rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-3">
                <summary className="-mx-4 -my-3 flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-semibold text-on-surface [&::-webkit-details-marker]:hidden">
                  <span>How cutoffs classify</span>
                  <ChevronDown
                    aria-hidden="true"
                    size={14}
                    className="text-outline transition-transform duration-150 ease-[var(--ease-out)] group-open:rotate-180"
                  />
                </summary>
                <div className="mt-3 flex flex-col gap-2.5 text-xs leading-relaxed text-on-surface-variant">
                  <p>
                    Rows are kept when the recorded closing rank is at or above your rank. The
                    margin is closing cutoff minus your rank:
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    <li className="flex flex-wrap items-center gap-2">
                      <ChanceBadge chance="Safe" />
                      <span>margin over 3,000</span>
                    </li>
                    <li className="flex flex-wrap items-center gap-2">
                      <ChanceBadge chance="Target" />
                      <span>margin 1,001–3,000</span>
                    </li>
                    <li className="flex flex-wrap items-center gap-2">
                      <ChanceBadge chance="Reach" />
                      <span>margin 0–1,000</span>
                    </li>
                  </ul>
                  <p>
                    This is a gap check on recorded cutoffs, not an official counselling
                    prediction.
                  </p>
                </div>
              </details>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
            {predictMutation.isPending ? (
              <ResultsSkeleton />
            ) : predictMutation.isSuccess ? (
              results.length > 0 ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-surface-variant">
                      Prediction results
                    </h2>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={handleCopyLink}>
                        <Copy aria-hidden="true" size={14} />
                        <span>Copy link</span>
                      </Button>
                      <Button variant="ghost" size="sm" onClick={handleReset}>
                        <RotateCcw aria-hidden="true" size={14} />
                        <span>Reset</span>
                      </Button>
                    </div>
                  </div>

                  <ResultDistribution results={results} />

                  <div
                    role="group"
                    aria-label="Filter results by chance"
                    className="flex flex-wrap gap-1.5"
                  >
                    {CHANCE_FILTERS.map((option) => {
                      const count = option === 'All' ? results.length : counts[option];
                      const isActive = chanceFilter === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setChanceFilter(option)}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-95',
                            isActive
                              ? 'border-border-subtle bg-surface text-on-surface shadow-[var(--shadow-card)]'
                              : 'border-transparent bg-surface-muted text-on-surface-variant hover:text-on-surface'
                          )}
                        >
                          <span>{option}</span>
                          <span className="font-mono tabular-nums text-outline">{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  {filteredResults.length === 0 ? (
                    <p className="rounded-xl border border-border-subtle bg-surface px-4 py-6 text-center text-sm leading-relaxed text-on-surface-variant">
                      No {chanceFilter} matches in this result set. Show all matches to see the
                      rest.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-4">
                      {filteredResults.map((prediction, index) => (
                        <m.li
                          key={prediction.id}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.3,
                            ease: EASE_OUT,
                            delay: Math.min(index * 0.04, 0.4),
                          }}
                        >
                          <PredictionCard prediction={prediction} />
                        </m.li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
                  <ShieldAlert aria-hidden="true" size={28} className="text-outline" />
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-on-surface">
                    No cutoffs match this rank
                  </h2>
                  <p className="max-w-md text-sm leading-relaxed text-on-surface-variant">
                    No recorded{' '}
                    {predictMutation.variables ? `${predictMutation.variables.exam} ` : ''}
                    cutoff sits at or above rank{' '}
                    {predictMutation.variables ? predictMutation.variables.rank : ''} for{' '}
                    {predictMutation.variables
                      ? `${predictMutation.variables.category} / ${quotaLabel(predictMutation.variables.quota || 'AI')}`
                      : 'the selected filters'}
                    . Try another category or quota, or a different rank.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="primary" onClick={handleReset}>
                      <RotateCcw aria-hidden="true" size={14} />
                      <span>Reset form</span>
                    </Button>
                    <Link
                      href="/colleges"
                      className={buttonStyles({ variant: 'outline', size: 'md' })}
                    >
                      <span>Browse directory</span>
                    </Link>
                  </div>
                </div>
              )
            ) : (
              <div className="flex h-full flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)]">
                <div className="flex items-start gap-3 border-b border-border-subtle pb-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text">
                    <BookOpen aria-hidden="true" size={20} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-semibold tracking-tight text-on-surface">
                      Predictions console
                    </h2>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-on-surface-variant">
                      Set an exam, rank, category and quota in the calculator. Matches appear here
                      with their recorded closing cutoff, chance band and annual fee.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
                    Chance bands
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    <li className="flex flex-wrap items-center gap-2">
                      <ChanceBadge chance="Safe" />
                      <span className="text-sm text-on-surface-variant">
                        Closing cutoff over 3,000 ranks above yours.
                      </span>
                    </li>
                    <li className="flex flex-wrap items-center gap-2">
                      <ChanceBadge chance="Target" />
                      <span className="text-sm text-on-surface-variant">
                        Closing cutoff 1,001–3,000 ranks above yours.
                      </span>
                    </li>
                    <li className="flex flex-wrap items-center gap-2">
                      <ChanceBadge chance="Reach" />
                      <span className="text-sm text-on-surface-variant">
                        Closing cutoff up to 1,000 ranks above yours.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-auto border-t border-border-subtle pt-4">
                  <p className="font-mono text-xs text-on-surface-variant">
                    {isExamsLoading
                      ? 'Loading the exam feed…'
                      : exams && exams.length > 0
                        ? `${exams.length} exams have recorded cutoff rows`
                        : 'No exams returned by the cutoff feed'}
                  </p>
                  {exams && exams.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {exams.map((name) => (
                        <li
                          key={name}
                          className="rounded-md border border-border-subtle bg-surface px-2 py-1 text-xs font-medium text-on-surface"
                        >
                          {name}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
