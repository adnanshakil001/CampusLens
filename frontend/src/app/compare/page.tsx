'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, GitCompare, Plus, RefreshCw, Trash2, Trophy } from 'lucide-react';
import { useColleges, type College } from '@/hooks/useColleges';
import { useCompareColleges } from '@/hooks/useCompare';
import { CompareTable } from '@/components/compare/CompareTable';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { buttonStyles } from '@/lib/button-styles';
import { pushUrl } from '@/lib/url-history';

const ComparePicker = dynamic(
  () => import('@/components/compare/ComparePicker').then((mod) => mod.ComparePicker),
  { ssr: false }
);

const MAX_COMPARE = 3;

function parseIds(value: string | null): number[] {
  if (!value) return [];
  const ids: number[] = [];
  value.split(',').forEach((raw) => {
    if (ids.length >= MAX_COMPARE) return;
    const id = Number(raw.trim());
    if (!Number.isSafeInteger(id) || id <= 0 || ids.includes(id)) return;
    ids.push(id);
  });
  return ids;
}

function CompareSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
    >
      <span className="sr-only">Loading the comparison matrix…</span>
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}

const SlotCard: React.FC<{ index: string; onAdd: () => void }> = ({ index, onAdd }) => (
  <button
    type="button"
    onClick={onAdd}
    className="group flex min-h-[180px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-outline/40 bg-surface p-6 text-center transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] hover:border-primary hover:bg-surface-muted/50"
  >
    <span className="font-mono text-xs uppercase tracking-[0.08em] text-outline">
      Slot {index}
    </span>
    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-primary-text transition-transform duration-150 ease-[var(--ease-out)] group-hover:scale-105">
      <Plus aria-hidden="true" size={18} />
    </span>
    <span className="text-sm font-semibold text-on-surface">Choose a college</span>
    <span className="text-xs text-on-surface-variant">From the live directory</span>
  </button>
);

