import * as React from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      error,
      label,
      id,
      type = 'text',
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const describedBy = [ariaDescribedBy, error ? errorId : null].filter(Boolean).join(' ') || undefined;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-semibold text-on-surface-variant">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          aria-invalid={error ? true : ariaInvalid}
          aria-describedby={describedBy}
          className={cn(
            'h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base sm:text-sm text-on-surface',
            'transition-[border-color,background-color,color] duration-150 ease-[var(--ease-out)]',
            'placeholder:text-outline hover:border-outline',
            'focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60',
            error && 'border-error hover:border-error focus:border-error',
            className
          )}
          {...props}
        />
        {error && (
          <span id={errorId} className="mt-0.5 text-xs font-medium text-error">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
