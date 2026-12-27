'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface VoteRailProps {
  score: number;
  upLabel: string;
  downLabel: string;
  onUp: () => void;
  onDown: () => void;
  upPressed?: boolean;
  downPressed?: boolean;
  disabled?: boolean;
  className?: string;
}

const BUTTON_BASE =
  'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-[color,background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-90 disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Horizontal vote controls on mobile, vertical rail from sm+. The score is a
 * polite live region; pressed state reflects votes cast this session.
 */
export const VoteRail: React.FC<VoteRailProps> = ({
  score,
  upLabel,
  downLabel,
  onUp,
  onDown,
  upPressed = false,
  downPressed = false,
  disabled = false,
  className,
}) => {
  const safeScore = Number.isFinite(score) ? score : 0;

  return (
    <div
      className={cn(
        'flex shrink-0 flex-row items-center gap-1 rounded-xl border border-border-subtle bg-surface-muted px-1.5 py-1 sm:flex-col sm:py-2',
        className
      )}
    >
      <button
        type="button"
        aria-label={upLabel}
        aria-pressed={upPressed}
        disabled={disabled}
        onClick={onUp}
        className={cn(
          BUTTON_BASE,
          upPressed
            ? 'bg-surface text-primary-text shadow-[var(--shadow-card)]'
            : 'text-outline hover:bg-surface hover:text-primary-text'
        )}
      >
        <ChevronUp aria-hidden="true" size={18} />
      </button>

      <span
        aria-live="polite"
        className="min-w-8 text-center font-mono text-sm font-semibold leading-none tabular-nums text-on-surface"
      >
        {safeScore}
      </span>

      <button
        type="button"
        aria-label={downLabel}
        aria-pressed={downPressed}
        disabled={disabled}
        onClick={onDown}
        className={cn(
          BUTTON_BASE,
          downPressed
            ? 'bg-surface text-error shadow-[var(--shadow-card)]'
            : 'text-outline hover:bg-surface hover:text-error'
        )}
      >
        <ChevronDown aria-hidden="true" size={18} />
      </button>
    </div>
  );
};
