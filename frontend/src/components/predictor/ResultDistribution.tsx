'use client';

import * as React from 'react';
import { m, useReducedMotion } from 'framer-motion';
import type { PredictionResult } from '@/hooks/usePredictor';
import { ChanceBadge } from './ChanceBadge';
import { EASE_OUT } from '@/lib/motion';
import { cn } from '@/lib/cn';

export interface ResultDistributionProps {
  results: PredictionResult[];
}

const BANDS = [
  { chance: 'Safe', className: 'bg-status-success' },
  { chance: 'Target', className: 'bg-warning' },
  { chance: 'Reach', className: 'bg-error' },
] as const;

/**
 * Stacked Safe/Target/Reach bar with icon + label legend. The bar is
 * decorative for assistive tech (the legend carries the counts), and it grows
 * with scaleX only.
 */
export const ResultDistribution: React.FC<ResultDistributionProps> = ({ results }) => {
  const prefersReducedMotion = useReducedMotion();
  const total = results.length;

  const counts = React.useMemo(
    () =>
      BANDS.map((band) => ({
        ...band,
        count: results.filter((result) => result.chance === band.chance).length,
      })),
    [results]
  );

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-surface-variant">
          Chance distribution
        </h2>
        <span className="font-mono text-xs tabular-nums text-outline">
          {total} {total === 1 ? 'match' : 'matches'}
        </span>
      </div>

      <div
        aria-hidden="true"
        className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
      >
        {counts.map((band) => {
          const percent = total > 0 ? (band.count / total) * 100 : 0;
          if (percent <= 0) return null;
          return prefersReducedMotion ? (
            <div
              key={band.chance}
              className={cn('h-full', band.className)}
              style={{ width: `${percent}%` }}
            />
          ) : (
            <m.div
              key={band.chance}
              className={cn('h-full origin-left', band.className)}
              style={{ width: `${percent}%` }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
            />
          );
        })}
      </div>

      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {counts.map((band) => (
          <li key={band.chance} className="flex items-center gap-2">
            <ChanceBadge chance={band.chance} />
            <span className="font-mono text-xs tabular-nums text-on-surface-variant">
              {band.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
