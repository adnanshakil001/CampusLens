'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { m, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Award,
  Calendar,
  ChevronRight,
  GitCompare,
  Heart,
  MapPin,
  RefreshCw,
  Star,
} from 'lucide-react';
import {
  useCollege,
  useCollegeCourses,
  useCollegePlacements,
  useCollegeReviews,
} from '@/hooks/useCollege';
import { useSaveCollegeAction, useSavedColleges, useUnsaveCollegeAction } from '@/hooks/useUser';
import { Tabs } from '@/components/ui/Tabs';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SignInPrompt } from '@/components/auth/SignInPrompt';
import { CollegeOverview } from './CollegeOverview';
import { CollegeCourses } from './CollegeCourses';
import { CollegePlacements } from './CollegePlacements';
import { CollegeReviews } from './CollegeReviews';
import { formatFeesPerYear, formatLpa, getMonogram, parseRating } from '@/lib/format';
import { INTENT_PARAM_KEYS, parsePositiveInt, pathWithoutIntent, withIntent } from '@/lib/auth-intent';
import { DURATION, EASE_OUT } from '@/lib/motion';
import { buttonStyles } from '@/lib/button-styles';

export interface CollegeDetailClientProps {
  slug: string;
}

const TAB_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'courses', label: 'Courses & Fees' },
  { id: 'placements', label: 'Placements' },
  { id: 'reviews', label: 'Reviews' },
];

const VALID_TABS = new Set(TAB_ITEMS.map((tab) => tab.id));

function HeroBadge({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-on-primary/25 bg-on-primary/10 px-2.5 py-1 text-xs font-semibold leading-none text-on-primary">
      {icon}
      <span>{children}</span>
    </span>
  );
}

function PanelSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">Loading this section…</span>
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-4 w-full max-w-md" />
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}

function PanelError({
  label,
  onRetry,
  isFetching,
}: {
  label: string;
  onRetry: () => void;
  isFetching?: boolean;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-error/25 bg-error/10 p-5 sm:flex-row sm:items-center"
    >
      <div>
        <p className="font-display text-lg font-semibold text-on-surface">
          {label} could not be loaded
        </p>
        <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
          The API did not return this section. Retry without leaving the page.
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry} isLoading={isFetching}>
        <span>Retry</span>
      </Button>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex-grow bg-background" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading college details…</span>
      <div className="border-b border-border-subtle bg-primary">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-3 w-48 bg-on-primary/20" />
          <Skeleton className="h-12 w-full max-w-2xl bg-on-primary/20" />
          <Skeleton className="h-4 w-64 bg-on-primary/20" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px border-b border-border-subtle bg-border-subtle lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="bg-surface px-4 py-4">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2 h-5 w-24" />
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-11 w-full max-w-md" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-2xl lg:col-span-8" />
          <Skeleton className="h-64 rounded-2xl lg:col-span-4" />
        </div>
      </div>
    </div>
  );
}

