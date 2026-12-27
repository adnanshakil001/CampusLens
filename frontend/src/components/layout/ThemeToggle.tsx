'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Toggles between light and dark themes. Renders a stable-size placeholder
 * until mounted so hydration and theme detection never shift the header layout.
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-on-surface-variant',
          className
        )}
      >
        <Sun size={17} />
      </span>
    );
  }

  const isDark = resolvedTheme === 'dark';
  const currentLabel = isDark ? 'Dark' : 'Light';
  const next = isDark ? 'light' : 'dark';
  const Icon = isDark ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${currentLabel}. Switch to ${next} theme.`}
      title={`Theme: ${currentLabel} (click for ${next})`}
      className={cn(
        'inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface text-on-surface-variant transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-surface-muted hover:text-on-surface active:scale-[0.97]',
        className
      )}
    >
      <Icon size={17} />
    </button>
  );
};
