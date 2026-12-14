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

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
}) => {
  return (
    <div
      role="tablist"
      className={cn('border-b border-border-subtle flex gap-6 overflow-x-auto custom-scrollbar', className)}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative pb-3 text-sm font-semibold whitespace-nowrap transition-[color,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer select-none focus:outline-none focus-visible:text-primary',
              isActive
                ? 'text-secondary'
                : 'text-on-surface-variant hover:text-on-surface'
            )}
          >
            <span>{tab.label}</span>
            {isActive && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-secondary rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );
};
