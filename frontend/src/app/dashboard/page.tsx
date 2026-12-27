'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import {
  ArrowRight,
  Calculator,
  GitCompare,
  GraduationCap,
  Heart,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import { useSavedColleges, useUnsaveCollegeAction } from '@/hooks/useUser';
import { CollegeCard } from '@/components/colleges/CollegeCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { buildAuthHref } from '@/lib/auth-redirect';
import { buttonStyles } from '@/lib/button-styles';
import { cn } from '@/lib/cn';

function DeskSkeleton() {
  return (
    <div className="min-h-[calc(100dvh-4rem)] flex-grow bg-background py-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your student desk…</span>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-48" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-80 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Student desk. Saved colleges come from the existing session-token hooks;
 * removal is disabled for the card being unsaved and keeps the toast states.
 */
export default function DashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const token = session?.user?.accessToken;

  const {
    data: savedColleges,
    isLoading,
    error,
    isFetching,
    refetch,
  } = useSavedColleges(token);
  const unsaveMutation = useUnsaveCollegeAction();

  React.useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace(buildAuthHref('/auth/login', '/dashboard'));
    }
  }, [status, router]);

  const handleUnsave = (id: number) => {
    if (!token || unsaveMutation.isPending) return;
    unsaveMutation.mutate(
      { collegeId: id, token },
      {
        onSuccess: () => toast('Removed from saved colleges'),
        onError: () => toast.error('Failed to remove college'),
      }
    );
  };

  if (status === 'loading') return <DeskSkeleton />;

  if (status === 'unauthenticated' || !session) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex-grow bg-background">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            icon={<UserRound aria-hidden="true" size={22} />}
            title="Sign in to open your desk"
            description="Your saved shortlist, rank predictor and comparison links live here once you sign in. You are being sent to the sign-in page."
            primaryAction={{ label: 'Sign in', href: buildAuthHref('/auth/login', '/dashboard') }}
            secondaryAction={{ label: 'Browse colleges', href: '/colleges' }}
          />
        </div>
      </div>
    );
  }

  const savedCount = savedColleges?.length ?? 0;
  const pendingId = unsaveMutation.isPending
    ? unsaveMutation.variables?.collegeId
    : undefined;
  const initial = session.user.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex-grow bg-background text-on-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section
          aria-labelledby="desk-heading"
          className="paper-grain relative isolate overflow-hidden rounded-2xl border border-primary bg-primary px-5 py-7 text-on-primary shadow-[var(--shadow-lift)] sm:px-8 sm:py-9"
        >
          <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 flex-col gap-5">
              <div className="flex min-w-0 items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-on-primary/20 bg-on-primary/10 font-display text-2xl font-semibold uppercase text-on-primary"
                >
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-on-primary/80">
                    Student desk
                  </p>
                  <h1
                    id="desk-heading"
                    className="mt-1 truncate font-display text-3xl font-semibold tracking-tight text-on-primary"
                  >
                    {session.user.name || 'Student'}
                  </h1>
                  <p className="mt-0.5 truncate text-sm text-on-primary/80">
                    {session.user.email}
                  </p>
                </div>
              </div>

              <div className="flex w-fit items-center gap-3 rounded-xl border border-on-primary/20 bg-on-primary/10 px-4 py-3">
                <Heart aria-hidden="true" size={18} className="text-on-primary" />
                <div>
                  <p className="font-mono text-2xl font-semibold leading-none tabular-nums text-on-primary">
                    {isLoading ? '…' : savedCount}
                  </p>
                  <p className="mt-1 text-xs text-on-primary/80">Saved colleges</p>
                </div>
              </div>
            </div>

            <div className="w-full max-w-sm rounded-2xl border border-border-subtle bg-surface p-2.5 shadow-[var(--shadow-card)]">
              <Link
                href="/colleges"
                className={buttonStyles({
                  variant: 'primary',
                  size: 'md',
                  className: 'w-full justify-center',
                })}
              >
                <GraduationCap aria-hidden="true" size={16} />
                <span>Browse directory</span>
                <ArrowRight aria-hidden="true" size={15} />
              </Link>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/predictor"
                  className={buttonStyles({
                    variant: 'outline',
                    size: 'sm',
                    className: 'justify-center',
                  })}
                >
                  <Calculator aria-hidden="true" size={14} />
                  <span>Predictor</span>
                </Link>
                <Link
                  href="/compare"
                  className={buttonStyles({
                    variant: 'outline',
                    size: 'sm',
                    className: 'justify-center',
                  })}
                >
                  <GitCompare aria-hidden="true" size={14} />
                  <span>Compare</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="saved-heading" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border-subtle pb-3">
            <h2
              id="saved-heading"
              className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl"
            >
              Saved colleges
            </h2>
            <span className="font-mono text-xs tabular-nums text-outline">
              {isLoading ? 'Reading the shortlist…' : `${savedCount} on the shortlist`}
            </span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-80 rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={<RefreshCw aria-hidden="true" size={22} />}
              title="Your shortlist could not be loaded"
              description="The saved-colleges feed did not respond for this session. Retry, or browse the directory while it reconnects."
              primaryAction={{
                label: isFetching ? 'Retrying…' : 'Retry',
                onClick: () => {
                  void refetch();
                },
              }}
              secondaryAction={{ label: 'Browse directory', href: '/colleges' }}
            />
          ) : savedCount === 0 ? (
            <EmptyState
              icon={<Heart aria-hidden="true" size={22} />}
              title="Nothing saved yet"
              description="Save colleges from the directory and they will collect here as a shortlist you can return to."
              primaryAction={{ label: 'Browse the directory', href: '/colleges' }}
              secondaryAction={{ label: 'Check your rank', href: '/predictor' }}
            />
          ) : (
            <ul className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedColleges?.map((college) => {
                const isPending = pendingId === college.id;
                return (
                  <li
                    key={college.id}
                    aria-busy={isPending || undefined}
                    className={cn('h-full min-w-0', isPending && 'pointer-events-none opacity-60')}
                  >
                    <CollegeCard
                      college={college}
                      isSaved
                      onSaveToggle={() => handleUnsave(college.id)}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
