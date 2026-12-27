'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  GitCompare,
  Heart,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/ui/StarRating';
import { College } from '@/hooks/useColleges';
import { cn } from '@/lib/cn';
import { formatFeesPerYear, formatLpa, getMonogram, parseRating } from '@/lib/format';

interface CollegeCardProps {
  college: College;
  isComparing?: boolean;
  onCompareToggle?: () => void;
  isSaved?: boolean;
  onSaveToggle?: () => void;
}

export const CollegeCard: React.FC<CollegeCardProps> = ({
  college,
  isComparing = false,
  onCompareToggle,
  isSaved = false,
  onSaveToggle,
}) => {
  const [media, setMedia] = React.useState({
    cover: college.cover_url,
    logo: college.logo_url,
    coverFailed: false,
    logoFailed: false,
  });

  // Adjust state during render when the college changes; no effect needed.
  if (media.cover !== college.cover_url || media.logo !== college.logo_url) {
    setMedia({
      cover: college.cover_url,
      logo: college.logo_url,
      coverFailed: false,
      logoFailed: false,
    });
  }

  const coverFailed = media.coverFailed;
  const logoFailed = media.logoFailed;

  const href = `/colleges/${college.slug || college.id}`;
  const rating = parseRating(college.rating);
  const avgCtc = formatLpa(college.avg_package);
  const monogram = getMonogram(college.name);
  const hasCover = Boolean(college.cover_url) && !coverFailed;
  const hasLogo = Boolean(college.logo_url) && !logoFailed;

  return (
    <Card
      hoverable={false}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-border-subtle p-0 shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-outline hover:shadow-[var(--shadow-lift)]"
    >
      {/* Cover — data-driven only; missing/broken falls back to a monogram plate */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-surface-muted">
        {hasCover ? (
          <Image
            src={college.cover_url as string}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.03]"
            onError={() => setMedia((prev) => ({ ...prev, coverFailed: true }))}
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,var(--surface-muted),var(--background))]"
          >
            <span className="font-display text-4xl font-semibold tracking-tight text-outline/60">
              {monogram}
            </span>
            <BookOpen
              size={18}
              className="absolute bottom-3 left-3 text-outline/50"
            />
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent"
        />

        {college.ranking ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface/95 px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums text-on-surface shadow-[var(--shadow-card)]">
            <Award aria-hidden="true" size={12} className="text-secondary-text" />
            <span>NIRF #{college.ranking}</span>
          </span>
        ) : null}

        {onSaveToggle && (
          <button
            type="button"
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `Remove ${college.name} from saved shortlist`
                : `Save ${college.name} to shortlist`
            }
            onClick={(event) => {
              event.preventDefault();
              onSaveToggle();
            }}
            className={cn(
              'absolute right-2.5 top-2.5 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border shadow-[var(--shadow-card)] transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] active:scale-95',
              isSaved
                ? 'border-secondary bg-secondary text-on-secondary'
                : 'border-border-subtle bg-surface/95 text-on-surface-variant hover:border-secondary hover:text-secondary-text'
            )}
          >
            <Heart aria-hidden="true" size={17} className={cn(isSaved && 'fill-current')} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex min-w-0 flex-1 flex-col gap-4 bg-surface p-5">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-surface p-1.5"
          >
            {hasLogo ? (
              <Image
                src={college.logo_url as string}
                alt=""
                width={44}
                height={44}
                className="h-full w-full rounded-lg object-contain"
                onError={() => setMedia((prev) => ({ ...prev, logoFailed: true }))}
              />
            ) : (
              <span className="font-mono text-xs font-semibold tracking-tight text-outline">
                {monogram}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex max-w-full items-center break-words rounded-md border border-border-subtle bg-surface-muted px-2 py-0.5 text-xs font-semibold leading-snug text-on-surface-variant [overflow-wrap:anywhere]">
                {college.type || 'Institution'}
              </span>
              {college.established ? (
                <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-outline">
                  <Calendar aria-hidden="true" size={12} />
                  Est. {college.established}
                </span>
              ) : null}
            </div>

            <h3 className="mt-2 break-words font-display text-lg font-semibold leading-snug text-on-surface transition-colors duration-150 ease-[var(--ease-out)] [overflow-wrap:anywhere] group-hover:text-primary-text">
              <Link
                href={href}
                className="rounded-sm break-words after:absolute after:inset-0 after:content-[''] [overflow-wrap:anywhere]"
              >
                {college.name}
              </Link>
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-on-surface-variant">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin aria-hidden="true" size={13} className="shrink-0 text-outline" />
            <span className="truncate">{college.location || 'Location not listed'}</span>
          </span>
          {rating !== null && (
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <StarRating rating={rating} size={12} />
              <span className="font-mono font-semibold tabular-nums text-on-surface">
                {rating.toFixed(1)}
              </span>
            </span>
          )}
        </div>

        <dl className="grid grid-cols-2 border-y border-border-subtle">
          <div className="min-w-0 py-3 pr-3">
            <dt className="text-xs font-medium text-on-surface-variant">Tuition</dt>
            <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-on-surface">
              {formatFeesPerYear(college.fees)}
            </dd>
          </div>
          <div className="min-w-0 border-l border-border-subtle py-3 pl-3">
            <dt className="flex items-center gap-1 text-xs font-medium text-on-surface-variant">
              <TrendingUp aria-hidden="true" size={12} className="text-outline" />
              Avg CTC
            </dt>
            <dd
              className={cn(
                'mt-1 font-mono text-sm font-semibold tabular-nums',
                avgCtc === 'Not listed' ? 'text-outline' : 'text-on-surface'
              )}
            >
              {avgCtc}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap items-center gap-2">
          {onCompareToggle && (
            <button
              type="button"
              aria-pressed={isComparing}
              aria-label={
                isComparing
                  ? `Comparing ${college.name} — remove from comparison`
                  : `Compare ${college.name}`
              }
              onClick={(event) => {
                event.preventDefault();
                onCompareToggle();
              }}
              className={cn(
                'relative z-10 inline-flex min-h-11 min-w-[8rem] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-normal rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97]',
                isComparing
                  ? 'border-secondary bg-secondary/10 text-secondary-text'
                  : 'border-border-subtle bg-surface text-on-surface-variant hover:border-outline hover:bg-surface-muted hover:text-on-surface'
              )}
            >
              {isComparing ? (
                <Check aria-hidden="true" size={15} />
              ) : (
                <GitCompare aria-hidden="true" size={15} />
              )}
              <span>{isComparing ? 'Comparing' : 'Compare'}</span>
            </button>
          )}

          <Link
            href={href}
            className="relative z-10 inline-flex min-h-11 max-w-full items-center justify-center gap-1.5 whitespace-normal rounded-xl border border-primary bg-primary px-4 py-2 text-center text-sm font-semibold text-on-primary shadow-[var(--shadow-card)] transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-primary-container hover:bg-primary-container active:scale-[0.97]"
          >
            <span>Details</span>
            <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </div>
      </div>
    </Card>
  );
};
