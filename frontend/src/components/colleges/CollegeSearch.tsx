'use client';

import * as React from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

interface CollegeSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const CollegeSearch: React.FC<CollegeSearchProps> = ({
  value,
  onChange,
  placeholder = 'Search by college name, city, state, or course…',
  className,
}) => {
  const [localValue, setLocalValue] = React.useState(value);
  const [prevValue, setPrevValue] = React.useState(value);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const onChangeRef = React.useRef(onChange);

  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  if (value !== prevValue) {
    setPrevValue(value);
    setLocalValue(value);
  }

  const isPending = localValue !== value;

  // Debounced search trigger (only fire when localValue differs from URL value)
  React.useEffect(() => {
    if (localValue === value) return;
    const timer = setTimeout(() => {
      onChangeRef.current(localValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [localValue, value]);

  // "/" focuses the search field when the visitor is not already typing.
  React.useEffect(() => {
    const isEditableTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable ||
        target.getAttribute('role') === 'combobox'
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClear = () => {
    setLocalValue('');
    onChange('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      inputRef.current?.blur();
    }
  };

  return (
    <div className={cn('relative z-30 w-full', className)}>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-outline"
        >
          <Search size={18} />
        </span>

        <label htmlFor="college-search-input" className="sr-only">
          Search colleges
        </label>
        <input
          ref={inputRef}
          id="college-search-input"
          type="search"
          value={localValue}
          onChange={(event) => setLocalValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          aria-busy={isPending || undefined}
          aria-describedby="college-search-hint"
          className="h-13 w-full rounded-2xl border border-border-subtle bg-surface pl-11 pr-24 text-base font-medium text-on-surface shadow-[var(--shadow-card)] transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out)] placeholder:font-normal placeholder:text-outline hover:border-outline focus:border-primary sm:text-base [&::-webkit-search-cancel-button]:hidden"
        />

        <div className="absolute inset-y-0 right-2.5 flex items-center gap-1.5">
          {isPending && (
            <span className="inline-flex items-center text-outline" aria-hidden="true">
              <Loader2 size={16} className="animate-spin" />
            </span>
          )}
          <span id="college-search-hint" className="sr-only">
            Results update automatically as you type.
          </span>

          {localValue ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={handleClear}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-on-surface-variant transition-[color,background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-muted hover:text-on-surface active:scale-95"
            >
              <X aria-hidden="true" size={17} />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="hidden h-7 min-w-7 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted px-2 font-mono text-xs font-medium text-outline sm:inline-flex"
            >
              /
            </kbd>
          )}
        </div>
      </div>

      {isPending && (
        <span role="status" aria-live="polite" className="sr-only">
          Updating results…
        </span>
      )}
    </div>
  );
};
