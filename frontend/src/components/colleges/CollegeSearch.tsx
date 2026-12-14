'use client';

import * as React from 'react';
import { Search, TrendingUp, X, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';

interface CollegeSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const CollegeSearch: React.FC<CollegeSearchProps> = ({
  value,
  onChange,
  placeholder = 'Search by college name, city, state, or course...',
  className,
}) => {
  const [localValue, setLocalValue] = React.useState(value);
  const [prevValue, setPrevValue] = React.useState(value);
  const [isFocused, setIsFocused] = React.useState(false);
  const searchContainerRef = React.useRef<HTMLDivElement>(null);

  if (value !== prevValue) {
    setPrevValue(value);
    setLocalValue(value);
  }

  const autocompleteSuggestions = [
    { title: 'IIT Bombay', category: 'Top Engineering', query: 'IIT Bombay' },
    { title: 'BITS Pilani', category: 'Deemed University', query: 'BITS Pilani' },
    { title: 'NIT Trichy', category: 'Government NIT', query: 'NIT Trichy' },
    { title: 'Computer Science & Engineering', category: 'Popular Course', query: 'Computer Science' },
    { title: 'JEE Main Cutoff Ranks', category: 'Predictor Search', query: 'JEE Main' },
  ];

  // Debounced search trigger (only fire when localValue differs from URL value)
  React.useEffect(() => {
    if (localValue === value) return;
    const timer = setTimeout(() => {
      onChange(localValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [localValue, value, onChange]);

  // Close dropdown on outside click or Escape key
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectSuggestion = (query: string) => {
    setLocalValue(query);
    onChange(query);
    setIsFocused(false);
  };

  const handleClear = () => {
    setLocalValue('');
    onChange('');
  };

  return (
    <div ref={searchContainerRef} className="relative w-full z-30">
      
      {/* Search Input Box */}
      <div 
        className={cn(
          'relative w-full rounded-2xl border border-border-subtle bg-surface shadow-2xs transition-[border-color,box-shadow] duration-150 focus-within:ring-2 focus-within:ring-primary/15 focus-within:border-primary',
          isFocused && 'border-primary',
          className
        )}
      >
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline">
          <Search size={18} className={cn('transition-colors', isFocused && 'text-primary')} />
        </div>
        
        <input
          type="text"
          value={localValue}
          onFocus={() => setIsFocused(true)}
          onChange={(e) => setLocalValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Search colleges"
          className="w-full pl-11 pr-10 py-3 bg-transparent text-sm sm:text-base font-medium text-on-surface placeholder:text-outline outline-none border-none"
        />

        {localValue && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-on-surface transition-colors active:scale-95 cursor-pointer"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Quick Suggestions Dropdown (only shown when focused and input is empty so live results below stay unobstructed) */}
      {isFocused && !localValue.trim() && (
        <div 
          className="absolute top-full left-0 right-0 mt-2 bg-surface border border-border-subtle rounded-2xl shadow-lg p-2 z-50 animate-scale-in origin-top"
        >
          <div className="px-3 py-2 border-b border-border-subtle flex items-center justify-between text-[11px] font-semibold text-outline uppercase tracking-wider">
            <span>Quick Suggestions</span>
            <span>Press Esc to close</span>
          </div>

          <div className="py-1">
            {autocompleteSuggestions.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSuggestion(item.query)}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-surface-muted transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <TrendingUp size={14} className="text-outline group-hover:text-secondary transition-colors" />
                  <span className="text-sm font-medium text-on-surface">{item.title}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-outline bg-surface-muted px-2 py-0.5 rounded-md">
                    {item.category}
                  </span>
                  <ArrowUpRight size={14} className="text-outline group-hover:text-secondary transition-colors" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

