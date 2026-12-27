'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useColleges, type College } from '@/hooks/useColleges';
import { CollegeCard } from '@/components/colleges/CollegeCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/motion/Reveal';
import { revealDelay } from '@/lib/motion';
import { buttonStyles } from '@/lib/button-styles';

type DirectoryFilter = 'All' | 'Government' | 'Private';

const FILTERS: DirectoryFilter[] = ['All', 'Government', 'Private'];
const PREVIEW_COUNT = 6;

export interface FeaturedDirectoryViewProps {
  /**
   * Server-fetched rows from GET /colleges?limit=24. When omitted, the
   * existing useColleges hook loads the feed on the client with designed
   * loading, error and retry states.
   */
  initialColleges?: College[];
}

function DirectorySkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading colleges from the directory feed…</span>
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: PREVIEW_COUNT }).map((_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]"
          >
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="flex flex-col gap-4 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 shrink-0" />
                <div className="flex w-full flex-col gap-2">
                  <Skeleton variant="text" className="h-3 w-24" />
                  <Skeleton variant="text" className="h-4 w-4/5" />
                </div>
              </div>
              <Skeleton variant="text" className="h-3 w-2/3" />
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border-subtle bg-border-subtle">
                <Skeleton className="h-16 w-full rounded-none" />
                <Skeleton className="h-16 w-full rounded-none" />
              </div>
              <Skeleton className="h-11 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Real-data directory preview. The server page passes GET /colleges?limit=24
 * results; the existing useColleges hook is seeded with them (no extra request
 * while fresh) and handles client retry/loading if the server fetch failed.
 * Filtering happens locally over the fetched rows only.
 */
export const FeaturedDirectoryView: React.FC<FeaturedDirectoryViewProps> = ({
  initialColleges,
}) => {
  const [filter, setFilter] = React.useState<DirectoryFilter>('All');
  const {
    data: colleges = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useColleges({ limit: 24 }, initialColleges);

  const counts = React.useMemo(
    () => ({
      All: colleges.length,
      Government: colleges.filter((college) => college.type === 'Government').length,
      Private: colleges.filter((college) => college.type === 'Private').length,
    }),
    [colleges]
  );

  const visible = React.useMemo(() => {
    const matching =
      filter === 'All'
        ? colleges
        : colleges.filter((college) => college.type === filter);
    return matching.slice(0, PREVIEW_COUNT);
  }, [colleges, filter]);

  return (
    <section aria-labelledby="featured-directory-heading" className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
              02 — Directory
            </p>
            <h2
              id="featured-directory-heading"
              className="font-display text-3xl font-semibold tracking-tight text-on-surface text-balance sm:text-4xl"
            >
              Colleges in the directory
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant text-pretty">
              A preview of real directory records. Each prospectus card carries the stored NIRF
              rank, annual tuition and average CTC — missing fields read “Not listed”.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter preview by institution type"
            className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-surface-muted p-1"
          >
            {FILTERS.map((item) => {
              const isActive = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setFilter(item)}
                  className={
                    isActive
                      ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-on-surface shadow-[var(--shadow-card)] transition-colors duration-150 ease-[var(--ease-out)]'
                      : 'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface/60 hover:text-on-surface'
                  }
                >
                  <span>{item}</span>
                  {!isLoading && !isError ? (
                    <span className="font-mono text-[0.75rem] tabular-nums text-outline">
                      {counts[item]}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <DirectorySkeleton />
        ) : isError || colleges.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<span className="font-mono text-xs font-semibold">DB</span>}
              title="Directory data is unavailable right now"
              description="The college feed could not be loaded. Retry the feed, or open the directory to try again."
              primaryAction={{
                label: isFetching ? 'Retrying…' : 'Retry feed',
                onClick: () => {
                  void refetch();
                },
              }}
              secondaryAction={{ label: 'Open directory', href: '/colleges' }}
            />
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-on-surface">
                No {filter.toLowerCase()} colleges in this preview
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
                The loaded feed has no records of that type. Show all types or open the full
                directory to search every college.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="md" onClick={() => setFilter('All')}>
                Show all types
              </Button>
              <Link href="/colleges" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                <span>Open directory</span>
                <ArrowRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((college, index) => (
                <Reveal key={college.id} delay={revealDelay(index)} className="h-full">
                  <CollegeCard college={college} />
                </Reveal>
              ))}
            </div>

            <div className="mt-10 flex flex-col items-center gap-3">
              <Link
                href="/colleges"
                className={buttonStyles({ variant: 'outline', size: 'md' })}
              >
                <span>Browse full college directory</span>
                <ArrowRight aria-hidden="true" size={15} />
              </Link>
              <p className="font-mono text-xs tabular-nums text-outline">
                Showing {visible.length} of {colleges.length} records loaded from the feed
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
