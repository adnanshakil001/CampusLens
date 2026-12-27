'use client';

import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

interface ReviewFormProps {
  onSubmit: (rating: number, comment: string) => Promise<void>;
  isLoading?: boolean;
}

export const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit, isLoading = false }) => {
  const [rating, setRating] = React.useState<number>(5);
  const [comment, setComment] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const commentId = React.useId();
  const errorId = `${commentId}-error`;
  const helpId = `${commentId}-help`;
  const maxLength = 2000;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      setError('Select a rating from 1 to 5 stars.');
      return;
    }

    if (comment.trim().length < 5) {
      setError('Your review comments must be at least 5 characters long.');
      return;
    }

    try {
      await onSubmit(rating, comment);
      setComment('');
      setRating(5);
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message ? err.message : 'Failed to submit review.'
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface-muted/40 p-5"
    >
      <fieldset
        disabled={isLoading}
        className="flex flex-col gap-2 border-0 p-0 m-0 disabled:opacity-60"
      >
        <legend className="mb-1 text-sm font-semibold text-on-surface">Your rating</legend>
        <div className="flex flex-wrap items-center gap-3">
          <StarRating rating={rating} interactive onChange={setRating} size={24} />
          <span className="font-mono text-sm font-semibold tabular-nums text-on-surface">
            {rating}/5
          </span>
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={commentId} className="text-sm font-semibold text-on-surface">
            Your review comments
          </label>
          <span className="font-mono text-xs tabular-nums text-outline">
            {comment.length}/{maxLength}
          </span>
        </div>
        <textarea
          id={commentId}
          rows={4}
          maxLength={maxLength}
          value={comment}
          disabled={isLoading}
          onChange={(e) => {
            setComment(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${helpId}${error ? ` ${errorId}` : ''}`}
          placeholder="Share what you looked into: campus life, professors, hostel facilities, or placement outcomes…"
          className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-base text-on-surface transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] placeholder:text-outline hover:border-outline focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-muted sm:text-sm"
        />
        <p id={helpId} className="text-xs leading-relaxed text-on-surface-variant">
          Be specific and factual. Reviews are public and stay tied to this college.
        </p>
      </div>

      {error && (
        <div
          id={errorId}
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-xs font-medium leading-relaxed text-error"
        >
          <AlertCircle aria-hidden="true" size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button
          variant="primary"
          type="submit"
          isLoading={isLoading}
          className={cn('self-start')}
        >
          Submit review
        </Button>
        {isLoading && (
          <span role="status" aria-live="polite" className="text-xs text-on-surface-variant">
            Submitting review…
          </span>
        )}
      </div>
    </form>
  );
};
