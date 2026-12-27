'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Award,
  Building2,
  Calendar,
  IndianRupee,
  Landmark,
  MapPin,
  MoveHorizontal,
  Percent,
  Star,
  TrendingUp,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react';
import { ComparisonCollege } from '@/hooks/useCompare';
import { StarRating } from '@/components/ui/StarRating';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import {
  formatFeesPerYear,
  formatLpa,
  getMonogram,
  parseRating,
} from '@/lib/format';
import { CompareRoiBars } from './CompareRoiBars';

interface CompareTableProps {
  colleges: ComparisonCollege[];
  onRemove: (id: number) => void;
}

function toPositiveNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed =
    typeof value === 'string'
      ? Number.parseFloat(value.replace(/[^0-9.-]/g, ''))
      : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatPercent(value: number | null): string {
  if (value === null) return 'Not listed';
  return `${Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1)}%`;
}

const NotListed: React.FC = () => (
  <span className="font-sans text-xs text-outline">Not listed</span>
);

/** Trophy + visible "Best" + visually-hidden qualifier — never color-only. */
const WinnerTag: React.FC = () => (
  <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-md border border-status-success/25 bg-status-success/10 px-1.5 py-1 text-status-success">
    <Trophy aria-hidden="true" size={12} />
    <span className="font-mono text-xs font-semibold uppercase tracking-wide">Best</span>
    <span className="sr-only">recorded value</span>
  </span>
);

const CollegeMark: React.FC<{ college: ComparisonCollege }> = ({ college }) => {
  const [logoFailed, setLogoFailed] = React.useState(false);

  const hasLogo = Boolean(college.logo_url) && !logoFailed;
  const monogram = getMonogram(college.name);

  return (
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
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <span className="font-mono text-xs font-semibold text-outline">{monogram}</span>
      )}
    </div>
  );
};

const GroupRow: React.FC<{ index: string; title: string; colSpan: number }> = ({
  index,
  title,
  colSpan,
}) => (
  <tr className="border-y border-border-subtle bg-surface-muted/60">
    <th
      scope="colgroup"
      colSpan={colSpan}
      className="px-4 py-2 text-left font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-surface-variant"
    >
      <span className="inline-flex items-center gap-2">
        <span className="text-secondary-text">{index}</span>
        <span>{title}</span>
      </span>
    </th>
  </tr>
);

const MetricRow: React.FC<{
  label: string;
  icon: LucideIcon;
  children: React.ReactNode;
}> = ({ label, icon: Icon, children }) => (
  <tr className="divide-x divide-border-subtle align-middle">
    <th
      scope="row"
      className="sticky left-0 z-10 w-44 min-w-[168px] border-r border-border-subtle bg-surface px-4 py-3.5 text-left align-middle"
    >
      <span className="flex items-center gap-2 text-xs font-medium text-on-surface-variant sm:text-sm">
        <Icon aria-hidden="true" size={15} className="shrink-0 text-outline" />
        <span>{label}</span>
      </span>
    </th>
    {children}
  </tr>
);

