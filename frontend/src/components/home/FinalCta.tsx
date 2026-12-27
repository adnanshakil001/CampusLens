import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { buttonStyles } from '@/lib/button-styles';

/**
 * Closing cobalt band with two clear next actions. The action buttons sit on
 * a paper surface so the solid focus ring stays visible against the band.
 */
export const FinalCta: React.FC = () => {
  return (
    <section aria-labelledby="final-cta-heading" className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="relative isolate grid overflow-hidden rounded-3xl border border-border-subtle shadow-[var(--shadow-lift)] lg:grid-cols-12">
          <div className="paper-grain relative isolate flex flex-col justify-center gap-3 border-b border-primary-container bg-primary px-6 py-10 text-on-primary sm:px-10 lg:col-span-7 lg:border-b-0 lg:px-12 lg:py-14">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-primary">
              Ready when you are
            </p>
            <h2
              id="final-cta-heading"
              className="font-display text-3xl font-semibold tracking-tight text-on-primary text-balance sm:text-4xl lg:text-5xl"
            >
              Start with your rank. Leave with a shortlist.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-on-primary text-pretty sm:text-base">
              Check which branches sit within reach of your rank, line up fees against
              placement outcomes, and save the colleges worth a second look.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3 bg-surface px-6 py-8 sm:px-10 lg:col-span-5 lg:px-8">
            <div className="flex flex-col gap-2.5">
              <Link
                href="/colleges"
                className={buttonStyles({
                  variant: 'outline',
                  size: 'lg',
                  className: 'w-full justify-center',
                })}
              >
                <GraduationCap aria-hidden="true" size={17} />
                <span>Browse directory</span>
              </Link>
              <Link
                href="/predictor"
                className={buttonStyles({
                  variant: 'primary',
                  size: 'lg',
                  className: 'w-full justify-center',
                })}
              >
                <span>Predict my colleges</span>
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
            <p className="text-center text-xs leading-relaxed text-on-surface-variant">
              No account needed to explore. Sign in only to save a shortlist.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
