'use client';

import * as React from 'react';
import { Check, Landmark, Search, X } from 'lucide-react';
import { useColleges, type College } from '@/hooks/useColleges';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { getMonogram } from '@/lib/format';
import { cn } from '@/lib/cn';

export interface ComparePickerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedIds: number[];
  selectedColleges: Array<Pick<College, 'id' | 'name'>>;
  onAdd: (college: College) => void;
  onRemove: (id: number) => void;
  /** Server-fetched rows used as the first page while the search is empty. */
  initialDirectory?: College[];
}

const MAX_COMPARE = 3;

/**
 * Comparison picker backed by the real directory feed. Options come from
 * GET /colleges with the existing limit/search params; selection caps at 3.
 */
export const ComparePicker: React.FC<ComparePickerProps> = ({
  isOpen,
  onClose,
  selectedIds,
  selectedColleges,
  onAdd,
  onRemove,
  initialDirectory,
}) => {
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const {
    data: options = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useColleges(
    { limit: 12, search: debouncedSearch || undefined },
    debouncedSearch ? undefined : initialDirectory
  );

  const isFull = selectedIds.length >= MAX_COMPARE;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add colleges to compare">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm leading-relaxed text-on-surface-variant">
            Pick up to {MAX_COMPARE} colleges from the directory.
          </p>
          <span className="font-mono text-xs tabular-nums text-outline">
            {selectedIds.length} of {MAX_COMPARE} selected
          </span>
        </div>

        {selectedColleges.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5" aria-label="Selected colleges">
            {selectedColleges.map((college) => (
              <li key={college.id}>
                <span className="inline-flex max-w-[240px] items-center gap-1.5 rounded-full border border-border-subtle bg-surface-muted py-1 pl-2.5 pr-1 text-xs font-medium text-on-surface">
                  <span className="truncate">{college.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${college.name} from selection`}
                    onClick={() => onRemove(college.id)}
                    className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface hover:text-on-surface"
                  >
                    <X aria-hidden="true" size={12} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="relative">
          <Search
            aria-hidden="true"
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-outline"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search college name, city, or state…"
            aria-label="Search colleges to compare"
            className="h-11 w-full rounded-xl border border-border-subtle bg-surface pl-10 pr-10 text-base text-on-surface transition-[border-color] duration-150 ease-[var(--ease-out)] placeholder:text-outline hover:border-outline focus:border-primary sm:text-sm"
          />
          {search ? (
            <button
              type="button"
              aria-label="Clear picker search"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface-muted hover:text-on-surface"
            >
              <X aria-hidden="true" size={14} />
            </button>
          ) : null}
        </div>

        <p className="text-xs leading-relaxed text-outline">
          {isFull
            ? 'The comparison is full. Remove a college to add another.'
            : 'Selected colleges are disabled in the list below.'}
        </p>

        <div className="custom-scrollbar flex max-h-[340px] flex-col gap-2 overflow-y-auto pr-1">
          {isLoading ? (
            <div aria-busy="true" aria-live="polite" className="flex flex-col gap-2">
              <span className="sr-only">Loading colleges…</span>
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface p-3"
                >
                  <Skeleton className="h-10 w-10 shrink-0" />
                  <div className="flex w-full flex-col gap-2">
                    <Skeleton variant="text" className="h-4 w-3/4" />
                    <Skeleton variant="text" className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-xl border border-error/25 bg-error/10 p-4"
            >
              <p className="text-sm leading-relaxed text-on-surface">
                The directory feed did not respond, so options could not be loaded.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void refetch();
                }}
                isLoading={isFetching}
              >
                <span>Retry</span>
              </Button>
            </div>
          ) : options.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-surface px-5 py-10 text-center">
              <Landmark aria-hidden="true" size={22} className="text-outline" />
              <p className="font-display text-lg font-semibold text-on-surface">
                No colleges match {debouncedSearch ? `“${debouncedSearch}”` : 'the directory'}
              </p>
              <p className="max-w-xs text-sm leading-relaxed text-on-surface-variant">
                Try a shorter name, a city, or clear the search to see the first page of the
                directory.
              </p>
              {debouncedSearch ? (
                <Button variant="outline" size="sm" onClick={() => setSearch('')}>
                  Clear search
                </Button>
              ) : null}
            </div>
          ) : (
            options.map((college) => {
              const isSelected = selectedIds.includes(college.id);
              const isDisabled = isSelected || isFull;
              return (
                <button
                  key={college.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onAdd(college)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-[border-color,background-color] duration-150 ease-[var(--ease-out)]',
                    isDisabled
                      ? 'cursor-not-allowed border-border-subtle bg-surface-muted/50 opacity-70'
                      : 'cursor-pointer border-border-subtle bg-surface hover:border-outline hover:bg-surface-muted/60'
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface font-mono text-xs font-semibold text-outline"
                    >
                      {getMonogram(college.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-on-surface">
                        {college.name}
                      </span>
                      <span className="block truncate font-mono text-xs tabular-nums text-outline">
                        {college.location || 'Location not listed'} · NIRF{' '}
                        {college.ranking ? `#${college.ranking}` : 'Not listed'}
                      </span>
                    </span>
                  </span>

                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold',
                      isSelected
                        ? 'bg-status-success/10 text-status-success'
                        : isFull
                          ? 'bg-surface-muted text-outline'
                          : 'bg-primary/10 text-primary-text'
                    )}
                  >
                    {isSelected ? <Check aria-hidden="true" size={12} /> : null}
                    <span>{isSelected ? 'Added' : isFull ? 'Max 3' : 'Add'}</span>
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <p className="text-xs leading-relaxed text-outline">
            Selection updates the comparison behind this dialog.
          </p>
          <Button variant="outline" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
};
