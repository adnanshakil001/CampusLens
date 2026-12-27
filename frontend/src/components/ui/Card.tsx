import * as React from 'react';
import { cn } from '@/lib/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, hoverable = true, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'bg-surface border border-border-subtle rounded-2xl p-5 overflow-hidden shadow-[var(--shadow-card)] transition-[transform,border-color] duration-200 ease-[var(--ease-out)]',
          {
            'hover:border-outline hover:-translate-y-0.5': hoverable,
          },
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = 'Card';
