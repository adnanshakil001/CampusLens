import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-xl border cursor-pointer select-none ' +
  'transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[var(--ease-out)] ' +
  'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 disabled:active:scale-100';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary border-primary shadow-[var(--shadow-card)] hover:bg-primary-container hover:border-primary-container',
  secondary:
    'bg-secondary text-on-secondary border-secondary shadow-[var(--shadow-card)] hover:bg-secondary-container hover:border-secondary-container',
  outline:
    'bg-surface text-on-surface border-border-subtle hover:bg-surface-muted hover:border-outline',
  ghost:
    'bg-transparent text-on-surface-variant border-transparent hover:bg-surface-muted hover:text-on-surface',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-xs',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export function buttonStyles(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}): string {
  const { variant = 'primary', size = 'md', className } = options ?? {};
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}