export const CollegeDetailClient: React.FC<CollegeDetailClientProps> = ({ slug }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();

  const { data: session, status: sessionStatus } = useSession();
  const token = session?.user?.accessToken;

  const {
    data: college,
    isLoading,
    error,
    isFetching,
    refetch,
  } = useCollege(slug);
  const {
    data: courses,
    isLoading: isCoursesLoading,
    error: coursesError,
    isFetching: isCoursesFetching,
    refetch: refetchCourses,
  } = useCollegeCourses(slug);
  const {
    data: placements,
    isLoading: isPlacementsLoading,
    error: placementsError,
    isFetching: isPlacementsFetching,
    refetch: refetchPlacements,
  } = useCollegePlacements(slug);
  const {
    data: reviews = [],
    isLoading: isReviewsLoading,
    error: reviewsError,
    isFetching: isReviewsFetching,
    refetch: refetchReviews,
  } = useCollegeReviews(slug);

  const { data: savedColleges = [] } = useSavedColleges(token);
  const saveCollege = useSaveCollegeAction();
  const unsaveCollege = useUnsaveCollegeAction();

  const [savedOverride, setSavedOverride] = React.useState<boolean | null>(null);
  const [signInOpen, setSignInOpen] = React.useState(false);
  const [failedCoverUrl, setFailedCoverUrl] = React.useState<string | null>(null);
  const [failedLogoUrl, setFailedLogoUrl] = React.useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawTab = searchParams.get('tab') || 'overview';
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'overview';
  const intent = searchParams.get('intent');
  const intentTarget = parsePositiveInt(searchParams.get('target'));

  const savedOnServer = college
    ? savedColleges.some((item) => item.id === college.id)
    : false;
  const isSaved = savedOverride ?? savedOnServer;

  const stripIntent = React.useCallback(() => {
    const params = new URLSearchParams(paramsString);
    INTENT_PARAM_KEYS.forEach((key) => params.delete(key));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname || `/colleges/${slug}`, {
      scroll: false,
    });
  }, [paramsString, pathname, router, slug]);

  const handleTabChange = React.useCallback(
    (tabId: string) => {
      const params = new URLSearchParams(paramsString);
      if (tabId === 'overview') params.delete('tab');
      else params.set('tab', tabId);
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname || `/colleges/${slug}`, {
        scroll: false,
      });
    },
    [paramsString, pathname, router, slug]
  );

  // Resume a one-shot save intent exactly once, then strip the intent params.
  const handledSaveIntent = React.useRef(false);

  React.useEffect(() => {
    if (handledSaveIntent.current) return;
    const params = new URLSearchParams(paramsString);
    if (params.get('intent') !== 'save') return;
    const target = parsePositiveInt(params.get('target'));

    if (target === null) {
      handledSaveIntent.current = true;
      stripIntent();
      return;
    }
    if (!college) return;
    if (target !== college.id) {
      handledSaveIntent.current = true;
      stripIntent();
      return;
    }
    if (sessionStatus === 'loading' || !token) return;

    handledSaveIntent.current = true;
    saveCollege.mutate(
      { collegeId: college.id, token },
      {
        onSuccess: () => {
          setSavedOverride(true);
          toast.success('Saved to your shortlist');
        },
        onError: (mutationError) =>
          toast.error(mutationError.message || 'Could not save this college.'),
        onSettled: () => stripIntent(),
      }
    );
  }, [paramsString, college, sessionStatus, token, saveCollege, stripIntent]);

  // Invalid review intents are discarded; a valid one opens the composer below.
  React.useEffect(() => {
    if (intent !== 'review') return;
    if (intentTarget === null || (college && intentTarget !== college.id)) stripIntent();
  }, [intent, intentTarget, college, stripIntent]);

  const handleSaveToggle = React.useCallback(() => {
    if (!college) return;
    if (!token) {
      setSignInOpen(true);
      return;
    }
    if (saveCollege.isPending || unsaveCollege.isPending) return;

    const currentlySaved = isSaved;
    setSavedOverride(!currentlySaved);

    const onSuccess = () => {
      toast.success(currentlySaved ? 'Removed from shortlist' : 'Saved to shortlist');
    };
    const onError = (mutationError: Error) => {
      setSavedOverride(null);
      toast.error(mutationError.message || 'Could not update your shortlist. Try again.');
    };

    if (currentlySaved) {
      unsaveCollege.mutate({ collegeId: college.id, token }, { onSuccess, onError });
    } else {
      saveCollege.mutate({ collegeId: college.id, token }, { onSuccess, onError });
    }
  }, [college, token, isSaved, saveCollege, unsaveCollege]);

  const signInCallback = React.useMemo(() => {
    const base = pathWithoutIntent(
      pathname || `/colleges/${slug}`,
      new URLSearchParams(paramsString)
    );
    return withIntent(base, 'save', college ? { target: college.id } : undefined);
  }, [pathname, paramsString, college, slug]);

  if (isLoading) return <DetailSkeleton />;

  if (error || !college) {
    return (
      <div className="flex-grow bg-background">
        <h1 className="sr-only">College record could not be loaded</h1>
        <div className="mx-auto flex max-w-3xl flex-col px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            icon={<RefreshCw aria-hidden="true" size={22} />}
            title="This college record could not be loaded"
            description="The detail API did not return this slug. It may not exist in the directory, or the API may be offline right now."
            primaryAction={{
              label: isFetching ? 'Retrying…' : 'Retry',
              onClick: () => {
                void refetch();
              },
            }}
            secondaryAction={{ label: 'Back to directory', href: '/colleges' }}
          />
        </div>
      </div>
    );
  }

  const rating = parseRating(college.rating);
  const reviewCount = reviews.length;
  const avgCtc = formatLpa(
    college.avg_package ?? college.latestPlacement?.average_package
  );
  const monogram = getMonogram(college.name);
  const hasCover = Boolean(college.cover_url) && failedCoverUrl !== college.cover_url;
  const hasLogo = Boolean(college.logo_url) && failedLogoUrl !== college.logo_url;

  const facts = [
    { label: 'NIRF rank', value: college.ranking ? `#${college.ranking}` : 'Not listed' },
    { label: 'Annual tuition', value: formatFeesPerYear(college.fees) },
    { label: 'Average CTC', value: avgCtc },
    {
      label: 'Student rating',
      value: rating !== null ? `${rating.toFixed(1)} / 5` : 'Not listed',
    },
  ];

  const snapshotRows = [
    college.ranking ? { label: 'NIRF rank', value: `#${college.ranking}` } : null,
    college.fees > 0 ? { label: 'Annual tuition', value: formatFeesPerYear(college.fees) } : null,
    avgCtc !== 'Not listed' ? { label: 'Average CTC', value: avgCtc } : null,
    rating !== null ? { label: 'Student rating', value: `${rating.toFixed(1)} / 5` } : null,
    college.established ? { label: 'Established', value: String(college.established) } : null,
  ].filter((row): row is { label: string; value: string } => row !== null);

  return (
    <div className="flex min-h-dvh flex-grow flex-col bg-background text-on-surface antialiased">
      <section className="relative isolate overflow-hidden border-b border-border-subtle bg-primary text-on-primary">
        {hasCover ? (
          <Image
            src={college.cover_url as string}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-30"
            onError={() => setFailedCoverUrl(college.cover_url as string)}
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(105deg,var(--primary)_30%,color-mix(in_srgb,var(--primary)_82%,transparent)_60%,color-mix(in_srgb,var(--primary)_45%,transparent))]"
        />

        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-7 sm:px-6 lg:px-8 lg:pb-14 lg:pt-9">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-on-primary/80">
              <li>
                <Link href="/" className="rounded-sm underline-offset-4 hover:text-on-primary hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={12} />
              </li>
              <li>
                <Link href="/colleges" className="rounded-sm underline-offset-4 hover:text-on-primary hover:underline">
                  Directory
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={12} />
              </li>
              <li aria-current="page" className="max-w-[220px] truncate text-on-primary">
                {college.name}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col gap-5 md:flex-row md:items-end md:gap-6">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-on-primary/20 bg-surface p-2 text-on-surface shadow-[var(--shadow-lift)] md:h-24 md:w-24">
              {hasLogo ? (
                <Image
                  src={college.logo_url as string}
                  alt=""
                  width={96}
                  height={96}
                  className="h-full w-full rounded-xl object-contain"
                  onError={() => setFailedLogoUrl(college.logo_url as string)}
                />
              ) : (
                <span className="font-display text-2xl font-semibold tracking-tight text-outline">
                  {monogram}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {college.ranking ? (
                  <HeroBadge icon={<Award aria-hidden="true" size={12} />}>
                    NIRF #{college.ranking}
                  </HeroBadge>
                ) : null}
                {college.type ? <HeroBadge>{college.type}</HeroBadge> : null}
                {college.established ? (
                  <HeroBadge icon={<Calendar aria-hidden="true" size={12} />}>
                    Est. {college.established}
                  </HeroBadge>
                ) : null}
              </div>

              <h1 className="mt-3 break-words font-display text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.04] tracking-tight text-on-primary text-balance [overflow-wrap:anywhere]">
                {college.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-on-primary/85">
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <MapPin aria-hidden="true" size={14} className="shrink-0" />
                  <span className="truncate">{college.location || 'Location not listed'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Star aria-hidden="true" size={14} className="fill-current" />
                  <span>
                    {rating !== null ? rating.toFixed(1) : 'Not listed'}
                    {reviewCount > 0
                      ? ` (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`
                      : ' (no reviews yet)'}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-border-subtle bg-surface">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-border-subtle lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="bg-surface px-4 py-4 sm:px-6">
              <dt className="font-mono text-xs uppercase tracking-[0.08em] text-outline">
                {fact.label}
              </dt>
              <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-on-surface sm:text-lg">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="sticky top-16 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Tabs
            tabs={TAB_ITEMS}
            activeTab={activeTab}
            onChange={handleTabChange}
            className="border-b-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-surface to-transparent sm:hidden"
          />
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl flex-grow px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <section
            role="tabpanel"
            id={`tabpanel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            className="min-w-0 lg:col-span-8"
          >
            <m.div
              key={activeTab}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.micro, ease: EASE_OUT }}
              className="flex flex-col gap-8"
            >
              {activeTab === 'overview' ? <CollegeOverview college={college} /> : null}

              {activeTab === 'courses' ? (
                isCoursesLoading ? (
                  <PanelSkeleton />
                ) : coursesError || !courses ? (
                  <PanelError
                    label="Courses"
                    onRetry={() => {
                      void refetchCourses();
                    }}
                    isFetching={isCoursesFetching}
                  />
                ) : (
                  <CollegeCourses courses={courses} />
                )
              ) : null}

              {activeTab === 'placements' ? (
                isPlacementsLoading ? (
                  <PanelSkeleton />
                ) : placementsError || !placements ? (
                  <PanelError
                    label="Placements"
                    onRetry={() => {
                      void refetchPlacements();
                    }}
                    isFetching={isPlacementsFetching}
                  />
                ) : (
                  <CollegePlacements placements={placements} />
                )
              ) : null}

              {activeTab === 'reviews' ? (
                isReviewsLoading ? (
                  <PanelSkeleton />
                ) : reviewsError ? (
                  <PanelError
                    label="Reviews"
                    onRetry={() => {
                      void refetchReviews();
                    }}
                    isFetching={isReviewsFetching}
                  />
                ) : (
                  <CollegeReviews reviews={reviews} collegeSlug={slug} />
                )
              ) : null}
            </m.div>
          </section>

          <aside aria-label="Decision snapshot" className="lg:col-span-4">
            <div className="flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-40">
              <div className="flex flex-col gap-1 border-b border-border-subtle pb-4">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
                  Decision snapshot
                </p>
                <h2 className="break-words font-display text-xl font-semibold leading-snug tracking-tight text-on-surface [overflow-wrap:anywhere]">
                  {college.name}
                </h2>
              </div>

              {snapshotRows.length > 0 ? (
                <dl className="flex flex-col divide-y divide-border-subtle">
                  {snapshotRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-baseline justify-between gap-3 py-2.5"
                    >
                      <dt className="text-sm text-on-surface-variant">{row.label}</dt>
                      <dd className="text-right font-mono text-sm font-semibold tabular-nums text-on-surface">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  No ranked fields are recorded for this college yet.
                </p>
              )}

              <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-4">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={handleSaveToggle}
                  aria-pressed={isSaved}
                  isLoading={saveCollege.isPending || unsaveCollege.isPending}
                >
                  <Heart
                    aria-hidden="true"
                    size={16}
                    className={isSaved ? 'fill-current' : undefined}
                  />
                  <span>{isSaved ? 'Saved to shortlist' : 'Save to shortlist'}</span>
                </Button>

                <Link
                  href={`/compare?ids=${college.id}`}
                  className={buttonStyles({
                    variant: 'outline',
                    size: 'md',
                    className: 'w-full',
                  })}
                >
                  <GitCompare aria-hidden="true" size={16} />
                  <span>Compare this college</span>
                  <ChevronRight aria-hidden="true" size={15} />
                </Link>
              </div>

              <p className="text-xs leading-relaxed text-outline">
                No account is needed to compare. Sign in only to keep a shortlist across devices.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <SignInPrompt
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        title="Sign in to save this college"
        description={`Save ${college.name} to your shortlist and pick it up from your dashboard on any device.`}
        callbackUrl={signInCallback}
      />
    </div>
  );
};
