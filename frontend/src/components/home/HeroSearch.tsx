'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';

const POPULAR_QUERIES = ['IIT Bombay', 'BITS Pilani', 'NIT Trichy', 'IIIT Hyderabad'];

export const HeroSearch: React.FC = () => {
  const router = useRouter();
  const [query, setQuery] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/colleges?search=${encodeURIComponent(trimmed)}` : '/colleges');
  };

  return (
    <div className="w-full max-w-xl flex flex-col gap-3">
      <form
        onSubmit={handleSubmit}
        className="flex items-center bg-surface rounded-2xl border border-border-subtle p-1.5 shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-[border-color,box-shadow] duration-150"
      >
        <Search size={18} className="ml-3 text-outline shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search college, city, or exam (e.g. IIT Bombay)..."
          aria-label="Search college, city, or exam"
          className="flex-grow min-w-0 px-3 py-2 bg-transparent text-sm font-medium text-on-surface placeholder:text-outline outline-none"
        />
        <button
          type="submit"
          className="shrink-0 h-10 px-4 rounded-xl bg-secondary hover:bg-secondary-container text-white text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
        >
          <span>Search</span>
          <ArrowRight size={14} />
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-outline font-medium">Popular:</span>
        {POPULAR_QUERIES.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => router.push(`/colleges?search=${encodeURIComponent(tag)}`)}
            className="px-2.5 py-1 rounded-lg bg-surface hover:bg-surface-muted text-on-surface-variant hover:text-on-surface font-medium border border-border-subtle transition-colors duration-150 active:scale-[0.97] cursor-pointer"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
};
