import * as React from 'react';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

export interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Split auth layout: editorial cobalt panel on the left (hidden on mobile),
 * form card on paper at the right. No fake testimonials, only product facts.
 */
export const AuthShell: React.FC<AuthShellProps> = ({
  eyebrow,
  title,
  description,
  children,
  footer,
}) => {
  return (
    <div className="flex-grow bg-background text-on-surface">
      <div className="mx-auto grid w-full max-w-7xl min-h-[calc(100dvh-4rem)] grid-cols-1 lg:grid-cols-12">
        <aside className="paper-grain relative hidden overflow-hidden border-r border-primary-container bg-primary px-10 py-12 text-on-primary lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:col-span-6 xl:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:56px_56px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,transparent_0%,var(--primary)_72%)]"
          />

          <div className="relative flex flex-col gap-10">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 rounded-lg text-on-primary"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-on-primary/25 bg-on-primary/10">
                <GraduationCap aria-hidden="true" size={18} />
              </span>
              <span className="font-display text-xl font-semibold tracking-tight">CampusLens</span>
            </Link>

            <p className="max-w-md font-display text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-[1.1] tracking-tight text-balance">
              The prospectus is long. The decision shouldn&rsquo;t be.
            </p>
          </div>

          <div className="relative flex flex-col gap-4 border-t border-on-primary/20 pt-6 text-sm text-on-primary/80">
            <p className="max-w-sm leading-relaxed">
              Recorded cutoffs, fees and placements only. A missing value reads &ldquo;Not
              listed&rdquo; instead of being guessed.
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.08em]">Student project · India</p>
          </div>
        </aside>

        <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12 lg:py-16 xl:col-span-6">
          <div className="mx-auto flex w-full max-w-md flex-col gap-7">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 rounded-lg lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary">
                <GraduationCap aria-hidden="true" size={18} />
              </span>
              <span className="font-display text-xl font-semibold tracking-tight">CampusLens</span>
            </Link>

            <header className="flex flex-col gap-2">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
                {eyebrow}
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface text-balance sm:text-4xl">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-on-surface-variant text-pretty">
                {description}
              </p>
            </header>

            {children}

            {footer ? <div className="border-t border-border-subtle pt-5">{footer}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Suspense fallback for the auth pages while useSearchParams resolves. */
export const AuthPageFallback: React.FC = () => (
  <div className="flex-grow bg-background" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading the sign-in form…</span>
    <div className="mx-auto grid w-full max-w-7xl min-h-[calc(100dvh-4rem)] grid-cols-1 lg:grid-cols-12">
      <div className="hidden bg-primary lg:col-span-5 lg:block xl:col-span-6" />
      <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:col-span-7 lg:px-12 xl:col-span-6">
        <div className="mx-auto flex w-full max-w-md flex-col gap-5">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="mt-4 h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  </div>
);
