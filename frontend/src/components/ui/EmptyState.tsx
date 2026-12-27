import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { buttonStyles } from '@/lib/button-styles';
import { cn } from '@/lib/cn';

export interface EmptyStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
}) => {
  return (
    <div
      className={cn(
        'mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] sm:p-10',
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-4">
        {icon && (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text">
            {icon}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h2 className="break-words font-display text-2xl font-semibold tracking-tight text-on-surface [overflow-wrap:anywhere]">
            {title}
          </h2>
          <p className="break-words text-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
            {description}
          </p>
        </div>
      </div>

      {(primaryAction || secondaryAction) && (
        <div className="flex w-full flex-col items-stretch justify-start gap-3 sm:w-auto sm:flex-row sm:items-center">
          {primaryAction &&
            (primaryAction.href ? (
              <Link href={primaryAction.href} className={buttonStyles({ variant: 'primary' })}>
                <span>{primaryAction.label}</span>
                <ArrowRight aria-hidden="true" size={15} />
              </Link>
            ) : (
              <Button variant="primary" onClick={primaryAction.onClick}>
                <span>{primaryAction.label}</span>
                <ArrowRight aria-hidden="true" size={15} />
              </Button>
            ))}

          {secondaryAction &&
            (secondaryAction.href ? (
              <Link href={secondaryAction.href} className={buttonStyles({ variant: 'outline' })}>
                {secondaryAction.label}
              </Link>
            ) : (
              <Button variant="outline" onClick={secondaryAction.onClick}>
                {secondaryAction.label}
              </Button>
            ))}
        </div>
      )}
    </div>
  );
};
