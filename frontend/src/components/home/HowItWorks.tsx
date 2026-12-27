import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    index: '01',
    title: 'Check your rank',
    body: 'Choose your exam, enter your rank, and set your category and quota. The predictor keeps recorded cutoff rows where the closing rank is at or above yours, then labels each match Safe, Target or Reach.',
    href: '/predictor',
    linkLabel: 'Open predictor',
  },
  {
    index: '02',
    title: 'Line up fees and outcomes',
    body: 'Put two or three colleges next to each other. Compare NIRF rank, annual tuition, average CTC, placement rate and programs in one grouped ledger before you weigh a choice.',
    href: '/compare',
    linkLabel: 'Open compare',
  },
  {
    index: '03',
    title: 'Keep a shortlist',
    body: 'Save colleges as you browse the directory. Sign in only when you want to keep the list; saved colleges stay on your dashboard so you can return to them later.',
    href: '/colleges',
    linkLabel: 'Browse directory',
  },
];

/** Three-step editorial process on the Home page. */
export const HowItWorks: React.FC = () => {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
              04 — Process
            </p>
            <h2
              id="how-it-works-heading"
              className="font-display text-3xl font-semibold tracking-tight text-on-surface text-balance sm:text-4xl"
            >
              How it works
            </h2>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-on-surface-variant text-pretty">
            Three steps from an entrance rank to a shortlist you can defend. No account is needed
            to check cutoffs, browse or compare; sign in only when you want to save.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6 lg:gap-8">
          {STEPS.map((step) => (
            <li
              key={step.index}
              className="flex flex-col gap-3 border-t-2 border-border-subtle pt-5"
            >
              <span className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text tabular-nums">
                Step {step.index}
              </span>
              <h3 className="font-display text-2xl font-semibold leading-snug tracking-tight text-on-surface">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-on-surface-variant text-pretty">
                {step.body}
              </p>
              <Link
                href={step.href}
                className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg text-sm font-semibold text-primary-text underline-offset-4 transition-colors duration-150 ease-[var(--ease-out)] hover:underline"
              >
                <span>{step.linkLabel}</span>
                <ArrowRight aria-hidden="true" size={14} />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
