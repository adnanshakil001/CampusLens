'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { MessageSquare, PenTool } from 'lucide-react';
import { useCollege, useCreateReview, type Review } from '@/hooks/useCollege';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SignInPrompt } from '@/components/auth/SignInPrompt';
import { GrowthBar } from '@/components/motion/GrowthBar';
import { ReviewForm } from './ReviewForm';
import {
  INTENT_PARAM_KEYS,
  parsePositiveInt,
  pathWithoutIntent,
  withIntent,
} from '@/lib/auth-intent';

interface CollegeReviewsProps {
  reviews: Review[];
  collegeSlug: string;
}

function formatReviewDate(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

/**
 * Reviews panel: submitted review thread, rating breakdown and the auth-gated
 * composer. The one-shot review intent reopens the composer once after sign-in
 * and is then stripped from the URL.
 */
export const CollegeReviews: React.FC<CollegeReviewsProps> = ({ reviews, collegeSlug }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();

  const { data: session } = useSession();
  const token = session?.user?.accessToken;
  const { data: college } = useCollege(collegeSlug);
  const createReview = useCreateReview(collegeSlug);

  const [manualReviewOpen, setManualReviewOpen] = React.useState(false);
  const [resumedForCollege, setResumedForCollege] = React.useState<number | null>(null);
  const [signInOpen, setSignInOpen] = React.useState(false);

  const intent = searchParams.get('intent');
  const intentTarget = parsePositiveInt(searchParams.get('target'));

  const canResumeReview =
    intent === 'review' &&
    Boolean(token) &&
    Boolean(college) &&
    intentTarget === college?.id;

  // Latch the resumed composer before the one-shot intent params are stripped.
  if (canResumeReview && college && resumedForCollege !== college.id) {
    setResumedForCollege(college.id);
  }
  const reviewOpen =
    (resumedForCollege !== null && resumedForCollege === college?.id) || manualReviewOpen;

  const stripIntent = React.useCallback(() => {
    const params = new URLSearchParams(paramsString);
    INTENT_PARAM_KEYS.forEach((key) => params.delete(key));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname || `/colleges/${collegeSlug}`, {
      scroll: false,
    });
  }, [paramsString, pathname, router, collegeSlug]);

  // Invalid review intents are discarded; a valid one resumes once, then is stripped.
  React.useEffect(() => {
    if (intent !== 'review') return;
    if (intentTarget === null || (college && intentTarget !== college.id)) {
      stripIntent();
      return;
    }
    if (canResumeReview) stripIntent();
  }, [intent, intentTarget, college, canResumeReview, stripIntent]);

  const handleWriteReview = () => {
    if (!token) {
      setSignInOpen(true);
      return;
    }
    setManualReviewOpen(true);
  };

  const closeReview = () => {
    setManualReviewOpen(false);
    setResumedForCollege(null);
  };

  const handleReviewSubmit = async (rating: number, comment: string) => {
    if (!token) {
      setSignInOpen(true);
      setManualReviewOpen(false);
      setResumedForCollege(null);
      return;
    }
    await createReview.mutateAsync({ rating, comment, token });
    toast.success('Review submitted');
    setManualReviewOpen(false);
    setResumedForCollege(null);
  };

  const signInCallback = React.useMemo(() => {
    const base = pathWithoutIntent(
      pathname || `/colleges/${collegeSlug}`,
      new URLSearchParams(paramsString)
    );
    return withIntent(base, 'review', college ? { target: college.id } : undefined);
  }, [pathname, paramsString, college, collegeSlug]);

  const { distribution, average } = React.useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    let sum = 0;
    reviews.forEach((review) => {
      const rating = Number(review.rating);
      if (!Number.isFinite(rating)) return;
      const index = Math.min(Math.max(Math.round(rating) - 1, 0), 4);
      counts[index] += 1;
      sum += rating;
    });
    return {
      distribution: counts.reverse(),
      average: reviews.length > 0 ? sum / reviews.length : null,
    };
  }, [reviews]);

  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="reviews-heading"
          className="flex min-w-0 flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6 lg:col-span-2"
        >
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex flex-col gap-1">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-secondary-text">
                04 — Reviews
              </p>
              <h2
                id="reviews-heading"
                className="font-display text-2xl font-semibold tracking-tight text-on-surface"
              >
                Student reviews
              </h2>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                Direct experiences from students who submitted a review.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleWriteReview}>
              <PenTool aria-hidden="true" size={14} />
              <span>Write a review</span>
            </Button>
          </header>

          {reviews.length > 0 ? (
            <ul className="flex flex-col divide-y divide-border-subtle">
              {reviews.map((review) => {
                const date = formatReviewDate(review.created_at);
                const name = review.user_name?.trim() || 'Student';
                return (
                  <li key={review.id} className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface-muted font-mono text-xs font-semibold uppercase text-primary-text"
                        >
                          {name.charAt(0)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-on-surface">{name}</p>
                          {date ? (
                            <time
                              dateTime={review.created_at}
                              className="font-mono text-xs tabular-nums text-outline"
                            >
                              {date}
                            </time>
                          ) : null}
                        </div>
                      </div>
                      <StarRating rating={Number(review.rating) || 0} size={14} />
                    </div>
                    <p className="whitespace-pre-line break-words rounded-xl border border-border-subtle bg-surface-muted/40 p-4 text-sm leading-relaxed text-on-surface-variant">
                      {review.comment}
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <MessageSquare aria-hidden="true" size={26} className="text-outline" />
              <p className="font-display text-xl font-semibold text-on-surface">
                No student reviews yet
              </p>
              <p className="max-w-xs text-sm leading-relaxed text-on-surface-variant">
                Be the first to describe what you found at this college.
              </p>
              <Button variant="outline" size="sm" onClick={handleWriteReview} className="mt-1">
                <PenTool aria-hidden="true" size={14} />
                <span>Write the first review</span>
              </Button>
            </div>
          )}
        </section>

        <aside
          aria-labelledby="rating-breakdown-heading"
          className="flex flex-col gap-4 self-start rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]"
        >
          <h2
            id="rating-breakdown-heading"
            className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-outline"
          >
            Rating breakdown
          </h2>

          <div className="flex items-end gap-3 border-b border-border-subtle pb-4">
            <span className="font-display text-4xl font-semibold leading-none tracking-tight text-on-surface">
              {average !== null ? average.toFixed(1) : '—'}
            </span>
            <div className="flex flex-col gap-1">
              <StarRating rating={average ?? 0} size={13} />
              <span className="font-mono text-xs tabular-nums text-on-surface-variant">
                {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          </div>

          <ul className="flex flex-col gap-2.5">
            {distribution.map((count, index) => {
              const stars = 5 - index;
              const percent = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <li key={stars} className="grid grid-cols-[1rem_minmax(0,1fr)_2rem] items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-on-surface-variant">
                    {stars}
                  </span>
                  <GrowthBar percent={percent} tone="secondary" delay={index * 0.04} />
                  <span className="text-right font-mono text-xs tabular-nums text-outline">
                    {count}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs leading-relaxed text-outline">
            The average is computed from submitted reviews, not from the stored directory rating.
          </p>
        </aside>
      </div>

      <Modal isOpen={reviewOpen} onClose={closeReview} title="Write a review">
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-on-surface-variant">
            Your review is public and stays tied to {college?.name || 'this college'}.
          </p>
          <ReviewForm onSubmit={handleReviewSubmit} isLoading={createReview.isPending} />
        </div>
      </Modal>

      <SignInPrompt
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        title="Sign in to write a review"
        description={`Sign in to review ${college?.name || 'this college'}. You will return to this page and the review composer will reopen.`}
        callbackUrl={signInCallback}
      />
    </>
  );
};
