import * as React from 'react';
import Link from 'next/link';
import { ChevronDown, Compass, FileCheck2, ShieldCheck } from 'lucide-react';
import { ChanceBadge } from '@/components/predictor/ChanceBadge';
import { HOME_FAQS } from '@/components/home/faqs';

const CHANCE_BANDS = [
  {
    chance: 'Safe' as const,
    band: 'margin over 3,000',
  },
  {
    chance: 'Target' as const,
    band: 'margin 1,001–3,000',
  },
  {
    chance: 'Reach' as const,
    band: 'margin 0–1,000',
  },
];

/**
 * Provenance + Safe/Target/Reach methodology + accessible FAQ. The visible
 * questions and answers come from HOME_FAQS, the same source the FAQPage
 * JSON-LD in app/page.tsx serializes.
 */
export const MethodologyFaq: React.FC = () => {
  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="scroll-mt-24 bg-background"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
              06 — Methodology &amp; FAQ
            </p>
            <h2
              id="methodology-heading"
              className="font-display text-3xl font-semibold tracking-tight text-on-surface text-balance sm:text-4xl"
            >
              How the numbers are read
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-on-surface-variant text-pretty sm:text-base">
              CampusLens prints the fields stored for each college and the cutoff rows recorded
              for the predictor. Nothing is padded in when a value is missing — the readout says
              “Not listed”.
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-on-surface">
              <Compass aria-hidden="true" size={16} className="text-primary-text" />
              <span>Chance bands</span>
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              The predictor keeps cutoff rows where the closing rank is at or above your rank,
              then reads the margin as closing cutoff minus your rank:
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {CHANCE_BANDS.map((item) => (
                <li
                  key={item.chance}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <ChanceBadge chance={item.chance} />
                  <span className="font-mono text-xs tabular-nums text-on-surface-variant">
                    {item.band}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-border-subtle pt-3 text-xs leading-relaxed text-on-surface-variant">
              This is a gap check on recorded cutoffs, not an official counselling prediction.
              Verify final eligibility, fees and deadlines with NIRF, JoSAA or the institute.
            </p>
          </div>

          <ul className="grid grid-cols-1 gap-3 text-xs leading-relaxed text-on-surface-variant sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <ShieldCheck
                aria-hidden="true"
                size={15}
                className="mt-0.5 shrink-0 text-primary-text"
              />
              <span>
                No paid placement in directory order, rankings, comparison winners or predictor
                results.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FileCheck2
                aria-hidden="true"
                size={15}
                className="mt-0.5 shrink-0 text-primary-text"
              />
              <span>
                Missing rank, fee, CTC or rating values stay “Not listed” instead of being
                estimated.
              </span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <h3 className="font-display text-2xl font-semibold tracking-tight text-on-surface">
            Common questions
          </h3>
          <div className="mt-4 divide-y divide-border-subtle border-y border-border-subtle">
            {HOME_FAQS.map((faq, index) => (
              <details key={faq.question} open={index === 0} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-left text-sm font-semibold leading-snug text-on-surface transition-colors duration-150 ease-[var(--ease-out)] hover:text-primary-text [&::-webkit-details-marker]:hidden">
                  <span>{faq.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    size={16}
                    className="shrink-0 text-outline transition-transform duration-150 ease-[var(--ease-out)] group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 max-w-prose pr-4 text-sm leading-relaxed text-on-surface-variant text-pretty">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-on-surface-variant">
            Spotted a figure that looks wrong? Report it on{' '}
            <a
              href="https://github.com/adnanshakil001/CampusLens/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary-text underline underline-offset-4 hover:decoration-2"
            >
              GitHub Issues
            </a>
            . Read how account data is handled in{' '}
            <Link
              href="/privacy"
              className="font-semibold text-primary-text underline underline-offset-4 hover:decoration-2"
            >
              Privacy
            </Link>{' '}
            and{' '}
            <Link
              href="/terms"
              className="font-semibold text-primary-text underline underline-offset-4 hover:decoration-2"
            >
              Terms
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
};
