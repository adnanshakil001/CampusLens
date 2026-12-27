import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, BadgeCheck, Compass, FileCheck2, ShieldCheck } from 'lucide-react';

export interface TrustBarProps {
  /** Exam names returned by GET /predictor/exams; null when unavailable. */
  exams: string[] | null;
}

/**
 * Static provenance strip. No marquee, no looping motion. Exam count/list is
 * derived from the API when available; otherwise it points to the predictor
 * without inventing numbers.
 */
export const TrustBar: React.FC<TrustBarProps> = ({ exams }) => {
  const hasExams = Boolean(exams && exams.length > 0);

  return (
    <section aria-label="Data provenance and trust" className="bg-surface-muted/60">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-8 gap-y-6 px-4 py-7 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary-text">
            <Compass aria-hidden="true" size={16} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-on-surface">
              {hasExams ? `${exams!.length} entrance exams covered` : 'Entrance exam cutoffs'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              {hasExams
                ? exams!.join(' · ')
                : 'Open the predictor to see the entrance exams currently covered by recorded cutoffs.'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary-text">
            <BadgeCheck aria-hidden="true" size={16} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-on-surface">NIRF &amp; JoSAA aligned</p>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              Rankings, fees and cutoff brackets follow public NIRF and JoSAA conventions.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary-text">
            <ShieldCheck aria-hidden="true" size={16} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-on-surface">No sponsored rankings</p>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              Colleges are never reordered for sponsorship or payment.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary-text">
            <FileCheck2 aria-hidden="true" size={16} />
          </span>
          <div className="min-w-0">
            <p className="break-words text-sm font-semibold text-on-surface [overflow-wrap:anywhere]">
              Figure it out from the source
            </p>
            <Link
              href="/#methodology"
              className="mt-1 inline-flex max-w-full flex-wrap items-center gap-1 rounded text-xs font-semibold text-primary-text underline-offset-4 hover:underline"
            >
              <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                Read the methodology &amp; FAQ
              </span>
              <ArrowUpRight aria-hidden="true" size={13} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
