'use client';

import * as React from 'react';
import { CollegeCard } from './CollegeCard';
import { College } from '@/hooks/useColleges';
import { Reveal } from '@/components/motion/Reveal';
import { revealDelay } from '@/lib/motion';

interface CollegeGridProps {
  colleges: College[];
  compareIds: number[];
  onCompareToggle: (id: number) => void;
  savedIds: number[];
  onSaveToggle: (id: number) => void;
}

export const CollegeGrid: React.FC<CollegeGridProps> = ({
  colleges,
  compareIds,
  onCompareToggle,
  savedIds,
  onSaveToggle,
}) => {
  if (colleges.length === 0) return null;

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 [&>*]:h-full [&>*]:min-w-0">
      {colleges.map((college, index) => (
        <Reveal key={college.id} delay={revealDelay(index)} className="h-full">
          <CollegeCard
            college={college}
            isComparing={compareIds.includes(college.id)}
            onCompareToggle={() => onCompareToggle(college.id)}
            isSaved={savedIds.includes(college.id)}
            onSaveToggle={() => onSaveToggle(college.id)}
          />
        </Reveal>
      ))}
    </div>
  );
};
