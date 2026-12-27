import * as React from 'react';
import { Award, Building2, Sparkles, TrendingUp } from 'lucide-react';
import type { Placement } from '@/hooks/useCollege';
import { GrowthBar } from '@/components/motion/GrowthBar';
import { formatLpa } from '@/lib/format';

interface CollegePlacementsProps {
  placements: Placement[];
}

function toNumber(value: number | string | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const parsed = Number.parseFloat(String(value).replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function toPercent(value: number | string | null | undefined): string {
  const parsed = toNumber(value);
  return parsed > 0 ? `${parsed.toFixed(parsed % 1 === 0 ? 0 : 1)}%` : 'Not listed';
}

function share(value: number, max: number): number {
  return max > 0 ? Math.min(100, (value / max) * 100) : 0;
}

/**
 * Placements panel: three stat monuments from the latest record, paired CTC
 * bars scaled against the highest number on record, recruiter chips, and the
 * full year-by-year table.
 */
export const CollegePlacements: React.FC<CollegePlacementsProps> = ({ placements }) => {
  const latest = placements[0];

  if (!latest) {
    return (
      <section
        aria-labelledby="placements-heading"
        className="flex flex-col gap-5"
      >
        <header className="flex flex-col gap-1.5 border-b border-border-subtle pb-4">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            03 — Placements
          </p>
          <h2
            id="placements-heading"
            className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl"
          >
            Placement record
          </h2>
        </header>
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
          <TrendingUp aria-hidden="true" size={26} className="text-outline" />
          <p className="font-display text-xl font-semibold text-on-surface">
            No placement record yet
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-on-surface-variant">
            This college has no stored placement years. Nothing is estimated to fill the gap.
          </p>
        </div>
      </section>
    );
  }

  const maxPackage = Math.max(
    ...placements.map((item) =>
      Math.max(toNumber(item.highest_package), toNumber(item.average_package))
    ),
    1
  );
  const latestAvg = toNumber(latest.average_package);
  const latestHighest = toNumber(latest.highest_package);
  const recruiters = Array.isArray(latest.recruiters) ? latest.recruiters : [];

  const monuments = [
    {
      label: 'Highest package',
      value: formatLpa(latest.highest_package),
      icon: Sparkles,
      year: latest.year,
    },
    {
      label: 'Average package',
      value: formatLpa(latest.average_package),
      icon: TrendingUp,
      year: latest.year,
    },
    {
      label: 'Placement ratio',
      value: toPercent(latest.placement_percentage),
      icon: Award,
      year: latest.year,
    },
  ];

  return (
    <section aria-labelledby="placements-heading" className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5 border-b border-border-subtle pb-4">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
          03 — Placements
        </p>
        <h2
          id="placements-heading"
          className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl"
        >
          Placement record
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant text-pretty">
          Figures come from the stored placement rows for each year. Packages are shown in LPA as
          recorded; the ratio is the reported placement percentage.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {monuments.map(({ label, value, icon: Icon, year }) => (
          <div
            key={label}
            className="flex flex-col gap-2 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <span className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
              <Icon aria-hidden="true" size={14} className="text-primary-text" />
              <span>{label}</span>
            </span>
            <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-on-surface">
              {value}
            </span>
            <span className="font-mono text-xs text-outline tabular-nums">{year}</span>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-on-surface">
            Average vs highest CTC
          </h3>
          <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2 w-4 rounded-full bg-primary-text" />
              Average
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2 w-4 rounded-full bg-secondary" />
              Highest
            </span>
          </div>
        </div>

        <dl className="mt-4 flex flex-col gap-4">
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3">
            <dt className="text-xs font-medium text-on-surface-variant">Average</dt>
            <dd className="flex items-center gap-3">
              <GrowthBar percent={share(latestAvg, maxPackage)} tone="primary" className="flex-1" />
              <span className="w-24 shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-on-surface">
                {formatLpa(latest.average_package)}
              </span>
            </dd>
          </div>
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3">
            <dt className="text-xs font-medium text-on-surface-variant">Highest</dt>
            <dd className="flex items-center gap-3">
              <GrowthBar
                percent={share(latestHighest, maxPackage)}
                tone="secondary"
                className="flex-1"
                delay={0.05}
              />
              <span className="w-24 shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-on-surface">
                {formatLpa(latest.highest_package)}
              </span>
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-outline">
          Bars are scaled to the highest package across all recorded years for this college.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] lg:col-span-2">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-on-surface">
            <Building2 aria-hidden="true" size={18} className="text-primary-text" />
            Recruiters ({latest.year})
          </h3>
          {recruiters.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {recruiters.map((recruiter) => (
                <li
                  key={recruiter}
                  className="max-w-full break-words rounded-lg border border-border-subtle bg-surface-muted px-3 py-1.5 text-sm font-medium text-on-surface [overflow-wrap:anywhere]"
                >
                  {recruiter}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
              No recruiter names are stored for this year.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]">
          <h3 className="font-display text-lg font-semibold text-on-surface">Placement history</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[16rem] border-collapse text-left text-sm">
              <caption className="sr-only">
                Placement figures by year for this college
              </caption>
              <thead>
                <tr className="border-b border-border-subtle font-mono text-xs uppercase tracking-[0.08em] text-outline">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Year
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Avg
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    High
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Ratio
                  </th>
                </tr>
              </thead>
              <tbody>
                {placements.map((item) => (
                  <tr key={item.id} className="border-b border-border-subtle last:border-0">
                    <th scope="row" className="py-2.5 pr-3 font-mono text-xs font-semibold tabular-nums text-on-surface">
                      {item.year}
                    </th>
                    <td className="py-2.5 pr-3 text-right font-mono text-xs tabular-nums text-on-surface-variant">
                      {formatLpa(item.average_package)}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-xs tabular-nums text-on-surface-variant">
                      {formatLpa(item.highest_package)}
                    </td>
                    <td className="py-2.5 text-right font-mono text-xs tabular-nums text-on-surface-variant">
                      {toPercent(item.placement_percentage)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
