import * as React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export type PageLoadingVariant =
  | 'default'
  | 'directory'
  | 'detail'
  | 'predictor'
  | 'discussion'
  | 'dashboard';

export interface PageLoadingProps {
  variant?: PageLoadingVariant;
  label?: string;
}

const HeaderBones: React.FC<{ wide?: boolean }> = ({ wide = true }) => (
  <div className="flex flex-col gap-3 border-b border-border-subtle pb-6">
    <Skeleton variant="text" className="h-3 w-40" />
    <Skeleton className={wide ? 'h-10 w-full max-w-xl' : 'h-10 w-3/4'} />
    <Skeleton variant="text" className="h-4 w-full max-w-2xl" />
  </div>
);

const CardBones: React.FC<{ count: number; className?: string }> = ({ count, className }) => (
  <div className={className ?? 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'}>
    {Array.from({ length: count }).map((_, index) => (
      <Skeleton key={index} className="h-80 rounded-2xl" />
    ))}
  </div>
);

function VariantBody({ variant }: { variant: PageLoadingVariant }) {
  if (variant === 'directory') {
    return (
      <>
        <HeaderBones />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="hidden h-[420px] rounded-2xl lg:col-span-3 lg:block" />
          <CardBones count={6} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3" />
        </div>
      </>
    );
  }

  if (variant === 'detail') {
    return (
      <>
        <Skeleton className="h-56 w-full rounded-2xl sm:h-64" />
        <div className="flex gap-2 border-b border-border-subtle pb-3">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton variant="text" />
            <Skeleton variant="text" />
            <Skeleton variant="text" className="w-4/5" />
            <Skeleton className="mt-4 h-64 w-full rounded-2xl" />
          </div>
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>
        </div>
      </>
    );
  }

  if (variant === 'predictor') {
    return (
      <>
        <HeaderBones />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-[520px] rounded-2xl border border-border-subtle lg:col-span-4" />
          <div className="flex flex-col gap-5 lg:col-span-8">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        </div>
      </>
    );
  }

  if (variant === 'discussion') {
    return (
      <>
        <Skeleton variant="text" className="h-4 w-48" />
        <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-6">
          <Skeleton className="h-8 w-4/5" />
          <Skeleton variant="text" />
          <Skeleton variant="text" className="w-3/4" />
          <div className="mt-2 flex gap-3">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>
        </div>
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5"
          >
            <Skeleton variant="text" className="h-5 w-2/3" />
            <Skeleton variant="text" />
            <Skeleton variant="text" className="w-4/5" />
          </div>
        ))}
      </>
    );
  }

  if (variant === 'dashboard') {
    return (
      <>
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-48" />
          <CardBones count={3} />
        </div>
      </>
    );
  }

  return (
    <>
      <HeaderBones />
      <CardBones count={6} />
    </>
  );
}

/**
 * Route-level loading shell shared by `loading.tsx` files. Static under
 * reduced motion (the shimmer is disabled globally in globals.css).
 */
export const PageLoading: React.FC<PageLoadingProps> = ({
  variant = 'default',
  label = 'Loading the page…',
}) => (
  <div className="flex-grow bg-background py-10" aria-busy="true" aria-live="polite">
    <span className="sr-only">{label}</span>
    <div
      className={
        variant === 'discussion'
          ? 'mx-auto flex max-w-4xl flex-col gap-8 px-4 sm:px-6 lg:px-8'
          : 'mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8'
      }
    >
      <VariantBody variant={variant} />
    </div>
  </div>
);
