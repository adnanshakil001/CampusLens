'use client';

import * as React from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { EASE_OUT, VIEWPORT_REVEAL } from '@/lib/motion';

export interface GrowthBarProps {
  /** Percentage from 0 to 100 (already calculated from real data). */
  percent: number;
  tone?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  className?: string;
  trackClassName?: string;
  /** Optional accessible label; bars themselves stay decorative. */
  label?: string;
  delay?: number;
}

const TONE_CLASS: Record<NonNullable<GrowthBarProps['tone']>, string> = {
  primary: 'bg-primary-text',
  secondary: 'bg-secondary',
  success: 'bg-status-success',
  warning: 'bg-warning',
  error: 'bg-error',
};

/**
 * Hand-built single bar that grows with transform scaleX only (no layout
 * animation). Renders a static bar immediately under reduced motion.
 */
export const GrowthBar: React.FC<GrowthBarProps> = ({
  percent,
  tone = 'secondary',
  className,
  trackClassName,
  label,
  delay = 0,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const clamped = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 0;

  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-muted', trackClassName, className)}
    >
      {clamped > 0 ? (
        prefersReducedMotion ? (
          <div
            className={cn('h-full rounded-full', TONE_CLASS[tone])}
            style={{ width: `${clamped}%` }}
          />
        ) : (
          <m.div
            className={cn('h-full origin-left rounded-full', TONE_CLASS[tone])}
            style={{ width: `${clamped}%` }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.5, ease: EASE_OUT, delay }}
          />
        )
      ) : null}
    </div>
  );
};
