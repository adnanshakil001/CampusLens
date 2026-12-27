import * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Calculator,
  GitCompare,
  Landmark,
  MessageSquare,
} from 'lucide-react';
import { PredictorMiniForm } from '@/components/home/PredictorMiniForm';

/**
 * Tools bento grid: predictor leads as the large tile with a working mini rank
 * form; Directory, Compare and Q&A follow with outcome-first descriptions.
 */
export const ToolsBento: React.FC = () => {
  return (
    <section aria-labelledby="tools-heading" className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-6">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            01 — Tools
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="tools-heading"
              className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl"
            >
              Tools
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-on-surface-variant">
              Start from your rank, scan the directory, then put fees and placement outcomes next to
              each other before you shortlist.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Predictor — lead tile */}
          <article className="flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-outline lg:col-span-7 lg:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text">
                  <Calculator aria-hidden="true" size={19} />
                </span>
                <div>
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
                    Rank first
                  </p>
                  <h3 className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-on-surface">
                    Rank &amp; cutoff predictor
                  </h3>
                </div>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant">
              Enter an entrance exam and rank to see branches where your rank falls inside the
              recorded cutoff bracket, labelled Safe, Target or Reach.
            </p>

            <PredictorMiniForm />

            <Link
              href="/predictor"
              className="inline-flex items-center gap-1.5 self-start rounded-lg text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
            >
              <span>Open the full predictor</span>
              <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </article>

          {/* Directory tile */}
          <Link
            href="/colleges"
            className="group flex flex-col justify-between gap-6 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-outline active:scale-[0.995] lg:col-span-5 lg:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text">
                <Landmark aria-hidden="true" size={19} />
              </span>
              <ArrowUpRight
                aria-hidden="true"
                size={18}
                className="text-outline transition-[color,transform] duration-150 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-text"
              />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-on-surface text-balance group-hover:text-primary-text">
                College directory
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                Filter by state, institution type, annual fees and minimum rating. Each prospectus
                card carries NIRF rank, tuition and average CTC.
              </p>
            </div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
              Search &amp; filter
            </p>
          </Link>

          {/* Compare tile */}
          <Link
            href="/compare"
            className="group flex flex-col justify-between gap-5 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-outline active:scale-[0.995] lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text">
                <GitCompare aria-hidden="true" size={19} />
              </span>
              <ArrowUpRight
                aria-hidden="true"
                size={18}
                className="text-outline transition-[color,transform] duration-150 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-text"
              />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-on-surface text-balance group-hover:text-primary-text">
                Side-by-side compare
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                Line up up to three colleges on NIRF rank, annual fees, four-year tuition against
                average CTC, placement rate and programs offered.
              </p>
            </div>
          </Link>

          {/* Q&A tile */}
          <Link
            href="/discussions"
            className="group flex flex-col justify-between gap-5 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-outline active:scale-[0.995] lg:col-span-7"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text">
                <MessageSquare aria-hidden="true" size={19} />
              </span>
              <ArrowUpRight
                aria-hidden="true"
                size={18}
                className="text-outline transition-[color,transform] duration-150 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-text"
              />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-on-surface text-balance group-hover:text-primary-text">
                Student Q&amp;A
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-surface-variant">
                Ask about cutoffs, hostels or placements, read answers from other students, and vote
                on the threads that helped you.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};
