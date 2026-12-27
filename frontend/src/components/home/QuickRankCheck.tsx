'use client';

import * as React from 'react';
import Link from 'next/link';
import { m, useReducedMotion } from 'framer-motion';
import { ArrowRight, MapPin, RotateCcw } from 'lucide-react';
import { usePredictorExams, usePredictColleges, type PredictionResult } from '@/hooks/usePredictor';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ChanceBadge } from '@/components/predictor/ChanceBadge';
import { DURATION, EASE_OUT } from '@/lib/motion';

interface RankFormState {
  exam: string;
  rank: string;
  category: string;
  quota: string;
}

const CATEGORY_OPTIONS = [
  { value: 'General', label: 'General' },
  { value: 'OBC', label: 'OBC' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
  { value: 'EWS', label: 'EWS' },
];

const QUOTA_OPTIONS = [
  { value: 'AI', label: 'All India (AI)' },
  { value: 'HS', label: 'Home State (HS)' },
];

const INITIAL_FORM: RankFormState = {
  exam: '',
  rank: '',
  category: 'General',
  quota: 'AI',
};

/**
 * Compact hero rank check. Reuses the existing exams and predictor hooks and
 * never creates a new endpoint. The full result set lives at /predictor with
 * the same URL state.
 */
export const QuickRankCheck: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { data: exams, isLoading: isExamsLoading, isError: isExamsError } = usePredictorExams();
  const predictMutation = usePredictColleges();

  const [form, setForm] = React.useState<RankFormState>(INITIAL_FORM);
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState<RankFormState | null>(null);

  const selectedExam = form.exam || exams?.[0] || '';
  const examOptions = React.useMemo(
    () => (exams ?? []).map((exam) => ({ value: exam, label: exam })),
    [exams]
  );

  const updateField = (key: keyof RankFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedRank = form.rank.trim();
    if (!selectedExam) {
      setError('Choose an entrance exam to check your rank.');
      return;
    }
    if (!/^[1-9]\d*$/.test(trimmedRank)) {
      setError('Enter a valid positive rank.');
      return;
    }

    const rankNumber = Number(trimmedRank);
    const payload: RankFormState = {
      exam: selectedExam,
      rank: String(rankNumber),
      category: form.category,
      quota: form.quota,
    };

    setSubmitted(payload);
    try {
      await predictMutation.mutateAsync({
        exam: payload.exam,
        rank: rankNumber,
        category: payload.category,
        quota: payload.quota,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not check colleges right now. Try again.');
    }
  };

  const handleReset = () => {
    setForm({ ...INITIAL_FORM, exam: selectedExam });
    setSubmitted(null);
    setError(null);
    predictMutation.reset();
  };

  const results = predictMutation.data ?? [];
  const topMatches: PredictionResult[] = results.slice(0, 3);

  const seeAllHref = submitted
    ? `/predictor?${new URLSearchParams({
        exam: submitted.exam,
        rank: submitted.rank,
        category: submitted.category,
        quota: submitted.quota,
      }).toString()}`
    : '/predictor';

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        {isExamsError ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-error/25 bg-error/10 px-3 py-2.5 text-xs font-medium text-error"
          >
            <span>Entrance exams could not be loaded right now.</span>
            <Link href="/predictor" className="underline underline-offset-2">
              Open predictor
            </Link>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 sm:grid-cols-2">
          <div className="min-w-0">
            {isExamsLoading ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-on-surface-variant">Entrance exam</span>
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ) : (
              <Select
                label="Entrance exam"
                options={examOptions}
                value={selectedExam}
                onChange={(event) => updateField('exam', event.target.value)}
                disabled={!exams || exams.length === 0}
              />
            )}
          </div>
          <Input
            label="Your rank"
            placeholder="e.g. 2500"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={form.rank}
            onChange={(event) => updateField('rank', event.target.value)}
            className="font-mono tabular-nums"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 [&>*]:min-w-0">
          <Select
            label="Category"
            options={CATEGORY_OPTIONS}
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
          />
          <Select
            label="Quota"
            options={QUOTA_OPTIONS}
            value={form.quota}
            onChange={(event) => updateField('quota', event.target.value)}
          />
        </div>

        {error ? (
          <p role="alert" className="text-xs font-medium leading-relaxed text-error">
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={predictMutation.isPending}
          disabled={isExamsLoading || !selectedExam}
          className="w-full"
        >
          <span>{predictMutation.isPending ? 'Checking cutoffs…' : 'Check colleges'}</span>
          {!predictMutation.isPending ? <ArrowRight aria-hidden="true" size={16} /> : null}
        </Button>

        <p className="text-xs leading-relaxed text-on-surface-variant">
          Uses recorded closing cutoffs from the directory. A quick gap check — verify final
          counselling lists on official portals.
        </p>
      </form>

      <div aria-live="polite" className="min-h-0">
        {predictMutation.isPending ? (
          <div className="flex flex-col gap-2 border-t border-border-subtle pt-4">
            <span className="sr-only">Finding matching branches…</span>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : null}

        {!predictMutation.isPending && predictMutation.isSuccess ? (
          <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
                {results.length > 0 ? 'Top matches' : 'No matches'}
              </p>
              {results.length > 3 ? (
                <span className="font-mono text-xs tabular-nums text-outline">
                  Showing 3 of {results.length}
                </span>
              ) : null}
            </div>

            {topMatches.length > 0 ? (
              <>
                <ol className="flex flex-col gap-2">
                  {topMatches.map((match, index) => (
                    <m.li
                      key={`${match.id}-${match.college_id}-${match.branch}`}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: DURATION.reveal,
                        ease: EASE_OUT,
                        delay: prefersReducedMotion ? 0 : index * 0.05,
                      }}
                    >
                      <Link
                        href={`/colleges/${match.college_slug}`}
                        className="group flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-3 py-2.5 transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-surface-muted/50 active:scale-[0.99]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold leading-snug text-on-surface group-hover:text-primary-text">
                            {match.branch}
                          </span>
                          <span className="mt-1 flex items-center gap-1.5 text-xs text-on-surface-variant">
                            <MapPin aria-hidden="true" size={12} className="shrink-0 text-outline" />
                            <span className="truncate">{match.college_name}</span>
                          </span>
                          <span className="mt-1 block font-mono text-xs tabular-nums text-outline">
                            Cutoff {match.rank_cutoff}
                          </span>
                        </span>
                        <ChanceBadge chance={match.chance} className="shrink-0" />
                      </Link>
                    </m.li>
                  ))}
                </ol>

                <div className="flex items-center justify-between gap-3">
                  <Link
                    href={seeAllHref}
                    className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
                  >
                    <span>See all matches</span>
                    <ArrowRight aria-hidden="true" size={14} />
                  </Link>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-on-surface-variant transition-colors duration-150 hover:bg-surface-muted hover:text-on-surface"
                  >
                    <RotateCcw aria-hidden="true" size={12} />
                    <span>Clear</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  No recorded cutoff rows matched{' '}
                  <span className="font-mono font-semibold tabular-nums text-on-surface">
                    rank {submitted?.rank ?? form.rank}
                  </span>{' '}
                  for {submitted?.exam ?? selectedExam} · {submitted?.category ?? form.category} ·{' '}
                  {(submitted?.quota ?? form.quota) === 'HS' ? 'Home State' : 'All India'} quota.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg text-xs font-semibold text-primary-text underline-offset-4 hover:underline"
                  >
                    <RotateCcw aria-hidden="true" size={12} />
                    <span>Try another rank or category</span>
                  </button>
                  <Link
                    href="/predictor"
                    className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-on-surface-variant underline-offset-4 hover:text-on-surface hover:underline"
                  >
                    Open full predictor
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
