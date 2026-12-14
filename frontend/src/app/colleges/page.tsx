'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useColleges, CollegeFilters as FilterType, College } from '@/hooks/useColleges';
import { CollegeSearch } from '@/components/colleges/CollegeSearch';
import { CollegeFilters } from '@/components/colleges/CollegeFilters';
import { CollegeGrid } from '@/components/colleges/CollegeGrid';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { GitCompare, Trash2, ChevronRight, FilterX, X } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

// Rich fallback dataset for offline resilience / local dev testing
const FALLBACK_COLLEGES: College[] = [
  {
    id: 1,
    name: 'Indian Institute of Technology (IIT Bombay)',
    slug: 'iit-bombay',
    location: 'Mumbai, Maharashtra',
    state: 'Maharashtra',
    city: 'Mumbai',
    type: 'Government',
    established: 1958,
    rating: 4.9,
    fees: 220000,
    ranking: 3,
    cover_url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80',
    logo_url: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/1d/IIT_Bombay_Logo.svg/500px-IIT_Bombay_Logo.svg.png',
    avg_package: '₹23.5 LPA',
    highest_package: '₹1.6 Cr',
  },
  {
    id: 2,
    name: 'BITS Pilani (Main Campus)',
    slug: 'bits-pilani',
    location: 'Pilani, Rajasthan',
    state: 'Rajasthan',
    city: 'Pilani',
    type: 'Private',
    established: 1964,
    rating: 4.8,
    fees: 540000,
    ranking: 25,
    cover_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80',
    logo_url: 'https://upload.wikimedia.org/wikipedia/en/d/d3/BITS_Pilani-Logo.svg',
    avg_package: '₹20.8 LPA',
    highest_package: '₹1.3 Cr',
  },
  {
    id: 3,
    name: 'National Institute of Technology (NIT Trichy)',
    slug: 'nit-trichy',
    location: 'Tiruchirappalli, Tamil Nadu',
    state: 'Tamil Nadu',
    city: 'Tiruchirappalli',
    type: 'Government',
    established: 1964,
    rating: 4.7,
    fees: 150000,
    ranking: 9,
    cover_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80',
    logo_url: '',
    avg_package: '₹15.2 LPA',
    highest_package: '₹52.0 LPA',
  },
  {
    id: 4,
    name: 'International Institute of Information Technology (IIIT Hyderabad)',
    slug: 'iiit-hyderabad',
    location: 'Hyderabad, Telangana',
    state: 'Telangana',
    city: 'Hyderabad',
    type: 'Private',
    established: 1998,
    rating: 4.9,
    fees: 360000,
    ranking: 55,
    cover_url: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=800&q=80',
    logo_url: '',
    avg_package: '₹32.0 LPA',
    highest_package: '₹1.02 Cr',
  },
  {
    id: 5,
    name: 'Delhi Technological University (DTU)',
    slug: 'dtu-delhi',
    location: 'New Delhi, Delhi',
    state: 'Delhi',
    city: 'New Delhi',
    type: 'Government',
    established: 1941,
    rating: 4.6,
    fees: 219000,
    ranking: 29,
    cover_url: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=800&q=80',
    logo_url: '',
    avg_package: '₹17.8 LPA',
    highest_package: '₹82.0 LPA',
  },
  {
    id: 6,
    name: 'College of Engineering Pune (COEP Technological University)',
    slug: 'coep-pune',
    location: 'Pune, Maharashtra',
    state: 'Maharashtra',
    city: 'Pune',
    type: 'Government',
    established: 1854,
    rating: 4.6,
    fees: 135000,
    ranking: 72,
    cover_url: 'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=800&q=80',
    logo_url: '',
    avg_package: '₹11.5 LPA',
    highest_package: '₹50.5 LPA',
  },
];

function CollegesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Selected state for comparison and saving
  const [compareIds, setCompareIds] = React.useState<number[]>([]);
  const [savedIds, setSavedIds] = React.useState<number[]>([]);

  // Parse filters from URL
  const filters: FilterType = React.useMemo(() => {
    return {
      search: searchParams.get('search') || undefined,
      state: searchParams.get('state') || undefined,
      type: searchParams.get('type') || undefined,
      minFees: searchParams.get('minFees') ? Number(searchParams.get('minFees')) : undefined,
      maxFees: searchParams.get('maxFees') ? Number(searchParams.get('maxFees')) : undefined,
      minRating: searchParams.get('minRating') ? Number(searchParams.get('minRating')) : undefined,
      exam: searchParams.get('exam') || undefined,
      rank: searchParams.get('rank') ? Number(searchParams.get('rank')) : undefined,
    };
  }, [searchParams]);

  // Fetch colleges using React Query hook
  const { data: apiColleges, isLoading, error } = useColleges(filters);

  // Compute final colleges list (using API data or filtering fallback dataset if API unreachable)
  const displayColleges = React.useMemo(() => {
    if (apiColleges && apiColleges.length > 0) return apiColleges;

    // Filter fallback list client-side for offline testing
    return FALLBACK_COLLEGES.filter((col) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchName = col.name.toLowerCase().includes(q);
        const matchLoc = col.location.toLowerCase().includes(q);
        if (!matchName && !matchLoc) return false;
      }
      if (filters.type && col.type.toLowerCase() !== filters.type.toLowerCase()) return false;
      if (filters.state && col.state.toLowerCase() !== filters.state.toLowerCase()) return false;
      if (filters.minRating && Number(col.rating) < filters.minRating) return false;
      if (filters.minFees && col.fees < filters.minFees) return false;
      if (filters.maxFees && col.fees > filters.maxFees) return false;
      return true;
    });
  }, [apiColleges, filters]);

  // Sync state changes with URL query parameters
  const updateUrlFilters = (newFilters: FilterType) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val !== undefined && val !== '') {
        params.set(key, String(val));
      }
    });
    router.push(`/colleges?${params.toString()}`);
  };

  const handleClearFilters = () => {
    router.push('/colleges');
  };

  const handleCompareToggle = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        toast('Removed from comparison');
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        toast.error('You can compare up to 3 colleges side by side.');
        return prev;
      }
      toast.success('Added to comparison');
      return [...prev, id];
    });
  };

  const handleSaveToggle = (id: number) => {
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        toast('Removed from shortlist');
        return prev.filter((item) => item !== id);
      }
      toast.success('Saved to shortlist');
      return [...prev, id];
    });
  };

  // Find college details for current comparisons
  const compareColleges = React.useMemo(() => {
    return displayColleges.filter((c) => compareIds.includes(c.id));
  }, [compareIds, displayColleges]);

  return (
    <div className="flex-grow bg-background text-on-surface py-10 relative min-h-screen font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Title Heading */}
        <div className="flex flex-col gap-2 pb-6 border-b border-border-subtle">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            College Directory
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-on-surface">
            Explore Indian Colleges
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl leading-relaxed">
            Search, filter, and compare institutions by NIRF ranking, annual tuition, state, and entrance exam cutoffs.
          </p>
        </div>

        {/* Global Search Bar */}
        <CollegeSearch
          value={filters.search || ''}
          onChange={(val) => updateUrlFilters({ ...filters, search: val })}
        />

        {/* Main Grid & Sticky Filters Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Sticky Filters Sidebar */}
          <div className="lg:col-span-1">
            <CollegeFilters
              filters={filters}
              onChange={updateUrlFilters}
              onClear={handleClearFilters}
            />
          </div>

          {/* Results Grid */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            {isLoading ? (
              // Sleek Skeleton Card Grid Loading State
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div 
                    key={idx} 
                    className="bg-white rounded-2xl border border-gray-200/80 p-0 flex flex-col gap-4 overflow-hidden shadow-xs animate-pulse"
                  >
                    <Skeleton className="aspect-[16/9] w-full bg-gray-200" />
                    <div className="p-5 flex flex-col gap-3">
                      <Skeleton className="h-4 w-1/3 rounded-md bg-gray-200" />
                      <Skeleton className="h-6 w-5/6 rounded-md bg-gray-200" />
                      <Skeleton className="h-4 w-1/2 rounded-md bg-gray-200" />
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        <Skeleton className="h-10 w-full rounded-xl bg-gray-200" />
                        <Skeleton className="h-10 w-full rounded-xl bg-gray-200" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : displayColleges && displayColleges.length > 0 ? (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-outline uppercase tracking-wider tabular-nums">
                    Showing {displayColleges.length} Matching Colleges
                  </p>
                </div>

                <CollegeGrid
                  colleges={displayColleges}
                  compareIds={compareIds}
                  onCompareToggle={handleCompareToggle}
                  savedIds={savedIds}
                  onSaveToggle={handleSaveToggle}
                />
              </>
            ) : (
              // Empty search state
              <div className="bg-surface border border-border-subtle p-14 text-center rounded-2xl flex flex-col items-center gap-4">
                <FilterX size={44} className="text-outline" />
                <h3 className="font-display text-2xl font-semibold text-on-surface">No Colleges Found</h3>
                <p className="text-sm text-on-surface-variant max-w-sm leading-relaxed">
                  We couldn&apos;t find any colleges matching your selected filters or search query. Try clearing your filters to see more results.
                </p>
                <Button variant="primary" onClick={handleClearFilters}>
                  Clear All Filters
                </Button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Floating Bottom Comparison Drawer Banner */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-on-surface text-white py-3.5 px-4 sm:px-6 shadow-xl border-t border-white/10 z-40 animate-fade-in">
          <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-secondary/20 text-secondary border border-secondary/30">
                <GitCompare size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Side-by-Side Comparison</p>
                <p className="text-xs text-white/70 tabular-nums">
                  {compareIds.length} of 3 colleges selected
                </p>
              </div>
              
              {/* Selected List Thumbnails */}
              <div className="hidden lg:flex items-center gap-2 ml-4">
                {compareColleges.map((col) => (
                  <div key={col.id} className="flex items-center gap-2 bg-white/10 rounded-lg py-1 px-2.5 border border-white/10">
                    <span className="text-xs font-medium truncate max-w-[130px]">{col.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${col.name} from comparison`}
                      onClick={() => handleCompareToggle(col.id)}
                      className="text-white/60 hover:text-white transition-colors cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCompareIds([])}
                className="text-white/80 hover:text-white hover:bg-white/10 flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>Clear</span>
              </Button>
              <Link href={`/compare?ids=${compareIds.join(',')}`}>
                <Button variant="secondary" size="sm" className="flex items-center gap-1">
                  <span>Compare Now</span>
                  <ChevronRight size={15} />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CollegesPage() {
  return (
    <React.Suspense fallback={
      <div className="flex-grow bg-background py-24 min-h-screen flex items-center justify-center">
        <div className="text-sm font-medium text-outline">Loading directory...</div>
      </div>
    }>
      <CollegesContent />
    </React.Suspense>
  );
}

