'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Calendar, Award, BookOpen, ChevronRight, GitCompare, Heart, GraduationCap, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StarRating } from '@/components/ui/StarRating';
import { College } from '@/hooks/useColleges';
import { cn } from '@/lib/cn';

interface CollegeCardProps {
  college: College;
  isComparing?: boolean;
  onCompareToggle?: () => void;
  isSaved?: boolean;
  onSaveToggle?: () => void;
}

export const CollegeCard: React.FC<CollegeCardProps> = ({
  college,
  isComparing = false,
  onCompareToggle,
  isSaved = false,
  onSaveToggle,
}) => {
  const formatFees = (amount: number) => {
    if (!amount) return 'N/A';
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)}L / yr`;
    }
    return `₹${amount.toLocaleString('en-IN')} / yr`;
  };

  const collegeRating = typeof college.rating === 'string' ? parseFloat(college.rating) : college.rating || 4.5;
  const avgPackage = college.avg_package || '₹18.5 LPA';

  return (
    <Card className="flex flex-col h-full group p-0 relative bg-surface border border-border-subtle rounded-2xl overflow-hidden hover:border-outline/40 hover:shadow-md hover:-translate-y-0.5 transition-[transform,border-color,box-shadow] duration-200">
      {/* Cover Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-muted">
        {college.cover_url ? (
          <Image
            src={college.cover_url}
            alt={college.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-surface-muted text-outline">
            <BookOpen size={40} className="stroke-1" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        {college.ranking && (
          <div className="absolute top-3 left-3 bg-surface/95 text-on-surface text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-md border border-border-subtle flex items-center gap-1">
            <Award size={12} className="text-secondary" />
            <span>NIRF #{college.ranking}</span>
          </div>
        )}

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-mono font-semibold tabular-nums">
          <TrendingUp size={12} className="text-emerald-400" />
          <span>Avg {avgPackage}</span>
        </div>

        {onSaveToggle && (
          <button
            type="button"
            aria-label={isSaved ? `Remove ${college.name} from saved` : `Save ${college.name}`}
            onClick={(e) => {
              e.preventDefault();
              onSaveToggle();
            }}
            className="absolute top-3 right-3 h-8 w-8 flex items-center justify-center rounded-full bg-surface/95 text-on-surface hover:text-secondary active:scale-95 transition-[color,transform] duration-150 border border-border-subtle cursor-pointer"
          >
            <Heart size={15} className={cn(isSaved && 'fill-secondary text-secondary')} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col p-5 relative bg-surface min-w-0">
        {/* Floating Logo */}
        <div className="absolute -top-6 right-5 h-12 w-12 rounded-xl border border-border-subtle overflow-hidden bg-surface shadow-xs p-1 flex items-center justify-center">
          {college.logo_url ? (
            <Image
              src={college.logo_url}
              alt={`${college.name} logo`}
              width={48}
              height={48}
              className="h-full w-full object-contain rounded-lg"
            />
          ) : (
            <GraduationCap className="h-6 w-6 text-outline" />
          )}
        </div>

        <div className="mt-1 mb-4 flex-1 min-w-0">
          <span className="inline-block text-[11px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md mb-2">
            {college.type || 'Government'}
          </span>

          <h3 className="font-display text-lg font-semibold text-on-surface line-clamp-2 leading-snug group-hover:text-primary transition-colors pr-8">
            <Link href={`/colleges/${college.slug || college.id}`}>
              {college.name}
            </Link>
          </h3>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs font-medium text-outline">
            <span className="flex items-center gap-1 min-w-0 truncate">
              <MapPin size={13} className="shrink-0" />
              <span className="truncate">{college.location}</span>
            </span>
            {college.established && (
              <span className="flex items-center gap-1 shrink-0 tabular-nums">
                <Calendar size={13} />
                Est. {college.established}
              </span>
            )}
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3 py-2.5 px-3 bg-surface-muted/70 rounded-xl border border-border-subtle mb-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-outline uppercase tracking-wider">Rating</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-sm font-mono font-semibold text-on-surface tabular-nums">
                {collegeRating.toFixed(1)}
              </span>
              <StarRating rating={collegeRating} size={12} />
            </div>
          </div>

          <div className="flex flex-col border-l border-border-subtle pl-3">
            <span className="text-[10px] font-semibold text-outline uppercase tracking-wider">Tuition</span>
            <span className="text-xs font-mono font-semibold text-on-surface tabular-nums mt-1">
              {formatFees(college.fees)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 mt-auto">
          {onCompareToggle && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onCompareToggle();
              }}
              className={cn(
                'h-8 flex items-center gap-1.5 text-xs font-semibold px-3 rounded-lg border border-border-subtle text-on-surface-variant hover:bg-surface-muted transition-colors active:scale-[0.97] cursor-pointer',
                isComparing && 'border-secondary text-secondary bg-secondary/10'
              )}
            >
              <GitCompare size={13} />
              <span>{isComparing ? 'Comparing' : 'Compare'}</span>
            </button>
          )}

          <Link href={`/colleges/${college.slug || college.id}`} className="ml-auto">
            <Button variant="primary" size="sm">
              <span>Details</span>
              <ChevronRight size={14} className="ml-0.5" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};
