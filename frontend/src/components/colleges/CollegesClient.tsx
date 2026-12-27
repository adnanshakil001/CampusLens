'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FilterX, Loader2, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { toast } from 'sonner';
import { useColleges, type College, type CollegeFilters as FilterType } from '@/hooks/useColleges';
import { useSaveCollegeAction, useSavedColleges, useUnsaveCollegeAction } from '@/hooks/useUser';
import { CollegeSearch } from '@/components/colleges/CollegeSearch';
import { CollegeFilters } from '@/components/colleges/CollegeFilters';
import { CollegeGrid } from '@/components/colleges/CollegeGrid';
import { CompareDock } from '@/components/colleges/CompareDock';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  INTENT_PARAM_KEYS,
  parsePositiveInt,
  pathWithoutIntent,
  withIntent,
} from '@/lib/auth-intent';
import { pushUrl, replaceUrl } from '@/lib/url-history';
import { cn } from '@/lib/cn';

const Sheet = dynamic(
  () => import('@/components/ui/Sheet').then((mod) => mod.Sheet),
  { ssr: false }
);
const SignInPrompt = dynamic(
  () => import('@/components/auth/SignInPrompt').then((mod) => mod.SignInPrompt),
  { ssr: false }
);

interface CollegesClientProps {
  initialColleges?: College[];
}

interface ActiveChip {
  key: keyof FilterType;
  label: string;
}

function parsePositiveNumber(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function getActiveChips(filters: FilterType): ActiveChip[] {
  const chips: ActiveChip[] = [];
  if (filters.search) chips.push({ key: 'search', label: `“${filters.search}”` });
  if (filters.type) chips.push({ key: 'type', label: filters.type });
  if (filters.state) chips.push({ key: 'state', label: filters.state });
  if (filters.minRating) chips.push({ key: 'minRating', label: `${filters.minRating}+ rating` });
  if (filters.minFees) {
    chips.push({ key: 'minFees', label: `Min ₹${(filters.minFees / 100000).toFixed(1)}L` });
  }
  if (filters.maxFees) {
    chips.push({ key: 'maxFees', label: `Max ₹${(filters.maxFees / 100000).toFixed(1)}L` });
  }
  if (filters.exam) chips.push({ key: 'exam', label: filters.exam });
  if (filters.rank) chips.push({ key: 'rank', label: `Rank ${filters.rank}` });
  return chips;
}

function countRailFilters(filters: FilterType): number {
  return getActiveChips({ ...filters, search: undefined }).length;
}

function DirectoryCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[var(--shadow-card)]"
    >
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <Skeleton className="h-11 w-11 shrink-0" />
          <div className="flex w-full flex-col gap-2">
            <Skeleton variant="text" className="h-3 w-24" />
            <Skeleton variant="text" className="h-4 w-4/5" />
          </div>
        </div>
        <Skeleton variant="text" className="h-3 w-2/3" />
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border-subtle bg-border-subtle">
          <Skeleton className="h-16 w-full rounded-none" />
          <Skeleton className="h-16 w-full rounded-none" />
        </div>
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}

function DirectorySkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading colleges from the directory…</span>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <DirectoryCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

/**
 * Directory client. All college rows come from GET /colleges (seeded by the
 * server page when available); there is no hardcoded fallback list. Saved
 * state is session-backed, and signed-out saves carry a one-shot intent that
 * resumes exactly once after authentication.
 */
