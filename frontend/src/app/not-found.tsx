import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, GitCompare, GraduationCap, MessageSquareText } from 'lucide-react';
import { buttonStyles } from '@/lib/button-styles';

const RECOVERY_LINKS = [
  {
    href: '/colleges',
    icon: GraduationCap,
    title: 'College directory',
    description: 'Search recorded colleges by name, city, state, fees or rating.',
  },
  {
    href: '/predictor',
    icon: Calculator,
    title: 'Rank & cutoff predictor',
    description: 'Check which branches your exam rank can reach.',
  },
  {
    href: '/discussions',
    icon: MessageSquareText,
    title: 'Student Q&A',
    description: 'Ask about cutoffs, hostels, fees and placements.',
  },
] as const;

export default function NotFound() {
  return (
    <div className="flex-grow bg-background text-on-surface">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-surface-variant">
          CampusLens / Error 404
        </p>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-8">
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-on-surface text-balance sm:text-5xl">
              This page isn&rsquo;t in the prospectus.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-on-surface-variant text-pretty">
              The link may be outdated, or the page may have moved. Every college record and
              comparison starts from the directory, and you can test a rank without leaving
              the site.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                <span>Back to home</span>
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
              <Link href="/colleges" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                Browse colleges
              </Link>
            </div>
          </div>

          <aside
            aria-label="Error summary"
            className="paper-grain relative isolate overflow-hidden rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-4"
          >
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-outline">
              Status readout
            </p>
            <p className="mt-3 font-mono text-6xl font-semibold leading-none tracking-tight text-primary-text">
              404
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border-subtle pt-4 text-xs">
              <div>
                <dt className="font-mono uppercase tracking-[0.08em] text-outline">Code</dt>
                <dd className="mt-1 font-medium text-on-surface">Not found</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-[0.08em] text-outline">Index</dt>
                <dd className="mt-1 font-medium text-on-surface">Route missing</dd>
              </div>
            </dl>
          </aside>
        </div>

        <nav aria-label="Recovery links" className="border-t border-border-subtle pt-6">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            Try one of these
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {RECOVERY_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex h-full flex-col gap-3 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] transition-[border-color,background-color,transform] duration-150 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-primary hover:bg-surface-muted/50 active:translate-y-0"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text">
                      <Icon aria-hidden="true" size={18} />
                    </span>
                    <span className="text-sm font-semibold text-on-surface">
                      {item.title}
                    </span>
                    <span className="text-xs leading-relaxed text-on-surface-variant">
                      {item.description}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-outline">
          <GitCompare aria-hidden="true" size={14} className="mt-0.5 shrink-0" />
          <span>
            Looking for a side-by-side check? Start from{' '}
            <Link
              href="/compare"
              className="rounded font-medium text-primary-text underline underline-offset-4 hover:decoration-2"
            >
              the comparison matrix
            </Link>
            .
          </span>
        </p>
      </div>
    </div>
  );
}
