'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { PredictionResult } from '@/hooks/usePredictor';
import { ChanceBadge } from './ChanceBadge';
import { formatFeesPerYear, getMonogram } from '@/lib/format';
import { buttonStyles } from '@/lib/button-styles';

export interface PredictionCardProps {
  prediction: PredictionResult;
}

/**
 * One cutoff match. Chance always pairs an icon + text label with the locked
 * status tokens; the cutoff, fee and year are printed as recorded.
 */
export const PredictionCard: React.FC<PredictionCardProps> = ({ prediction }) => {
  const [logoFailed, setLogoFailed] = React.useState(false);
  const hasLogo = Boolean(prediction.logo_url) && !logoFailed;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] transition-[border-color,box-shadow] duration-200 ease-[var(--ease-out)] hover:border-outline hover:shadow-[var(--shadow-lift)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ChanceBadge chance={prediction.chance} showSuffix />
        <p className="min-w-0 break-words font-mono text-xs tabular-nums text-on-surface-variant [overflow-wrap:anywhere]">
          {prediction.exam} · closing rank{' '}
          <span className="font-semibold text-on-surface">{prediction.rank_cutoff}</span> ·{' '}
          {prediction.year}
        </p>
      </div>

      <div className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-surface p-1.5"
        >
          {hasLogo ? (
            <Image
              src={prediction.logo_url as string}
              alt=""
              width={44}
              height={44}
              className="h-full w-full rounded-lg object-contain"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <span className="font-mono text-xs font-semibold text-outline">
              {getMonogram(prediction.college_name)}
            </span>
          )}
        </span>

        <div className="min-w-0">
          <h3 className="break-words font-display text-lg font-semibold leading-snug text-on-surface [overflow-wrap:anywhere]">
            {prediction.branch || 'Branch not listed'}
          </h3>
          <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-on-surface-variant">
            <MapPin aria-hidden="true" size={12} className="shrink-0 text-outline" />
            <span
              className="min-w-0 truncate"
              title={`${prediction.college_name} · ${prediction.location || 'Location not listed'}`}
            >
              {prediction.college_name} · {prediction.location || 'Location not listed'}
            </span>
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 border-y border-border-subtle sm:grid-cols-3">
        <div className="min-w-0 py-2.5 pr-3">
          <dt className="text-xs font-medium text-on-surface-variant">Annual fee</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-on-surface">
            {formatFeesPerYear(prediction.fees)}
          </dd>
        </div>
        <div className="min-w-0 border-l border-border-subtle py-2.5 pl-3 pr-3">
          <dt className="text-xs font-medium text-on-surface-variant">Category</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-on-surface">
            {prediction.category}
          </dd>
        </div>
        <div className="col-span-2 min-w-0 border-t border-border-subtle py-2.5 pr-3 sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-3">
          <dt className="text-xs font-medium text-on-surface-variant">Quota</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-on-surface">
            {prediction.quota === 'AI'
              ? 'All India'
              : prediction.quota === 'HS'
                ? 'Home State'
                : prediction.quota || 'Not listed'}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
        <p className="text-xs leading-relaxed text-outline">
          Recorded cutoff, not an admission guarantee.
        </p>
        <Link
          href={`/colleges/${prediction.college_slug}`}
          className={buttonStyles({ variant: 'outline', size: 'sm', className: 'shrink-0' })}
        >
          <span>College info</span>
          <ArrowUpRight aria-hidden="true" size={14} />
        </Link>
      </div>
    </article>
  );
};
