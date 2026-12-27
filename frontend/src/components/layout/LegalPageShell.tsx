import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  Scale,
} from 'lucide-react';

export interface LegalPageSection {
  id: string;
  title: string;
}

export interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  summary: string;
  lastUpdated: { iso: string; label: string };
  sections: LegalPageSection[];
  sibling: { href: string; label: string };
  children: React.ReactNode;
}

const PROSE_CLASSES =
  'flex flex-col gap-3.5 text-[15px] leading-relaxed text-on-surface-variant sm:text-base ' +
  '[&_p]:max-w-prose [&_strong]:font-semibold [&_strong]:text-on-surface ' +
  '[&_ul]:flex [&_ul]:max-w-prose [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5 [&_ul]:marker:text-outline ' +
  '[&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_a]:transition-colors [&_a]:text-primary-text [&_a:hover]:decoration-2 ' +
  '[&_a]:[overflow-wrap:anywhere] [&_p]:[overflow-wrap:anywhere]';

export const LegalSection: React.FC<{
  id: string;
  number: string;
  title: string;
  children: React.ReactNode;
}> = ({ id, number, title, children }) => (
  <section
    id={id}
    aria-labelledby={`${id}-heading`}
    className="scroll-mt-24 border-t border-border-subtle pt-6 first:border-t-0 first:pt-0"
  >
    <div className="flex items-baseline gap-3">
      <span
        aria-hidden="true"
        className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary-text"
      >
        {number}
      </span>
      <h2
        id={`${id}-heading`}
        className="font-display text-2xl font-semibold tracking-tight text-on-surface text-balance"
      >
        {title}
      </h2>
    </div>
    <div className={`mt-3.5 ${PROSE_CLASSES}`}>{children}</div>
  </section>
);

const linkClass =
  'rounded text-primary-text underline-offset-4 transition-colors hover:underline';

/**
 * Editorial shell for static trust pages. Server-only: no forms, hooks,
 * client bundles or API calls.
 */
export const LegalPageShell: React.FC<LegalPageShellProps> = ({
  eyebrow,
  title,
  summary,
  lastUpdated,
  sections,
  sibling,
  children,
}) => (
  <article className="flex-grow bg-background text-on-surface">
    <header className="paper-grain relative isolate overflow-hidden border-b border-border-subtle bg-surface/60">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-outline">
          <Link href="/" className="rounded transition-colors hover:text-on-surface">
            Home
          </Link>
          <ChevronRight aria-hidden="true" size={13} />
          <span aria-current="page" className="font-medium text-on-surface-variant">
            {eyebrow}
          </span>
        </nav>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
            {eyebrow}
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-on-surface text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-on-surface-variant text-pretty">
            {summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle pt-4 text-xs text-on-surface-variant">
          <p className="inline-flex items-center gap-1.5 font-mono">
            <FileCheck2 aria-hidden="true" size={14} className="text-primary-text" />
            Last updated{' '}
            <time dateTime={lastUpdated.iso} className="text-on-surface">
              {lastUpdated.label}
            </time>
          </p>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-border-subtle sm:inline-block"
          />
          <p className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.06em]">
            <Scale aria-hidden="true" size={14} className="text-secondary-text" />
            Student project · India
          </p>
        </div>
      </div>
    </header>

    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:px-8">
      <div className="flex min-w-0 flex-col gap-9 lg:col-span-8">{children}</div>

      <aside className="flex min-w-0 flex-col gap-5 lg:col-span-4">
        <div className="lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-5">
          <nav
            aria-label="On this page"
            className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
              On this page
            </p>
            <ol className="mt-3 flex flex-col gap-2 text-sm">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="group flex items-baseline gap-2.5 rounded text-on-surface-variant transition-colors hover:text-on-surface"
                  >
                    <span className="font-mono text-xs tabular-nums text-outline group-hover:text-primary-text">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="rounded-2xl border border-border-subtle bg-surface-muted/50 p-5">
            <p className="text-sm font-semibold text-on-surface">Related</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <Link href={sibling.href} className={linkClass}>
                  {sibling.label}
                </Link>
              </li>
              <li>
                <Link href="/#methodology" className={linkClass}>
                  How chance bands and data are handled
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/adnanshakil001/CampusLens/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 ${linkClass}`}
                >
                  <span>GitHub Issues</span>
                  <ExternalLink aria-hidden="true" size={12} />
                </a>
              </li>
              <li>
                <Link href="/" className={`inline-flex items-center gap-1.5 ${linkClass}`}>
                  <ArrowLeft aria-hidden="true" size={13} />
                  <span>Back to home</span>
                </Link>
              </li>
            </ul>
          </div>

          <p className="flex items-start gap-2 rounded-2xl border border-dashed border-border-subtle px-4 py-3 text-xs leading-relaxed text-on-surface-variant">
            <ArrowUpRight aria-hidden="true" size={14} className="mt-0.5 shrink-0 text-outline" />
            <span>
              CampusLens is a student project with no dedicated support team or response-time
              guarantee. Report corrections or issues on GitHub.
            </span>
          </p>
        </div>
      </aside>
    </div>
  </article>
);
