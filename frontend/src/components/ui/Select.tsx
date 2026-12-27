import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  label?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      options,
      label,
      error,
      id,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;
    const describedBy = [ariaDescribedBy, error ? errorId : null].filter(Boolean).join(' ') || undefined;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={selectId} className="text-sm font-semibold text-on-surface-variant">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : ariaInvalid}
            aria-describedby={describedBy}
            className={cn(
              'h-11 w-full cursor-pointer appearance-none rounded-xl border border-border-subtle bg-surface px-3.5 pr-10 text-base sm:text-sm text-on-surface',
              'transition-[border-color,background-color,color] duration-150 ease-[var(--ease-out)]',
              'hover:border-outline focus:border-primary',
              'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60',
              error && 'border-error hover:border-error focus:border-error',
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-on-surface-variant">
            <ChevronDown aria-hidden="true" size={16} />
          </div>
        </div>
        {error && (
          <span id={errorId} className="mt-0.5 text-xs font-medium text-error">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
