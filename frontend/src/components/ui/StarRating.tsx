'use client';

import * as React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  size = 18,
  interactive = false,
  onChange,
  className,
}) => {
  const [hoverRating, setHoverRating] = React.useState<number | null>(null);
  const displayRating = hoverRating !== null ? hoverRating : rating;

  const starClass = (starValue: number) => {
    const isFilled = starValue <= Math.floor(displayRating);
    const isHalf = !isFilled && starValue - 0.5 <= displayRating;
    return cn(
      'stroke-[1.5]',
      isFilled
        ? 'fill-secondary-text text-secondary-text'
        : isHalf
          ? 'fill-secondary-text/50 text-secondary-text'
          : 'fill-transparent text-outline'
    );
  };

  if (!interactive) {
    const safeRating = Number.isFinite(rating) ? rating : 0;
    return (
      <div
        role="img"
        aria-label={`${safeRating.toFixed(1)} out of ${maxStars} stars`}
        className={cn('inline-flex items-center gap-0.5', className)}
      >
        {Array.from({ length: maxStars }).map((_, index) => (
          <Star key={index} aria-hidden="true" size={size} className={starClass(index + 1)} />
        ))}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={`Rate from 1 to ${maxStars} stars`}
      className={cn('inline-flex items-center gap-0.5', className)}
      onMouseLeave={() => setHoverRating(null)}
    >
      {Array.from({ length: maxStars }).map((_, index) => {
        const starValue = index + 1;
        return (
          <button
            key={starValue}
            type="button"
            aria-label={`${starValue} star${starValue === 1 ? '' : 's'}`}
            aria-pressed={starValue === rating}
            onClick={() => onChange?.(starValue)}
            onMouseEnter={() => setHoverRating(starValue)}
            onFocus={() => setHoverRating(starValue)}
            onBlur={() => setHoverRating(null)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-muted active:scale-95"
          >
            <Star aria-hidden="true" size={size} className={starClass(starValue)} />
          </button>
        );
      })}
    </div>
  );
};