function CompareContent() {
  const searchParams = useSearchParams();

  const collegeIds = React.useMemo(() => parseIds(searchParams.get('ids')), [searchParams]);

  const {
    data: directory = [],
    isLoading: isDirectoryLoading,
    isError: isDirectoryError,
    isFetching: isDirectoryFetching,
    refetch: refetchDirectory,
  } = useColleges({ limit: 24 });

  const {
    data: compared = [],
    isLoading: isCompareLoading,
    isError: isCompareError,
    isFetching: isCompareFetching,
    refetch: refetchCompare,
  } = useCompareColleges(collegeIds);

  // Keep the URL's selection order; the API returns database order.
  const displayColleges = React.useMemo(
    () =>
      collegeIds
        .map((id) => compared.find((college) => college.id === id))
        .filter((college): college is NonNullable<typeof college> => Boolean(college)),
    [collegeIds, compared]
  );

  const [isPickerOpen, setIsPickerOpen] = React.useState(false);

  const quickStarts = React.useMemo(() => {
    const rows = directory.slice(0, 7);
    if (rows.length < 2) return [];
    const groups: College[][] = [rows.slice(0, 3)];
    if (rows.length >= 5) groups.push(rows.slice(3, 5));
    if (rows.length >= 7) groups.push(rows.slice(5, 7));
    return groups.filter((group) => group.length >= 2);
  }, [directory]);

  const handleAddCollege = (college: College) => {
    if (collegeIds.includes(college.id)) return;
    if (collegeIds.length >= MAX_COMPARE) {
      toast.error('You can compare up to 3 colleges side by side.');
      return;
    }
    pushUrl(`/compare?ids=${[...collegeIds, college.id].join(',')}`);
    toast.success(`Added ${college.name}`);
  };

  const handleRemoveCollege = (id: number) => {
    const updatedIds = collegeIds.filter((item) => item !== id);
    pushUrl(updatedIds.length > 0 ? `/compare?ids=${updatedIds.join(',')}` : '/compare');
  };

  const handleClearAll = () => {
    pushUrl('/compare');
    toast('Cleared comparison matrix');
  };

  return (
    <div className="flex-grow bg-background text-on-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/colleges"
            className="inline-flex items-center gap-2 rounded-lg text-xs font-semibold text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:text-primary-text"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            <span>Back to directory</span>
          </Link>

          {collegeIds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {collegeIds.length < MAX_COMPARE ? (
                <Button variant="outline" size="sm" onClick={() => setIsPickerOpen(true)}>
                  <Plus aria-hidden="true" size={14} />
                  <span>Add college</span>
                </Button>
              ) : null}
              <Button
                variant="outline"
                size="sm"
                className="border-border-subtle text-error hover:border-error/30 hover:bg-error/5"
                onClick={handleClearAll}
              >
                <Trash2 aria-hidden="true" size={14} />
                <span>Clear matrix</span>
              </Button>
            </div>
          ) : null}
        </div>

        <header className="flex flex-col gap-2 border-b border-border-subtle pb-6">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            Side-by-side matrix
          </p>
          <h1 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-on-surface text-balance">
            Two colleges, one ledger.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant text-pretty sm:text-base">
            Line up to three colleges against the same recorded metrics: NIRF rank, annual
            tuition, average CTC, placement rate and program count. No account is needed.
          </p>
        </header>

        {collegeIds.length === 0 ? (
          <section aria-labelledby="compare-empty-heading" className="flex flex-col gap-8">
            <h2 id="compare-empty-heading" className="sr-only">
              Start a comparison
            </h2>

            <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
              <SlotCard index="01" onAdd={() => setIsPickerOpen(true)} />
              <span
                aria-hidden="true"
                className="hidden justify-self-center text-outline md:block"
              >
                <GitCompare size={20} />
              </span>
              <SlotCard index="02" onAdd={() => setIsPickerOpen(true)} />
            </div>

            <div className="flex flex-col items-center gap-3">
              <Button variant="primary" onClick={() => setIsPickerOpen(true)}>
                <Plus aria-hidden="true" size={16} />
                <span>Add college to compare</span>
              </Button>
              <Link
                href="/colleges"
                className={buttonStyles({ variant: 'ghost', size: 'sm' })}
              >
                <span>Browse the directory</span>
                <ArrowRight aria-hidden="true" size={14} />
              </Link>
            </div>

            <div className="flex flex-col gap-3 border-t border-border-subtle pt-6">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
                Quick starts from the directory
              </p>

              {isDirectoryLoading ? (
                <div className="flex flex-wrap gap-2" aria-busy="true">
                  <Skeleton className="h-8 w-56 rounded-lg" />
                  <Skeleton className="h-8 w-44 rounded-lg" />
                  <Skeleton className="h-8 w-40 rounded-lg" />
                </div>
              ) : isDirectoryError ? (
                <p className="flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
                  <span>Quick starts could not be loaded.</span>
                  <button
                    type="button"
                    onClick={() => {
                      void refetchDirectory();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md font-semibold text-primary-text underline-offset-4 hover:underline"
                  >
                    <RefreshCw aria-hidden="true" size={12} />
                    <span>{isDirectoryFetching ? 'Retrying…' : 'Retry'}</span>
                  </button>
                </p>
              ) : quickStarts.length === 0 ? (
                <p className="text-sm text-on-surface-variant">
                  Quick starts appear when the directory feed returns at least two colleges. You
                  can still pick any college above.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {quickStarts.map((group) => (
                    <li key={group.map((college) => college.id).join('-')}>
                      <button
                        type="button"
                        onClick={() =>
                          pushUrl(`/compare?ids=${group.map((college) => college.id).join(',')}`)
                        }
                        className="inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg border border-border-subtle bg-surface-muted px-3 py-1.5 text-xs font-semibold text-on-surface transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-surface active:scale-[0.98]"
                      >
                        <span className="truncate">
                          {group.map((college) => college.name).join(' vs ')}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ) : (
          <section aria-labelledby="compare-matrix-heading" className="flex min-w-0 flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="compare-matrix-heading"
                className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-surface-variant"
              >
                Comparing{' '}
                <span className="tabular-nums text-on-surface">{displayColleges.length}</span> of{' '}
                {MAX_COMPARE} colleges
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-status-success/25 bg-status-success/10 px-2.5 py-1 text-xs font-semibold text-status-success">
                <Trophy aria-hidden="true" size={13} />
                <span>Trophy marks the best recorded value</span>
              </span>
            </div>

            {isCompareLoading ? (
              <CompareSkeleton />
            ) : isCompareError ? (
              <EmptyState
                icon={<RefreshCw aria-hidden="true" size={22} />}
                title="The comparison could not be loaded"
                description="The compare API did not respond for these colleges. Retry, or clear the matrix and pick again."
                primaryAction={{
                  label: isCompareFetching ? 'Retrying…' : 'Retry',
                  onClick: () => {
                    void refetchCompare();
                  },
                }}
                secondaryAction={{ label: 'Clear comparison', onClick: handleClearAll }}
              />
            ) : displayColleges.length === 0 ? (
              <EmptyState
                icon={<GitCompare aria-hidden="true" size={22} />}
                title="These colleges are no longer in the directory"
                description="The selected ids no longer resolve to directory records. Clear the matrix and choose from the current feed."
                primaryAction={{ label: 'Clear comparison', onClick: handleClearAll }}
                secondaryAction={{ label: 'Browse directory', href: '/colleges' }}
              />
            ) : (
              <>
                {displayColleges.length < collegeIds.length ? (
                  <p
                    role="status"
                    className="rounded-xl border border-warning/25 bg-warning/10 px-4 py-3 text-sm text-on-surface"
                  >
                    Some selected colleges could not be resolved and are not shown.
                  </p>
                ) : null}
                <CompareTable colleges={displayColleges} onRemove={handleRemoveCollege} />
              </>
            )}
          </section>
        )}
      </div>

      {isPickerOpen ? (
        <ComparePicker
          isOpen
          onClose={() => setIsPickerOpen(false)}
          selectedIds={collegeIds}
          selectedColleges={displayColleges}
          onAdd={handleAddCollege}
          onRemove={handleRemoveCollege}
          initialDirectory={directory}
        />
      ) : null}
    </div>
  );
}

function CompareFallback() {
  return (
    <div className="flex-grow bg-background text-on-surface">
      <span className="sr-only">Loading the comparison matrix…</span>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/colleges"
            className="inline-flex items-center gap-2 rounded-lg text-xs font-semibold text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:text-primary-text"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            <span>Back to directory</span>
          </Link>
        </div>

        <header className="flex flex-col gap-2 border-b border-border-subtle pb-6">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            Side-by-side matrix
          </p>
          <h1 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-on-surface text-balance">
            Two colleges, one ledger.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant text-pretty sm:text-base">
            Line up to three colleges against the same recorded metrics: NIRF rank, annual
            tuition, average CTC, placement rate and program count. No account is needed.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <React.Suspense fallback={<CompareFallback />}>
      <CompareContent />
    </React.Suspense>
  );
}
