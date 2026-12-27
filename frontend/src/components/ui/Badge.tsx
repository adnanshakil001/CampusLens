import * as React from 'react';
import { cn } from '@/lib/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'info' | 'muted';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'muted',
  children,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold leading-none',
        {
          'bg-primary/10 text-primary-text': variant === 'primary',
          'bg-secondary/10 text-secondary-text': variant === 'secondary',
          'bg-status-success/10 text-status-success': variant === 'success',
          'bg-status-info/10 text-status-info': variant === 'info',
          'border border-border-subtle bg-surface-muted text-on-surface-variant': variant === 'muted',
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
