import * as React from 'react';
import { cn } from '@/lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'rect' | 'circle';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = 'rect',
  ...props
}) => {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative overflow-hidden bg-surface-muted',
        {
          'h-4 w-full rounded-md': variant === 'text',
          'rounded-xl': variant === 'rect',
          'rounded-full': variant === 'circle',
        },
        className
      )}
      {...props}
    >
      <span className="skeleton-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-foreground/10 to-transparent" />
    </div>
  );
};
