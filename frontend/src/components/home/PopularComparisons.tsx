'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, GitCompare, MapPin, RefreshCw } from 'lucide-react';
import { useColleges, type College } from '@/hooks/useColleges';
import { Reveal } from '@/components/motion/Reveal';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { formatFeesPerYear, formatLpa } from '@/lib/format';
import { revealDelay } from '@/lib/motion';
import { buttonStyles } from '@/lib/button-styles';
import { cn } from '@/lib/cn';

export interface PopularComparisonsProps {
  /** Server-fetched directory rows used to derive real matchup IDs. */
  initialColleges?: College[];
}

interface MatchupRow {
  label: string;
  a: string;
  b: string;
}

function buildRows(a: College, b: College): MatchupRow[] {
  return [
    {
      label: 'NIRF rank',
      a: a.ranking ? `#${a.ranking}` : 'Not listed',
      b: b.ranking ? `#${b.ranking}` : 'Not listed',
    },
    {
      label: 'Annual tuition',
      a: formatFeesPerYear(a.fees),
      b: formatFeesPerYear(b.fees),
    },
    {
      label: 'Avg CTC',
      a: formatLpa(a.avg_package),
      b: formatLpa(b.avg_package),
    },
  ];
}

function MatchupSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
    >
      <Skeleton variant="text" className="h-3 w-28" />
      <div className="grid grid-cols-2 gap-4 border-b border-border-subtle pb-4">
        {[0, 1].map((col) => (
          <div key={col} className="flex flex-col gap-2">
            <Skeleton variant="text" className="h-3 w-16" />
            <Skeleton variant="text" className="h-4 w-full" />
            <Skeleton variant="text" className="h-4 w-3/4" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((row) => (
          <div key={row} className="grid grid-cols-3 gap-3">
            <Skeleton variant="text" className="h-3 w-full" />
            <Skeleton variant="text" className="h-3 w-full" />
            <Skeleton variant="text" className="h-3 w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-auto h-9 w-full" />
    </div>
  );
}

/**
 * Head-to-head previews built only from fetched directory rows. Each card's
 * compare link uses the real IDs of the two displayed colleges.
 */
export const PopularComparisons: React.FC<PopularComparisonsProps> = ({ initialColleges }) => {
  const {
    data: colleges = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useColleges({ limit: 24 }, initialColleges);

  const matchups = React.useMemo<Array<[College, College]>>(() => {
    if (colleges.length < 2) return [];
    const pairs: Array<[College, College]> = [[colleges[0], colleges[1]]];
    if (colleges.length >= 4) {
      pairs.push([colleges[2], colleges[3]]);
    }
    return pairs;
  }, [colleges]);

  return (
    <section
      aria-labelledby="popular-comparisons-heading"
      className="bg-surface-muted/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
              03 — Head-to-head
            </p>
            <h2
              id="popular-comparisons-heading"
              className="font-display text-3xl font-semibold tracking-tight text-on-surface text-balance sm:text-4xl"
            >
              Two colleges, three numbers
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant text-pretty">
              Quick previews drawn from the loaded directory rows. Open one to see the full
              grouped comparison, or pick any two or three colleges yourself.
            </p>
          </div>
          <Link
            href="/compare"
            className={buttonStyles({ variant: 'outline', size: 'md', className: 'self-start lg:self-auto' })}
          >
            <GitCompare aria-hidden="true" size={15} />
            <span>Open compare</span>
            <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </div>

        {isLoading ? (
          <div aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading comparison previews…</span>
            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <MatchupSkeleton />
              <MatchupSkeleton />
            </div>
          </div>
        ) : isError || matchups.length === 0 ? (
          <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h3 className="font-display text-xl font-semibold text-on-surface">
                {isError ? 'Comparison previews could not be loaded' : 'Build a comparison from the directory'}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
                {isError
                  ? 'The college feed did not respond. Retry the feed, or open Compare to pick colleges once the directory loads.'
                  : 'Head-to-head previews appear when the directory feed returns at least two records. You can still pick any colleges directly in Compare.'}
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
                href="/compare"
                className={buttonStyles({ variant: 'primary', size: 'md' })}
              >
                <span>Open compare</span>
                <ArrowUpRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {matchups.map(([a, b], index) => {
              const rows = buildRows(a, b);
              const compareHref = `/compare?ids=${a.id},${b.id}`;
              return (
                <Reveal key={`${a.id}-${b.id}`} delay={revealDelay(index)} className="h-full">
                  <article className="flex h-full flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
                        Matchup {String(index + 1).padStart(2, '0')}
                      </p>
                      <p className="text-xs font-medium text-on-surface-variant">
                        Recorded fields only
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-b border-border-subtle pb-4">
                      {[a, b].map((college) => (
                        <Link
                          key={college.id}
                          href={`/colleges/${college.slug || college.id}`}
                          className="group min-w-0 rounded-lg"
                        >
                          <p className="flex items-center gap-1 text-xs text-outline">
                            <MapPin aria-hidden="true" size={12} className="shrink-0" />
                            <span className="truncate">
                              {college.state || college.location || 'Location not listed'}
                            </span>
                          </p>
                          <h3 className="mt-1 font-display text-base font-semibold leading-snug text-on-surface transition-colors duration-150 ease-[var(--ease-out)] group-hover:text-primary-text sm:text-lg">
                            <span className="line-clamp-2">{college.name}</span>
                          </h3>
                        </Link>
                      ))}
                    </div>

                    <dl className="flex flex-1 flex-col divide-y divide-border-subtle">
                      {rows.map((row) => (
                        <div
                          key={row.label}
                          className="grid grid-cols-[minmax(68px,88px)_minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-2 py-2.5"
                        >
                          <dt className="text-xs font-medium leading-snug text-on-surface-variant">
                            {row.label}
                          </dt>
                          <dd
                            className={cn(
                              'min-w-0 break-words font-mono text-xs font-semibold tabular-nums',
                              row.a === 'Not listed' ? 'text-outline' : 'text-on-surface'
                            )}
                          >
                            {row.a}
                          </dd>
                          <dd
                            className={cn(
                              'min-w-0 break-words font-mono text-xs font-semibold tabular-nums',
                              row.b === 'Not listed' ? 'text-outline' : 'text-on-surface'
                            )}
                          >
                            {row.b}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <Link
                      href={compareHref}
                      aria-label={`Compare ${a.name} and ${b.name} side by side`}
                      className={buttonStyles({ variant: 'outline', size: 'md', className: 'w-full' })}
                    >
                      <GitCompare aria-hidden="true" size={15} />
                      <span>Compare these two</span>
                      <ArrowUpRight aria-hidden="true" size={15} />
                    </Link>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
