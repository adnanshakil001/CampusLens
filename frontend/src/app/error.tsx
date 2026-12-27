'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { buttonStyles } from '@/lib/button-styles';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  React.useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex-grow bg-background text-on-surface">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-error">
          CampusLens / Unexpected error
        </p>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-8">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-error/30 bg-error/10 text-error"
            >
              <AlertTriangle size={22} />
            </span>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-on-surface text-balance outline-none sm:text-5xl"
            >
              This view hit a snag.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-on-surface-variant text-pretty">
              Something failed while rendering this page. Your account and saved shortlist are
              untouched. Try loading the view again, or head back to the directory.
            </p>

            {error.digest ? (
              <p className="font-mono text-xs text-outline">
                Reference: <span className="text-on-surface-variant">{error.digest}</span>
              </p>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button variant="primary" size="lg" onClick={reset}>
                <RefreshCw aria-hidden="true" size={16} />
                <span>Try again</span>
              </Button>
              <Link href="/" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                <span>Back to home</span>
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
              <Link href="/colleges" className={buttonStyles({ variant: 'ghost', size: 'lg' })}>
                Browse directory
              </Link>
            </div>
          </div>

          <aside
            aria-label="What to do next"
            className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-4"
          >
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-outline">
              Recovery steps
            </p>
            <ol className="flex list-decimal flex-col gap-3 pl-4 text-sm leading-relaxed text-on-surface-variant">
              <li>Retry the view — transient network hiccups often clear on a second attempt.</li>
              <li>Use the directory to reach a college profile directly.</li>
              <li>
                If it keeps failing, report it on{' '}
                <a
                  href="https://github.com/adnanshakil001/CampusLens/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded font-medium text-primary-text underline-offset-4 hover:underline"
                >
                  GitHub Issues
                </a>
                .
              </li>
            </ol>
          </aside>
        </div>
      </div>
    </div>
  );
}
