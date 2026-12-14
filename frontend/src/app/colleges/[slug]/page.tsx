'use client';

import * as React from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  useCollege,
  useCollegeCourses,
  useCollegePlacements,
  useCollegeReviews,
} from '@/hooks/useCollege';
import { Tabs } from '@/components/ui/Tabs';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/ui/StarRating';
import { CollegeOverview } from '@/components/colleges/CollegeOverview';
import { CollegeCourses } from '@/components/colleges/CollegeCourses';
import { CollegePlacements } from '@/components/colleges/CollegePlacements';
import { CollegeReviews } from '@/components/colleges/CollegeReviews';
import { 
  ArrowLeft, MapPin, Calendar, Award, BookOpen, Star, Building2, 
  Download, Heart, CheckCircle2, ChevronRight 
} from 'lucide-react';
import Link from 'next/link';

function CollegeDetailContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params.slug as string;

  // Active sub-navigation tab synched with query parameter
  const activeTab = searchParams.get('tab') || 'overview';

  // Fetch all college details in parallel with cached React Query calls
  const { data: college, isLoading: isCollegeLoading, error: collegeError } = useCollege(slug);
  const { data: courses, isLoading: isCoursesLoading } = useCollegeCourses(slug);
  const { data: placements, isLoading: isPlacementsLoading } = useCollegePlacements(slug);
  const { data: reviews, isLoading: isReviewsLoading } = useCollegeReviews(slug);

  const [isSaved, setIsSaved] = React.useState(false);

  const handleTabChange = (tabId: string) => {
    router.replace(`/colleges/${slug}?tab=${tabId}`);
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'courses', label: 'Courses & Fees' },
    { id: 'placements', label: 'Placements' },
    { id: 'reviews', label: 'Reviews' },
  ];

  if (isCollegeLoading) {
    return (
      <div className="flex-grow bg-background min-h-screen">
        <Skeleton className="h-64 w-full bg-surface-muted" />
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">
          <Skeleton className="h-10 w-80 rounded" variant="text" />
          <div className="flex gap-4 border-b border-border-subtle pb-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
            <Skeleton className="lg:col-span-8 h-[400px] rounded-2xl" />
            <Skeleton className="lg:col-span-4 h-[250px] rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (collegeError || !college) {
    return (
      <div className="flex-grow bg-background flex flex-col items-center justify-center p-12 min-h-screen">
        <h3 className="font-display text-2xl font-semibold text-error">Failed to load college details</h3>
        <p className="text-sm text-on-surface-variant mt-2 max-w-xs text-center">
          The requested university details could not be loaded. It may have been deleted or the slug is invalid.
        </p>
        <Link href="/colleges" className="mt-6">
          <Button variant="primary">Back to Search</Button>
        </Link>
      </div>
    );
  }

  const collegeRating = typeof college.rating === 'string' ? parseFloat(college.rating) : college.rating;
  const rawReviewsCount = reviews ? reviews.length : 0;

  return (
    <div className="flex-grow bg-background text-on-surface antialiased min-h-screen flex flex-col">
      
      {/* Hero Section */}
      <section className="relative w-full bg-primary pt-12 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-border-subtle">
        
        {college.cover_url && (
          <Image
            src={college.cover_url}
            alt={college.name}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-30"
          />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/50" />
        
        <div className="relative max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-end gap-6 z-10">
          
          <div className="w-20 h-20 md:w-28 md:h-28 bg-surface rounded-2xl p-2 shadow-lg border border-border-subtle shrink-0 flex items-center justify-center">
            {college.logo_url ? (
              <Image 
                alt={`${college.name} Logo`} 
                width={112}
                height={112}
                className="w-full h-full object-contain rounded-lg" 
                src={college.logo_url} 
              />
            ) : (
              <Building2 className="w-10 h-10 text-outline" />
            )}
          </div>

          {/* Header Metadata */}
          <div className="flex-1 text-white min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {college.ranking && (
                <span className="px-2.5 py-1 bg-white/15 text-white rounded-md font-mono text-xs font-semibold tabular-nums flex items-center gap-1">
                  <Award size={13} className="text-secondary" />
                  <span>NIRF #{college.ranking}</span>
                </span>
              )}
              <span className="px-2.5 py-1 bg-white/15 text-white rounded-md text-xs font-semibold">
                {college.type} Institution
              </span>
              <span className="px-2.5 py-1 bg-white/15 text-white rounded-md text-xs font-semibold">
                AICTE Approved
              </span>
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight mb-3 leading-tight">
              {college.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-white/85 text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin size={15} className="text-secondary" />
                {college.location}
              </span>
              <span className="flex items-center gap-1.5 tabular-nums font-mono">
                <Star size={15} className="text-secondary fill-secondary" />
                <span>{collegeRating.toFixed(1)} ({rawReviewsCount} Reviews)</span>
              </span>
              {college.established && (
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Calendar size={15} className="text-secondary" />
                  Est. {college.established}
                </span>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* Sticky In-Page Navigation */}
      <div className="sticky top-16 w-full bg-surface/95 backdrop-blur-xs z-30 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8 overflow-x-auto custom-scrollbar">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`py-4 text-sm font-semibold whitespace-nowrap transition-colors duration-150 border-b-2 cursor-pointer ${
                    isActive 
                      ? 'text-secondary border-secondary' 
                      : 'text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Content panels column */}
          <div className="lg:col-span-8 space-y-12">
            {activeTab === 'overview' && <CollegeOverview college={college} />}

            {activeTab === 'courses' && (
              isCoursesLoading || !courses ? (
                <div className="flex flex-col gap-4">
                  <Skeleton className="h-12 w-full rounded" />
                  <Skeleton className="h-40 w-full rounded-lg" />
                </div>
              ) : (
                <CollegeCourses courses={courses} />
              )
            )}

            {activeTab === 'placements' && (
              isPlacementsLoading || !placements ? (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-3 gap-6">
                    <Skeleton className="h-24 w-full rounded-lg" />
                    <Skeleton className="h-24 w-full rounded-lg" />
                    <Skeleton className="h-24 w-full rounded-lg" />
                  </div>
                  <Skeleton className="h-[200px] w-full rounded-lg" />
                </div>
              ) : (
                <CollegePlacements placements={placements} />
              )
            )}

            {activeTab === 'reviews' && (
              isReviewsLoading || !reviews ? (
                <div className="grid grid-cols-3 gap-8">
                  <Skeleton className="col-span-2 h-[350px] rounded-lg" />
                  <Skeleton className="col-span-1 h-[200px] rounded-lg" />
                </div>
              ) : (
                <CollegeReviews reviews={reviews} collegeSlug={slug} />
              )
            )}
          </div>

          {/* Sticky Sidebar match Stanford admissions cards */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="bg-surface border border-border-subtle p-6 shadow-sm sticky top-40 flex flex-col gap-6">
              <div>
                <h3 className="font-headline-md text-xl font-bold text-on-surface">Admissions Open 2026</h3>
                <p className="font-body-sm text-xs font-semibold text-on-surface-variant mt-2 leading-relaxed">
                  Deadline for active admissions brackets approaches soon. Lock your preferences now.
                </p>
              </div>

              <div className="flex flex-col gap-4 border-b border-border-subtle pb-4">
                <div className="flex justify-between items-center pb-2 border-b border-border-subtle/40">
                  <span className="font-body-sm text-sm font-semibold text-on-surface-variant">Entrance Exams</span>
                  <span className="font-label-md text-sm font-bold text-on-surface">JEE Main / Adv</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-body-sm text-sm font-semibold text-on-surface-variant">Acceptance Rate</span>
                  <span className="font-label-md text-sm font-bold text-on-surface">Top 5% Cutoffs</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  variant="secondary" 
                  className="w-full h-11 flex items-center justify-center gap-1.5"
                  onClick={() => toast.info('Official application portal opens soon.')}
                >
                  <span>Start Application</span>
                  <ChevronRight size={16} />
                </Button>
                
                <Button 
                  variant={isSaved ? 'outline' : 'ghost'} 
                  className={`w-full h-11 flex items-center justify-center gap-2 ${
                    isSaved ? 'text-secondary border-secondary bg-secondary/5' : ''
                  }`}
                  onClick={() => {
                    const next = !isSaved;
                    setIsSaved(next);
                    if (next) toast.success('Added to your shortlist');
                    else toast('Removed from shortlist');
                  }}
                >
                  <Heart size={16} className={isSaved ? 'fill-secondary text-secondary' : ''} />
                  <span>{isSaved ? 'Shortlisted' : 'Save to Shortlist'}</span>
                </Button>
              </div>
            </Card>
          </div>

        </div>
      </div>

    </div>
  );
}

export default function CollegeDetailPage() {
  return (
    <React.Suspense fallback={
      <div className="flex-grow bg-background py-24 min-h-screen flex items-center justify-center">
        <div className="text-sm font-medium text-outline">Loading college details...</div>
      </div>
    }>
      <CollegeDetailContent />
    </React.Suspense>
  );
}
