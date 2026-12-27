'use client';

import * as React from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { EASE_OUT } from '@/lib/motion';
import { formatLpa, formatTuitionLakh } from '@/lib/format';

export interface CompareRoiBarsProps {
  /** 4-year tuition total (INR) */
  fourYearCost: number | null;
  /** Latest average CTC (LPA) */
  averageCtc: number | null;
  /** Shared row scale so bars are comparable across colleges */
  maxValue: number;
  className?: string;
}

function widthPercent(value: number | null, maxValue: number): number {
  if (value === null || value <= 0 || maxValue <= 0) return 0;
  const pct = (value / maxValue) * 100;
  return Math.max(4, Math.min(100, pct));
}

const RoiBar: React.FC<{
  percent: number;
  toneClassName: string;
  delay: number;
}> = ({ percent, toneClassName, delay }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
    >
      {percent > 0 ? (
        prefersReducedMotion ? (
          <div
            className={cn('h-full rounded-full', toneClassName)}
            style={{ width: `${percent}%` }}
          />
        ) : (
          <m.div
            className={cn('h-full origin-left rounded-full', toneClassName)}
            style={{ width: `${percent}%` }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.5, ease: EASE_OUT, delay }}
          />
        )
      ) : null}
    </div>
  );
};

/**
 * Hand-built paired bars: 4-year tuition against latest average CTC.
 * Labels are visible text; bars are decorative and hidden from assistive tech.
 */
export const CompareRoiBars: React.FC<CompareRoiBarsProps> = ({
  fourYearCost,
  averageCtc,
  maxValue,
  className,
}) => {
  const hasAny = (fourYearCost !== null && fourYearCost > 0) || (averageCtc !== null && averageCtc > 0);

  if (!hasAny) {
    return <span className="font-sans text-xs text-outline">Not listed</span>;
  }

  const costWidth = widthPercent(fourYearCost, maxValue);
  const ctcWidth = widthPercent(averageCtc, maxValue);

  return (
    <div className={cn('flex min-w-[168px] flex-col gap-2.5', className)}>
      <div>
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="font-sans font-medium text-on-surface-variant">4-yr tuition</span>
          <span className="font-mono font-semibold tabular-nums text-on-surface">
            {formatTuitionLakh(fourYearCost)}
          </span>
        </div>
        <RoiBar percent={costWidth} toneClassName="bg-secondary" delay={0} />
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="font-sans font-medium text-on-surface-variant">Avg CTC</span>
          <span className="font-mono font-semibold tabular-nums text-on-surface">
            {formatLpa(averageCtc)}
          </span>
        </div>
        <RoiBar percent={ctcWidth} toneClassName="bg-status-success" delay={0.06} />
      </div>
    </div>
  );
};