export const CollegesClient: React.FC<CollegesClientProps> = ({ initialColleges }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data: session, status: sessionStatus } = useSession();
  const token = session?.user?.accessToken;

  const [compareColleges, setCompareColleges] = React.useState<College[]>([]);
  const [limit, setLimit] = React.useState(24);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [draftFilters, setDraftFilters] = React.useState<FilterType>({});
  const [signInTarget, setSignInTarget] = React.useState<College | null>(null);
  const [savedOverrides, setSavedOverrides] = React.useState<Record<number, boolean>>({});

  const { data: savedColleges = [] } = useSavedColleges(token);
  const saveCollege = useSaveCollegeAction();
  const unsaveCollege = useUnsaveCollegeAction();

  const savedIds = React.useMemo(
    () => savedColleges.map((college) => college.id),
    [savedColleges]
  );

  const filters = React.useMemo<FilterType>(
    () => ({
      search: searchParams.get('search') || undefined,
      state: searchParams.get('state') || undefined,
      type: searchParams.get('type') || undefined,
      minFees: parsePositiveNumber(searchParams.get('minFees')),
      maxFees: parsePositiveNumber(searchParams.get('maxFees')),
      minRating: parsePositiveNumber(searchParams.get('minRating')),
      exam: searchParams.get('exam') || undefined,
      rank: parsePositiveNumber(searchParams.get('rank')),
      limit,
    }),
    [searchParams, limit]
  );

  const activeChips = React.useMemo(() => getActiveChips(filters), [filters]);
  const railFilterCount = React.useMemo(() => countRailFilters(filters), [filters]);
  const draftCount = React.useMemo(() => countRailFilters(draftFilters), [draftFilters]);
  const hasActiveFilters = activeChips.length > 0;

  const {
    data: apiColleges = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useColleges(filters, !hasActiveFilters && limit === 24 ? initialColleges : undefined);

  const displayColleges = apiColleges;

  const effectiveSavedIds = React.useMemo(() => {
    const ids = new Set(savedIds);
    Object.entries(savedOverrides).forEach(([key, saved]) => {
      const id = Number(key);
      if (!Number.isSafeInteger(id)) return;
      if (saved) ids.add(id);
      else ids.delete(id);
    });
    return Array.from(ids);
  }, [savedIds, savedOverrides]);

  const updateUrlFilters = React.useCallback(
    (next: FilterType) => {
      const params = new URLSearchParams();
      Object.entries(next).forEach(([key, value]) => {
        if (key === 'limit') return;
        if (value === undefined || value === null || value === '') return;
        if (typeof value === 'number' && !Number.isFinite(value)) return;
        params.set(key, String(value));
      });
      // Keep a pending one-shot intent until it is consumed or stripped.
      INTENT_PARAM_KEYS.forEach((key) => {
        const value = searchParams.get(key);
        if (value && !params.has(key)) params.set(key, value);
      });
      const qs = params.toString();
      pushUrl(qs ? `/colleges?${qs}` : '/colleges');
    },
    [searchParams]
  );

  const handleClearFilters = React.useCallback(() => {
    setLimit(24);
    updateUrlFilters({});
  }, [updateUrlFilters]);

  const removeFilter = React.useCallback(
    (key: keyof FilterType) => {
      const next = { ...filters };
      delete next[key];
      updateUrlFilters(next);
    },
    [filters, updateUrlFilters]
  );

  const openFilterSheet = () => {
    setDraftFilters(filters);
    setSheetOpen(true);
  };

  const applyDraftFilters = () => {
    updateUrlFilters(draftFilters);
    setSheetOpen(false);
  };

  const handleCompareToggle = (id: number) => {
    if (compareColleges.some((college) => college.id === id)) {
      setCompareColleges((prev) => prev.filter((college) => college.id !== id));
      return;
    }
    if (compareColleges.length >= 3) {
      toast.error('You can compare up to 3 colleges side by side.');
      return;
    }
    const college = displayColleges.find((item) => item.id === id);
    if (college) setCompareColleges((prev) => [...prev, college]);
  };

  const handleSaveToggle = React.useCallback(
    (college: College) => {
      if (!token) {
        setSignInTarget(college);
        return;
      }
      if (saveCollege.isPending || unsaveCollege.isPending) return;

      const currentlySaved = savedOverrides[college.id] ?? savedIds.includes(college.id);
      setSavedOverrides((prev) => ({ ...prev, [college.id]: !currentlySaved }));

      const onSuccess = () => {
        toast.success(currentlySaved ? 'Removed from shortlist' : 'Saved to shortlist');
      };
      const onError = (error: Error) => {
        setSavedOverrides((prev) => {
          const next = { ...prev };
          delete next[college.id];
          return next;
        });
        toast.error(error.message || 'Could not update your shortlist. Try again.');
      };

      if (currentlySaved) {
        unsaveCollege.mutate({ collegeId: college.id, token }, { onSuccess, onError });
      } else {
        saveCollege.mutate({ collegeId: college.id, token }, { onSuccess, onError });
      }
    },
    [token, savedOverrides, savedIds, saveCollege, unsaveCollege]
  );

  // Resume a one-shot save intent exactly once, then strip the intent params.
  const handledIntent = React.useRef(false);
  const paramsString = searchParams.toString();

  React.useEffect(() => {
    if (handledIntent.current) return;
    const params = new URLSearchParams(paramsString);
    if (params.get('intent') !== 'save') return;

    const target = parsePositiveInt(params.get('target'));
    const cleanPath = pathWithoutIntent(pathname || '/colleges', params);

    if (target === null) {
      handledIntent.current = true;
      replaceUrl(cleanPath);
      return;
    }
    if (sessionStatus === 'loading' || !token) return;

    handledIntent.current = true;
    saveCollege.mutate(
      { collegeId: target, token },
      {
        onSuccess: () => toast.success('Saved to your shortlist'),
        onError: (error) => toast.error(error.message || 'Could not save that college.'),
        onSettled: () => replaceUrl(cleanPath),
      }
    );
  }, [paramsString, pathname, sessionStatus, token, saveCollege]);

  const signInCallback = React.useMemo(() => {
    const base = pathWithoutIntent(pathname || '/colleges', new URLSearchParams(paramsString));
    return withIntent(base, 'save', signInTarget ? { target: signInTarget.id } : undefined);
  }, [pathname, paramsString, signInTarget]);

  return (
    <div
      className={cn(
        'flex-grow bg-background text-on-surface',
        compareColleges.length > 0 && 'pb-32'
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <header className="flex flex-col gap-6 border-b border-border-subtle pb-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="flex flex-col gap-3 lg:col-span-7">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
                College directory · India
              </p>
              <h1 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-on-surface text-balance">
                Every college, on the record.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant text-pretty sm:text-base">
                Search the directory by name, city, state, tuition or rank. Every field comes from
                the stored record; a missing value reads “Not listed” instead of being guessed.
              </p>
            </div>

            <div className="flex flex-col gap-2 lg:col-span-5">
              <CollegeSearch
                value={filters.search || ''}
                onChange={(value) => updateUrlFilters({ ...filters, search: value || undefined })}
              />
              <p
                aria-live="polite"
                className="font-mono text-xs tabular-nums text-on-surface-variant"
              >
                {isLoading
                  ? 'Reading the directory…'
                  : `${displayColleges.length} ${displayColleges.length === 1 ? 'record' : 'records'} loaded from the feed`}
                {isFetching && !isLoading ? ' · updating' : ''}
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="hidden lg:col-span-3 lg:block">
            <CollegeFilters
              filters={filters}
              onChange={updateUrlFilters}
              onClear={handleClearFilters}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-5 lg:col-span-9">
            <h2 className="sr-only">College directory results</h2>
            <div className="flex flex-col gap-3 border-y border-border-subtle py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 font-mono text-xs tabular-nums text-on-surface-variant">
                <span>
                  {isLoading
                    ? 'Loading results…'
                    : `${displayColleges.length} ${displayColleges.length === 1 ? 'college' : 'colleges'}${hasActiveFilters ? ' matching' : ' listed'}`}
                </span>
                {isFetching && !isLoading ? (
                  <Loader2 aria-hidden="true" size={13} className="animate-spin text-outline" />
                ) : null}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={openFilterSheet}
                >
                  <SlidersHorizontal aria-hidden="true" size={14} />
                  <span>Filters{railFilterCount > 0 ? ` (${railFilterCount})` : ''}</span>
                </Button>
                {hasActiveFilters ? (
                  <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                    <X aria-hidden="true" size={14} />
                    <span>Clear all</span>
                  </Button>
                ) : null}
              </div>
            </div>

            {activeChips.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5 lg:hidden" aria-label="Active filters">
                {activeChips.map((chip) => (
                  <li key={chip.key}>
                    <button
                      type="button"
                      onClick={() => removeFilter(chip.key)}
                      aria-label={`Remove filter ${chip.label}`}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs font-medium text-on-surface transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-surface active:scale-95"
                    >
                      <span className="max-w-[180px] truncate">{chip.label}</span>
                      <X aria-hidden="true" size={12} className="text-on-surface-variant" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {isError && displayColleges.length > 0 ? (
              <div
                role="alert"
                className="flex flex-col items-start justify-between gap-3 rounded-xl border border-error/25 bg-error/10 px-4 py-3 sm:flex-row sm:items-center"
              >
                <p className="text-sm text-on-surface">
                  The feed did not refresh. Showing the last loaded rows.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void refetch();
                  }}
                  isLoading={isFetching}
                >
                  {!isFetching ? <RefreshCw aria-hidden="true" size={14} /> : null}
                  <span>Retry</span>
                </Button>
              </div>
            ) : null}

            {isLoading ? (
              <DirectorySkeleton />
            ) : isError && displayColleges.length === 0 ? (
              <EmptyState
                icon={<RefreshCw aria-hidden="true" size={22} />}
                title="The directory feed did not respond"
                description="College records could not be loaded from the API. Retry the feed, or check your rank while the directory reconnects."
                primaryAction={{
                  label: isFetching ? 'Retrying…' : 'Retry feed',
                  onClick: () => {
                    void refetch();
                  },
                }}
                secondaryAction={{ label: 'Check my rank', href: '/predictor' }}
              />
            ) : displayColleges.length === 0 ? (
              <EmptyState
                icon={<FilterX aria-hidden="true" size={22} />}
                title="No colleges match these filters"
                description="Nothing in the directory matches the current search and filters. Clear them to see the full list again."
                primaryAction={{ label: 'Clear filters', onClick: handleClearFilters }}
                secondaryAction={{ label: 'Browse all colleges', href: '/colleges' }}
              />
            ) : (
              <>
                <CollegeGrid
                  colleges={displayColleges}
                  compareIds={compareColleges.map((college) => college.id)}
                  onCompareToggle={handleCompareToggle}
                  savedIds={effectiveSavedIds}
                  onSaveToggle={(id) => {
                    const college = displayColleges.find((item) => item.id === id);
                    if (college) handleSaveToggle(college);
                  }}
                />

                {apiColleges.length >= limit && limit < 100 ? (
                  <div className="flex justify-center pt-2">
                    <Button
                      variant="outline"
                      onClick={() => setLimit((prev) => Math.min(prev + 24, 100))}
                    >
                      Load more colleges
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>

      {sheetOpen ? (
        <Sheet
          isOpen
          onClose={() => setSheetOpen(false)}
          title="Filter the directory"
          description="Adjust the filters, then apply them to the results."
        >
          <div className="[&>aside]:static [&>aside]:border-0 [&>aside]:bg-transparent [&>aside]:p-0 [&>aside]:shadow-none">
            <CollegeFilters
              filters={draftFilters}
              onChange={setDraftFilters}
              onClear={() => setDraftFilters({})}
            />
          </div>
          <div className="sticky bottom-0 -mx-5 -mb-5 mt-5 flex items-center gap-2 border-t border-border-subtle bg-surface px-5 py-4">
            <Button variant="outline" onClick={() => setDraftFilters({})} className="flex-1">
              Reset
            </Button>
            <Button variant="primary" onClick={applyDraftFilters} className="flex-1">
              Apply{draftCount > 0 ? ` (${draftCount})` : ''}
            </Button>
          </div>
        </Sheet>
      ) : null}

      {signInTarget ? (
        <SignInPrompt
          open
          onClose={() => setSignInTarget(null)}
          title="Sign in to save this college"
          description={`Save ${signInTarget.name} to your shortlist and pick it up from your dashboard on any device.`}
          callbackUrl={signInCallback}
        />
      ) : null}

      <CompareDock
        colleges={compareColleges}
        onRemove={handleCompareToggle}
        onClear={() => setCompareColleges([])}
      />
    </div>
  );
};
