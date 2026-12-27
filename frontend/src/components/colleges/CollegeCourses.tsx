'use client';

import * as React from 'react';
import { BookOpen } from 'lucide-react';
import type { Course } from '@/hooks/useCollege';
import { Badge } from '@/components/ui/Badge';
import { formatINR } from '@/lib/format';

interface CollegeCoursesProps {
  courses: Course[];
}

type LevelFilter = 'All' | 'UG' | 'PG';

/**
 * Courses panel: editorial rows that stack on mobile and align into a ledger
 * on md+. Fees are printed exactly as stored (not annualised).
 */
export const CollegeCourses: React.FC<CollegeCoursesProps> = ({ courses }) => {
  const [levelFilter, setLevelFilter] = React.useState<LevelFilter>('All');

  const filteredCourses = React.useMemo(() => {
    if (levelFilter === 'All') return courses;
    return courses.filter((course) => course.level === levelFilter);
  }, [courses, levelFilter]);

  return (
    <section aria-labelledby="courses-heading" className="flex flex-col gap-5">
      <header className="flex flex-col gap-4 border-b border-border-subtle pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            02 — Courses &amp; fees
          </p>
          <h2
            id="courses-heading"
            className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl"
          >
            Programs on the record
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant text-pretty">
            Seats and fees are printed as stored for each program. A missing value reads “Not
            listed”; fees are not annualised or estimated.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter courses by degree level"
          className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-surface-muted p-1"
        >
          {(['All', 'UG', 'PG'] as const).map((level) => {
            const isActive = levelFilter === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={isActive}
                onClick={() => setLevelFilter(level)}
                className={
                  isActive
                    ? 'cursor-pointer rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-on-surface shadow-[var(--shadow-card)] transition-colors duration-150 ease-[var(--ease-out)]'
                    : 'cursor-pointer rounded-lg border border-transparent px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface/60 hover:text-on-surface'
                }
              >
                {level === 'All' ? 'All degrees' : level === 'UG' ? 'Undergraduate' : 'Postgraduate'}
              </button>
            );
          })}
        </div>
      </header>

      {filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
          <BookOpen aria-hidden="true" size={26} className="text-outline" />
          <p className="font-display text-xl font-semibold text-on-surface">
            No {levelFilter === 'All' ? '' : `${levelFilter} `}courses recorded
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-on-surface-variant">
            The directory has no program rows for this selection. Try another degree level.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,2.2fr)_5rem_7rem_6rem_minmax(0,1fr)] items-center gap-3 border-b border-border-subtle bg-surface-muted px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline md:grid"
          >
            <span>Course</span>
            <span>Level</span>
            <span>Duration</span>
            <span>Seats</span>
            <span className="text-right">Fee</span>
          </div>

          <ul className="divide-y divide-border-subtle">
            {filteredCourses.map((course) => (
              <li
                key={course.id}
                className="grid grid-cols-2 gap-x-4 gap-y-2 px-4 py-4 md:grid-cols-[minmax(0,2.2fr)_5rem_7rem_6rem_minmax(0,1fr)] md:items-center md:gap-3"
              >
                <div className="col-span-2 min-w-0 md:col-span-1">
                  <p className="break-words text-sm font-semibold text-on-surface [overflow-wrap:anywhere]">
                    {course.name}
                  </p>
                  {course.eligibility ? (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                      {course.eligibility}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 md:block">
                  <span className="text-xs text-outline md:hidden">Level</span>
                  <Badge variant={course.level === 'UG' ? 'primary' : 'secondary'}>
                    {course.level || 'Not listed'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between gap-2 md:block">
                  <span className="text-xs text-outline md:hidden">Duration</span>
                  <span className="font-mono text-xs tabular-nums text-on-surface-variant">
                    {course.duration || 'Not listed'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 md:block">
                  <span className="text-xs text-outline md:hidden">Seats</span>
                  <span className="font-mono text-xs tabular-nums text-on-surface-variant">
                    {course.intake ? `${course.intake} seats` : 'Not listed'}
                  </span>
                </div>

                <div className="col-span-2 flex items-center justify-between gap-2 border-t border-border-subtle pt-2 md:col-span-1 md:block md:border-0 md:pt-0 md:text-right">
                  <span className="text-xs text-outline md:hidden">Fee</span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-primary-text">
                    {formatINR(course.fees)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