export const CompareTable: React.FC<CompareTableProps> = ({ colleges, onRemove }) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [canScrollX, setCanScrollX] = React.useState(false);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => setCanScrollX(el.scrollWidth > el.clientWidth + 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [colleges]);

  const stats = React.useMemo(() => {
    const values = colleges.map((college) => {
      const placement = college.latestPlacement;
      const fees = toPositiveNumber(college.fees);
      return {
        rank: toPositiveNumber(college.ranking),
        rating: parseRating(college.rating),
        established: toPositiveNumber(college.established),
        fees,
        fourYearCost: fees !== null ? fees * 4 : null,
        avgCtc: placement ? toPositiveNumber(placement.average_package) : null,
        highestCtc: placement ? toPositiveNumber(placement.highest_package) : null,
        placementRate: placement ? toPositiveNumber(placement.placement_percentage) : null,
        coursesCount: toPositiveNumber(college.coursesCount),
      };
    });

    const moreThanOne = colleges.length > 1;
    const pick = (list: Array<number | null>, mode: 'min' | 'max'): number | null => {
      if (!moreThanOne) return null;
      const valid = list.filter((value): value is number => value !== null);
      if (valid.length === 0) return null;
      return mode === 'min' ? Math.min(...valid) : Math.max(...valid);
    };

    const maxValue = Math.max(
      1,
      ...values.flatMap((value) => [value.fourYearCost ?? 0, value.avgCtc ?? 0])
    );

    return {
      values,
      bestRank: pick(values.map((value) => value.rank), 'min'),
      bestRating: pick(values.map((value) => value.rating), 'max'),
      lowestFees: pick(values.map((value) => value.fees), 'min'),
      bestAvgCtc: pick(values.map((value) => value.avgCtc), 'max'),
      bestHighestCtc: pick(values.map((value) => value.highestCtc), 'max'),
      bestPlacementRate: pick(values.map((value) => value.placementRate), 'max'),
      maxValue,
    };
  }, [colleges]);

  const columnCount = colleges.length + 1;

  const winnerCell = (isWinner: boolean) =>
    cn(
      'px-4 py-3.5 font-mono text-sm font-semibold tabular-nums',
      isWinner ? 'bg-status-success/[0.07] text-status-success' : 'text-on-surface'
    );

  return (
    <div className="min-w-0 rounded-2xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]">
      {/* Mobile horizontal-scroll affordance */}
      <div className="flex items-center justify-between gap-2 rounded-t-2xl border-b border-border-subtle bg-surface-muted/50 px-4 py-2.5 lg:hidden">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant">
          <MoveHorizontal aria-hidden="true" size={14} className="text-outline" />
          Swipe sideways to compare columns
        </span>
        <span className="font-mono text-xs tabular-nums text-outline">
          {colleges.length} {colleges.length === 1 ? 'college' : 'colleges'}
        </span>
      </div>

      <div
        ref={scrollRef}
        className={cn(
          'custom-scrollbar min-w-0 overflow-x-auto overscroll-x-contain rounded-b-2xl [contain:paint]',
          !canScrollX && 'lg:overflow-visible lg:[contain:none]'
        )}
      >
        <table className="w-full min-w-[720px] border-collapse text-left lg:min-w-0">
          <caption className="sr-only">
            Side-by-side comparison of {colleges.map((college) => college.name).join(', ')}
          </caption>

          <thead>
            <tr className="divide-x divide-border-subtle">
              <th
                scope="col"
                className="sticky left-0 top-16 z-40 w-44 min-w-[168px] border-r border-border-subtle bg-surface-muted px-4 py-4 text-left align-top"
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                  <Landmark aria-hidden="true" size={15} className="text-secondary-text" />
                  <span>Metric</span>
                </span>
                <span className="mt-1 block font-sans text-xs font-normal text-on-surface-variant">
                  Side-by-side matrix
                </span>
              </th>

              {colleges.map((college) => (
                <th
                  key={college.id}
                  scope="col"
                  className="sticky top-16 z-30 min-w-[196px] bg-surface px-4 py-4 text-left align-top"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <CollegeMark
                        key={college.logo_url || `mark-${college.id}`}
                        college={college}
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${college.name} from comparison`}
                        onClick={() => onRemove(college.id)}
                        className="-mr-1 -mt-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface-variant transition-[color,background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-error/10 hover:text-error active:scale-95"
                      >
                        <X aria-hidden="true" size={16} />
                      </button>
                    </div>

                    <div className="min-w-0">
                      <Badge
                        variant="muted"
                        className="max-w-full whitespace-normal break-words leading-snug [overflow-wrap:anywhere]"
                      >
                        {college.type || 'Institution'}
                      </Badge>
                      <h3 className="mt-2 break-words font-display text-base font-semibold leading-snug text-on-surface [overflow-wrap:anywhere]">
                        <Link
                          href={`/colleges/${college.slug || college.id}`}
                          className="rounded-sm break-words transition-colors duration-150 ease-[var(--ease-out)] [overflow-wrap:anywhere] hover:text-primary-text"
                        >
                          {college.name}
                        </Link>
                      </h3>
                      <p className="mt-1 flex min-w-0 items-center gap-1 font-mono text-xs text-outline">
                        <MapPin aria-hidden="true" size={11} className="shrink-0" />
                        <span className="min-w-0 truncate">
                          {college.location || 'Location not listed'}
                        </span>
                      </p>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* 01 — Ranking */}
          <tbody className="divide-y divide-border-subtle text-sm">
            <GroupRow index="01" title="Ranking" colSpan={columnCount} />

            <MetricRow label="NIRF Rank" icon={Award}>
              {colleges.map((college, index) => {
                const value = stats.values[index].rank;
                const isWinner = value !== null && value === stats.bestRank;
                return (
                  <td key={college.id} className={winnerCell(isWinner)}>
                    <div className="flex items-center gap-2">
                      {value !== null ? <span>#{value}</span> : <NotListed />}
                      {isWinner && <WinnerTag />}
                    </div>
                  </td>
                );
              })}
            </MetricRow>

            <MetricRow label="Rating" icon={Star}>
              {colleges.map((college, index) => {
                const value = stats.values[index].rating;
                const isWinner = value !== null && value === stats.bestRating;
                return (
                  <td key={college.id} className={winnerCell(isWinner)}>
                    <div className="flex items-center gap-2">
                      {value !== null ? (
                        <>
                          <span>{value.toFixed(1)}</span>
                          <StarRating rating={value} size={13} />
                        </>
                      ) : (
                        <NotListed />
                      )}
                      {isWinner && <WinnerTag />}
                    </div>
                  </td>
                );
              })}
            </MetricRow>

            <MetricRow label="Established" icon={Calendar}>
              {colleges.map((college, index) => (
                <td key={college.id} className="px-4 py-3.5 font-mono text-sm tabular-nums text-on-surface">
                  {stats.values[index].established !== null ? (
                    college.established
                  ) : (
                    <NotListed />
                  )}
                </td>
              ))}
            </MetricRow>

            <MetricRow label="Location" icon={MapPin}>
              {colleges.map((college) => (
                <td key={college.id} className="break-words px-4 py-3.5 font-sans text-sm text-on-surface-variant [overflow-wrap:anywhere]">
                  {college.location || <NotListed />}
                </td>
              ))}
            </MetricRow>
          </tbody>

          {/* 02 — Cost */}
          <tbody className="divide-y divide-border-subtle text-sm">
            <GroupRow index="02" title="Cost" colSpan={columnCount} />

            <MetricRow label="Annual Fees" icon={IndianRupee}>
              {colleges.map((college, index) => {
                const value = stats.values[index].fees;
                const isWinner = value !== null && value === stats.lowestFees;
                return (
                  <td key={college.id} className={winnerCell(isWinner)}>
                    <div className="flex items-center gap-2">
                      {value !== null ? (
                        <span>{formatFeesPerYear(college.fees)}</span>
                      ) : (
                        <NotListed />
                      )}
                      {isWinner && <WinnerTag />}
                    </div>
                  </td>
                );
              })}
            </MetricRow>

            <MetricRow label="4-yr Tuition vs Avg CTC" icon={TrendingUp}>
              {colleges.map((college, index) => (
                <td key={college.id} className="px-4 py-4 align-top">
                  <CompareRoiBars
                    fourYearCost={stats.values[index].fourYearCost}
                    averageCtc={stats.values[index].avgCtc}
                    maxValue={stats.maxValue}
                  />
                </td>
              ))}
            </MetricRow>
          </tbody>

          {/* 03 — Outcomes */}
          <tbody className="divide-y divide-border-subtle text-sm">
            <GroupRow index="03" title="Outcomes" colSpan={columnCount} />

            <MetricRow label="Average CTC" icon={TrendingUp}>
              {colleges.map((college, index) => {
                const value = stats.values[index].avgCtc;
                const isWinner = value !== null && value === stats.bestAvgCtc;
                return (
                  <td key={college.id} className={winnerCell(isWinner)}>
                    <div className="flex items-center gap-2">
                      {value !== null ? <span>{formatLpa(value)}</span> : <NotListed />}
                      {isWinner && <WinnerTag />}
                    </div>
                  </td>
                );
              })}
            </MetricRow>

            <MetricRow label="Highest CTC" icon={Trophy}>
              {colleges.map((college, index) => {
                const value = stats.values[index].highestCtc;
                const isWinner = value !== null && value === stats.bestHighestCtc;
                return (
                  <td key={college.id} className={winnerCell(isWinner)}>
                    <div className="flex items-center gap-2">
                      {value !== null ? <span>{formatLpa(value)}</span> : <NotListed />}
                      {isWinner && <WinnerTag />}
                    </div>
                  </td>
                );
              })}
            </MetricRow>

            <MetricRow label="Placement Rate" icon={Percent}>
              {colleges.map((college, index) => {
                const value = stats.values[index].placementRate;
                const isWinner = value !== null && value === stats.bestPlacementRate;
                return (
                  <td key={college.id} className={winnerCell(isWinner)}>
                    <div className="flex items-center gap-2">
                      {value !== null ? <span>{formatPercent(value)}</span> : <NotListed />}
                      {isWinner && <WinnerTag />}
                    </div>
                  </td>
                );
              })}
            </MetricRow>
          </tbody>

          {/* 04 — Programs */}
          <tbody className="divide-y divide-border-subtle text-sm">
            <GroupRow index="04" title="Programs" colSpan={columnCount} />

            <MetricRow label="Programs Offered" icon={Landmark}>
              {colleges.map((college, index) => {
                const value = stats.values[index].coursesCount;
                return (
                  <td key={college.id} className="px-4 py-3.5 font-mono text-sm tabular-nums text-on-surface">
                    {value !== null ? (
                      `${value} ${value === 1 ? 'program' : 'programs'}`
                    ) : (
                      <NotListed />
                    )}
                  </td>
                );
              })}
            </MetricRow>

            <MetricRow label="Institution Type" icon={Building2}>
              {colleges.map((college) => (
                <td key={college.id} className="break-words px-4 py-3.5 font-sans text-sm text-on-surface-variant [overflow-wrap:anywhere]">
                  {college.type || <NotListed />}
                </td>
              ))}
            </MetricRow>
          </tbody>
        </table>
      </div>
      <p className="border-t border-border-subtle px-4 py-3 text-xs leading-relaxed text-outline">
        ROI bars are illustrative: four years of listed tuition against one year of average CTC,
        scaled per row. They are not a payback estimate or a guarantee.
      </p>
    </div>
  );
};
