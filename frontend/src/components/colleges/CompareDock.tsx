'use client';

import * as React from 'react';
import Link from 'next/link';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ChevronRight, GitCompare, Trash2, X } from 'lucide-react';
import type { College } from '@/hooks/useColleges';
import { Button } from '@/components/ui/Button';
import { buttonStyles } from '@/lib/button-styles';
import { SPRING } from '@/lib/motion';

export interface CompareDockProps {
  colleges: College[];
  onRemove: (id: number) => void;
  onClear: () => void;
}

/**
 * Floating comparison tray for the directory. Slides in with a spring once a
 * college is selected, stays above the safe area, and caps the set at three.
 */
export const CompareDock: React.FC<CompareDockProps> = ({ colleges, onRemove, onClear }) => {
  const prefersReducedMotion = useReducedMotion();
  const ids = colleges.map((college) => college.id).join(',');

  return (
    <AnimatePresence>
      {colleges.length > 0 ? (
        <m.div
          key="compare-dock"
          initial={prefersReducedMotion ? false : { y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { y: 80, opacity: 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', ...SPRING }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-surface/95 shadow-[0_-10px_30px_rgba(10,16,30,0.12)] backdrop-blur"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-primary-text"
              >
                <GitCompare size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-on-surface">Comparison set</p>
                <p className="font-mono text-xs tabular-nums text-on-surface-variant">
                  {colleges.length} of 3 colleges selected
                </p>
              </div>
            </div>

            <ul className="custom-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto lg:mx-4 lg:flex-1">
              {colleges.map((college) => (
                <li key={college.id} className="shrink-0">
                  <span className="inline-flex max-w-[220px] items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-muted py-1 pl-2.5 pr-1 text-xs font-medium text-on-surface">
                    <span className="truncate">{college.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${college.name} from comparison`}
                      onClick={() => onRemove(college.id)}
                      className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface hover:text-on-surface"
                    >
                      <X aria-hidden="true" size={12} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onClear}>
                <Trash2 aria-hidden="true" size={14} />
                <span>Clear</span>
              </Button>
              <Link
                href={`/compare?ids=${ids}`}
                className={buttonStyles({ variant: 'primary', size: 'sm' })}
              >
                <span>Compare</span>
                <ChevronRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
};
