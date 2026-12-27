import * as React from 'react';
import { CheckCircle2, TrendingUp, Crosshair } from 'lucide-react';
import { cn } from '@/lib/cn';

export type PredictionChance = 'Safe' | 'Target' | 'Reach';

export interface ChanceBadgeProps {
  chance: PredictionChance | string;
  className?: string;
  showSuffix?: boolean;
}

const CHANCE_STYLES: Record<
  PredictionChance,
  { label: string; Icon: React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>; className: string }
> = {
  Safe: {
    label: 'Safe',
    Icon: CheckCircle2,
    className: 'border-status-success/25 bg-status-success/10 text-status-success',
  },
  Target: {
    label: 'Target',
    Icon: Crosshair,
    className: 'border-warning/25 bg-warning/10 text-warning',
  },
  Reach: {
    label: 'Reach',
    Icon: TrendingUp,
    className: 'border-error/25 bg-error/10 text-error',
  },
};

/**
 * Chance badge with locked status-token mapping:
 * Safe -> --status-success, Target -> --warning, Reach -> --error.
 * Always pairs icon + text label (never color-only).
 */
export const ChanceBadge: React.FC<ChanceBadgeProps> = ({
  chance,
  className,
  showSuffix = false,
}) => {
  const normalized = (['Safe', 'Target', 'Reach'] as const).includes(chance as PredictionChance)
    ? (chance as PredictionChance)
    : 'Reach';
  const config = CHANCE_STYLES[normalized];
  const Icon = config.Icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold leading-none',
        config.className,
        className
      )}
    >
      <Icon aria-hidden="true" size={13} />
      <span>
        {config.label}
        {showSuffix ? ' chance' : ''}
      </span>
    </span>
  );
};
