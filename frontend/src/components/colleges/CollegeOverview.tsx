import * as React from 'react';
import { Award, Calendar, Landmark, MapPin } from 'lucide-react';
import type { College } from '@/hooks/useColleges';

interface CollegeOverviewProps {
  college: College;
}

/**
 * Overview panel: recorded prose plus a spec grid built only from stored
 * fields. Missing values are labelled "Not listed" instead of invented.
 */
export const CollegeOverview: React.FC<CollegeOverviewProps> = ({ college }) => {
  const stats = [
    {
      label: 'Established',
      value: college.established ? String(college.established) : 'Not listed',
      icon: Calendar,
    },
    {
      label: 'NIRF rank',
      value: college.ranking ? `#${college.ranking}` : 'Not listed',
      icon: Award,
    },
    {
      label: 'Institution type',
      value: college.type || 'Not listed',
      icon: Landmark,
    },
    {
      label: 'Location',
      value: college.location || 'Not listed',
      icon: MapPin,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="about-heading"
        className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6"
      >
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
          01 — Overview
        </p>
        <h2
          id="about-heading"
          className="mt-1 font-display text-2xl font-semibold tracking-tight text-on-surface"
        >
          About the institution
        </h2>
        <p className="mt-4 max-w-prose whitespace-pre-line break-words text-sm leading-relaxed text-on-surface-variant text-pretty [overflow-wrap:anywhere] sm:text-base">
          {college.overview?.trim() ||
            'No overview has been recorded for this college yet. The directory card still carries its stored rank, fees and location.'}
        </p>
      </section>

      <section aria-labelledby="quick-info-heading" className="flex flex-col">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border-subtle pb-3">
          <h2
            id="quick-info-heading"
            className="font-display text-xl font-semibold tracking-tight text-on-surface"
          >
            Quick information
          </h2>
          <span className="font-mono text-xs text-outline">Recorded fields</span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border-subtle bg-border-subtle sm:grid-cols-2">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 bg-surface px-4 py-3.5"
            >
              <span
                aria-hidden="true"
                className="row-span-2 mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-primary-text"
              >
                <Icon size={15} />
              </span>
              <dt className="text-xs font-medium text-on-surface-variant">{label}</dt>
              <dd className="mt-0.5 break-words text-sm font-semibold text-on-surface [overflow-wrap:anywhere]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
