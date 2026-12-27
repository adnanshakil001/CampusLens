'use client';

import * as React from 'react';
import {
  Filter,
  GraduationCap,
  IndianRupee,
  RotateCcw,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { CollegeFilters as FilterType } from '@/hooks/useColleges';
import { usePredictorExams } from '@/hooks/usePredictor';
import { INDIAN_STATES } from '@/lib/india-states';

interface CollegeFiltersProps {
  filters: FilterType;
  onChange: (filters: FilterType) => void;
  onClear: () => void;
}

export const CollegeFilters: React.FC<CollegeFiltersProps> = ({
  filters,
  onChange,
  onClear,
}) => {
  const { data: examNames = [] } = usePredictorExams();

  const stateOptions = React.useMemo(() => {
    const merged =
      filters.state && !INDIAN_STATES.includes(filters.state)
        ? [...INDIAN_STATES, filters.state]
        : INDIAN_STATES;
    return [
      { value: '', label: 'All States' },
      ...merged.map((name) => ({ value: name, label: name })),
    ];
  }, [filters.state]);

  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'Government', label: 'Government' },
    { value: 'Private', label: 'Private' },
  ];

  const ratingOptions = [
    { value: '0', label: 'Any Rating' },
    { value: '4.5', label: '4.5 & above' },
    { value: '4.0', label: '4.0 & above' },
    { value: '3.5', label: '3.5 & above' },
  ];

  const examOptions = React.useMemo(() => {
    const merged =
      filters.exam && !examNames.includes(filters.exam)
        ? [...examNames, filters.exam]
        : examNames;
    return [
      { value: '', label: 'Select Exam' },
      ...merged.map((name) => ({ value: name, label: name })),
    ];
  }, [examNames, filters.exam]);

  const handleFilterChange = (key: keyof FilterType, value: unknown) => {
    onChange({
      ...filters,
      [key]: value === '' ? undefined : value,
    });
  };

  const removeFilterKey = (key: keyof FilterType) => {
    const updated = { ...filters };
    delete updated[key];
    onChange(updated);
  };

  // Compute active filters list for removable chips
  const activePills = React.useMemo(() => {
    const pills: { key: keyof FilterType; label: string }[] = [];
    if (filters.type) pills.push({ key: 'type', label: `Type: ${filters.type}` });
    if (filters.state) pills.push({ key: 'state', label: `State: ${filters.state}` });
    if (filters.minRating && filters.minRating > 0) {
      pills.push({ key: 'minRating', label: `Rating: ${filters.minRating}+` });
    }
    if (filters.minFees) {
      pills.push({ key: 'minFees', label: `Min fee: ₹${(filters.minFees / 100000).toFixed(1)}L` });
    }
    if (filters.maxFees) {
      pills.push({ key: 'maxFees', label: `Max fee: ₹${(filters.maxFees / 100000).toFixed(1)}L` });
    }
    if (filters.exam) pills.push({ key: 'exam', label: `Exam: ${filters.exam}` });
    if (filters.rank) pills.push({ key: 'rank', label: `Rank: ${filters.rank}` });
    return pills;
  }, [filters]);

  return (
    <aside
      aria-label="Filter colleges"
      className="flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-24"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-on-surface">
          <Filter aria-hidden="true" size={16} className="text-primary-text" />
          <span>Filters</span>
          {activePills.length > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-secondary/10 px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-secondary-text">
              {activePills.length}
            </span>
          )}
        </h2>
        {activePills.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="h-9 px-2.5 text-xs text-on-surface-variant"
          >
            <RotateCcw aria-hidden="true" size={13} />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* Active filter chips */}
      {activePills.length > 0 && (
        <div className="flex flex-col gap-2 border-b border-border-subtle pb-4">
          <span className="text-xs font-medium text-on-surface-variant">Active filters</span>
          <ul className="flex flex-wrap gap-1.5">
            {activePills.map((pill) => (
              <li key={pill.key}>
                <button
                  type="button"
                  onClick={() => removeFilterKey(pill.key)}
                  aria-label={`Remove filter ${pill.label}`}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs font-medium text-on-surface transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)] hover:border-outline hover:bg-background active:scale-95"
                >
                  <span>{pill.label}</span>
                  <X aria-hidden="true" size={12} className="text-on-surface-variant" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Institution group */}
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
          Institution
        </legend>
        <Select
          label="College Type"
          options={typeOptions}
          value={filters.type || ''}
          onChange={(e) => handleFilterChange('type', e.target.value)}
        />
        <Select
          label="State / Region"
          options={stateOptions}
          value={filters.state || ''}
          onChange={(e) => handleFilterChange('state', e.target.value)}
        />
      </fieldset>

      {/* Cost & rating group */}
      <fieldset className="flex flex-col gap-4 border-t border-border-subtle pt-4">
        <legend className="float-left mb-1 w-full font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
          Cost &amp; rating
        </legend>

        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant">
            <IndianRupee aria-hidden="true" size={14} className="text-outline" />
            Annual fees limit (INR)
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <Input
              placeholder="Min fees"
              aria-label="Minimum annual fees in INR"
              type="number"
              min={0}
              value={filters.minFees || ''}
              onChange={(e) =>
                handleFilterChange('minFees', e.target.value ? Number(e.target.value) : undefined)
              }
            />
            <Input
              placeholder="Max fees"
              aria-label="Maximum annual fees in INR"
              type="number"
              min={0}
              value={filters.maxFees || ''}
              onChange={(e) =>
                handleFilterChange('maxFees', e.target.value ? Number(e.target.value) : undefined)
              }
            />
          </div>
        </div>

        <Select
          label="Minimum Rating"
          options={ratingOptions}
          value={filters.minRating || '0'}
          onChange={(e) =>
            handleFilterChange('minRating', e.target.value ? Number(e.target.value) : undefined)
          }
        />
      </fieldset>

      {/* Rank cutoff predictor filter */}
      <fieldset className="flex flex-col gap-3 border-t border-border-subtle pt-4">
        <legend className="float-left mb-1 flex w-full items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline">
          <GraduationCap aria-hidden="true" size={14} className="text-primary-text" />
          <span>Seat predictor</span>
        </legend>
        <p className="text-xs leading-relaxed text-on-surface-variant">
          Choose an exam and enter your rank to keep colleges with eligible cutoffs.
        </p>

        <Select
          aria-label="Entrance exam"
          options={examOptions}
          value={filters.exam || ''}
          onChange={(e) => handleFilterChange('exam', e.target.value)}
        />
        <Input
          placeholder="Your rank"
          aria-label="Your rank in the selected exam"
          type="number"
          min={1}
          disabled={!filters.exam}
          value={filters.rank || ''}
          onChange={(e) =>
            handleFilterChange('rank', e.target.value ? Number(e.target.value) : undefined)
          }
        />
        {!filters.exam && (
          <p className="text-xs text-outline">Select an exam to enter your rank.</p>
        )}
      </fieldset>
    </aside>
  );
};
