'use client';

import * as React from 'react';
import { Tabs } from '@/components/ui/Tabs';
import { QuickRankCheck } from '@/components/home/QuickRankCheck';
import { HeroSearch } from '@/components/home/HeroSearch';

const PREVIEW_TABS = [
  { id: 'rank', label: 'Check my rank' },
  { id: 'search', label: 'Find a college' },
];

/**
 * Hero product preview with exactly two tabs: Check my rank (default) and
 * Find a college. Both panels stay mounted so switching tabs preserves what
 * the visitor typed. Server-rendered visible; no hidden LCP animation.
 */
export const HeroPreview: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState('rank');

  return (
    <div className="min-w-0 rounded-2xl border border-border-subtle bg-surface p-0 shadow-[var(--shadow-lift)]">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 pt-4">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
          Prospectus preview
        </p>
        <span className="text-xs font-medium text-on-surface-variant">No sign-in needed</span>
      </div>

      <div className="px-5 pt-2">
        <Tabs
          tabs={PREVIEW_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
          className="gap-6"
        />
      </div>

      <div
        id="tabpanel-rank"
        role="tabpanel"
        aria-labelledby="tab-rank"
        hidden={activeTab !== 'rank'}
        className="px-5 pb-5 pt-4"
      >
        <QuickRankCheck />
      </div>

      <div
        id="tabpanel-search"
        role="tabpanel"
        aria-labelledby="tab-search"
        hidden={activeTab !== 'search'}
        className="px-5 pb-5 pt-4"
      >
        <HeroSearch />
      </div>
    </div>
  );
};
