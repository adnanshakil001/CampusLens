'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

export interface TabItem {
  id: string;
  label: string;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * Accessible horizontal tabs (roving tabindex, arrow/Home/End keys) with a
 * transform-animated active indicator. Panels use id={`tabpanel-${tab.id}`} and
 * aria-labelledby={`tab-${tab.id}`} in the consuming view.
 */
export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
}) => {
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);
  const focusableIndex = activeIndex >= 0 ? activeIndex : 0;

  const activateAt = (index: number) => {
    const next = tabs[index];
    if (!next) return;
    onChange(next.id);
    tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (tabs.length === 0) return;
    let nextIndex: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    activateAt(nextIndex);
  };

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={cn(
        'custom-scrollbar flex gap-6 overflow-x-auto overscroll-x-contain border-b border-border-subtle',
        className
      )}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={index === focusableIndex ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'relative flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap px-0.5 pb-3 pt-2 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out)]',
              isActive
                ? 'text-secondary-text'
                : 'text-on-surface-variant hover:text-on-surface'
            )}
          >
            <span>{tab.label}</span>
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-center rounded-full bg-secondary-text transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none',
                isActive ? 'scale-x-100' : 'scale-x-0'
              )}
            />
          </button>
        );
      })}
    </div>
  );
};
