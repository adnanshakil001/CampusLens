'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';

const POPULAR_QUERIES = ['IIT Bombay', 'BITS Pilani', 'NIT Trichy', 'IIIT Hyderabad'];

export const HeroSearch: React.FC = () => {
  const router = useRouter();
  const [query, setQuery] = React.useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/colleges?search=${encodeURIComponent(trimmed)}` : '/colleges');
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="hero-college-search" className="text-sm font-semibold text-on-surface-variant">
          Search colleges
        </label>
        <div className="flex items-center rounded-xl border border-border-subtle bg-surface p-1 transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] focus-within:border-primary hover:border-outline">
          <Search aria-hidden="true" size={18} className="ml-3 shrink-0 text-outline" />
          <input
            id="hero-college-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="College, city, or exam (e.g. IIT Bombay)"
            autoComplete="off"
            className="h-10 min-w-0 flex-1 bg-transparent px-3 text-base font-medium text-on-surface outline-none placeholder:font-normal placeholder:text-outline sm:text-sm"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-primary-container active:scale-[0.97]"
          >
            <span>Find colleges</span>
            <ArrowRight aria-hidden="true" size={15} />
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium text-outline">Popular searches:</span>
        {POPULAR_QUERIES.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => router.push(`/colleges?search=${encodeURIComponent(tag)}`)}
            className="cursor-pointer rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-medium text-on-surface-variant transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-surface-muted hover:text-on-surface active:scale-[0.97]"
          >
            {tag}
          </button>
        ))}
      </div>

      <p className="text-xs leading-relaxed text-on-surface-variant">
        Filter the directory by state, institution type, annual fees and minimum rating, then
        compare up to three colleges side by side.
      </p>
    </div>
  );
};
