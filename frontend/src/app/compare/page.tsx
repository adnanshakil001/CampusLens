'use client';

import * as React from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCompareColleges, ComparisonCollege } from '@/hooks/useCompare';
import { CompareTable } from '@/components/compare/CompareTable';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Modal } from '@/components/ui/Modal';
import { GitCompare, Plus, ArrowLeft, Trash2, Landmark, Search, Check, Trophy } from 'lucide-react';
import Link from 'next/link';

// Available colleges library for manual adding / picker
const ALL_SELECTABLE_COLLEGES: ComparisonCollege[] = [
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
    coursesCount: 14,
    latestPlacement: {
      id: 1,
      college_id: 1,
      year: 2024,
      highest_package: 160,
      average_package: 23.5,
      placement_percentage: 94.5,
    },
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
    coursesCount: 12,
    latestPlacement: {
      id: 2,
      college_id: 2,
      year: 2024,
      highest_package: 130,
      average_package: 20.8,
      placement_percentage: 92.0,
    },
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
    coursesCount: 10,
    latestPlacement: {
      id: 3,
      college_id: 3,
      year: 2024,
      highest_package: 52,
      average_package: 15.2,
      placement_percentage: 90.0,
    },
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
    rating: 4.8,
    fees: 360000,
    ranking: 55,
    cover_url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80',
    logo_url: '',
    coursesCount: 8,
    latestPlacement: {
      id: 4,
      college_id: 4,
      year: 2024,
      highest_package: 102,
      average_package: 30.0,
      placement_percentage: 98.0,
    },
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
    cover_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80',
    logo_url: '',
    coursesCount: 15,
    latestPlacement: {
      id: 5,
      college_id: 5,
      year: 2024,
      highest_package: 82,
      average_package: 17.5,
      placement_percentage: 88.0,
    },
  },
  {
    id: 6,
    name: 'College of Engineering Pune (COEP)',
    slug: 'coep-pune',
    location: 'Pune, Maharashtra',
    state: 'Maharashtra',
    city: 'Pune',
    type: 'Government',
    established: 1854,
    rating: 4.5,
    fees: 135000,
    ranking: 73,
    cover_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80',
    logo_url: '',
    coursesCount: 11,
    latestPlacement: {
      id: 6,
      college_id: 6,
      year: 2024,
      highest_package: 50,
      average_package: 11.5,
      placement_percentage: 86.0,
    },
  },
];

function CompareContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  // Read college IDs from search params (EMPTY by default!)
  const collegeIds = React.useMemo(() => {
    const idsStr = searchParams.get('ids');
    if (!idsStr || idsStr.trim() === '') return []; // Start empty by default!
    return idsStr
      .split(',')
      .map((id) => Number(id.trim()))
      .filter((id) => !isNaN(id));
  }, [searchParams]);

  // Fetch comparison data using React Query (0 network latency when empty)
  const { data: apiColleges, isLoading } = useCompareColleges(collegeIds);

  // Compute final colleges list for comparison
  const displayColleges = React.useMemo(() => {
    if (collegeIds.length === 0) return [];
    if (apiColleges && apiColleges.length > 0) return apiColleges;
    // Filter fallback list to requested IDs
    return ALL_SELECTABLE_COLLEGES.filter((c) => collegeIds.includes(c.id));
  }, [apiColleges, collegeIds]);

  const handleAddCollege = (id: number) => {
    if (collegeIds.includes(id)) return;
    if (collegeIds.length >= 3) return;
    const updatedIds = [...collegeIds, id];
    router.push(`/compare?ids=${updatedIds.join(',')}`);
    setIsAddModalOpen(false);
  };

  const handleRemoveCollege = (id: number) => {
    const updatedIds = collegeIds.filter((item) => item !== id);
    if (updatedIds.length === 0) {
      router.push('/compare');
    } else {
      router.push(`/compare?ids=${updatedIds.join(',')}`);
    }
  };

  const handleClearAll = () => {
    router.push('/compare');
  };

  const filteredPickerColleges = React.useMemo(() => {
    return ALL_SELECTABLE_COLLEGES.filter((col) =>
      col.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      col.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      col.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  return (
    <div className="flex-grow bg-background text-on-surface py-10 min-h-screen font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Breadcrumb & Actions */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/colleges"
            className="inline-flex items-center gap-2 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors active:scale-[0.97]"
          >
            <ArrowLeft size={14} />
            <span>Back to Directory</span>
          </Link>

          {displayColleges.length > 0 && (
            <div className="flex items-center gap-2">
              {displayColleges.length < 3 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>Add University</span>
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                className="text-error border-border-subtle hover:bg-error/5 hover:border-error/30 flex items-center gap-1.5"
                onClick={() => {
                  handleClearAll();
                  toast('Cleared comparison matrix');
                }}
              >
                <Trash2 size={14} />
                <span>Clear Matrix</span>
              </Button>
            </div>
          )}
        </div>

        {/* Title Heading */}
        <div className="flex flex-col gap-2 pb-6 border-b border-border-subtle">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Side-by-Side Matrix
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-on-surface">
            College Comparison Engine
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl leading-relaxed">
            Select up to 3 colleges to compare tuition fees, NIRF ranks, average CTC placement offers, and degree programs.
          </p>
        </div>

        {/* Dynamic comparison states */}
        {isLoading ? (
          <div className="bg-surface rounded-2xl border border-border-subtle p-8 flex flex-col gap-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        ) : displayColleges.length > 0 ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs font-semibold text-outline uppercase tracking-wider tabular-nums">
                Comparing {displayColleges.length} of 3 Universities
              </p>
              
              <div className="flex items-center gap-3 flex-wrap">
                {displayColleges.length < 3 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-1.5"
                  >
                    <Plus size={13} />
                    <span>Add {3 - displayColleges.length} More</span>
                  </Button>
                )}

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-status-success/10 text-status-success border border-status-success/20 text-xs font-semibold">
                  <Trophy size={13} />
                  <span>Green cells mark top performance</span>
                </div>
              </div>
            </div>
            
            <CompareTable colleges={displayColleges} onRemove={handleRemoveCollege} />
          </div>
        ) : (
          <div className="bg-surface border border-border-subtle p-10 sm:p-14 text-center rounded-2xl flex flex-col items-center gap-6 max-w-2xl mx-auto w-full">
            <div className="h-16 w-16 rounded-2xl bg-surface-muted border border-border-subtle flex items-center justify-center text-primary">
              <GitCompare size={30} />
            </div>

            <div className="flex flex-col gap-2 max-w-md">
              <h3 className="font-display text-2xl font-semibold text-on-surface">No Colleges Selected</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Add up to 3 colleges side by side to evaluate tuition fees, NIRF ranks, and CTC placement packages.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <Button
                variant="primary"
                onClick={() => setIsAddModalOpen(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                <span>Add College to Compare</span>
              </Button>

              <Link href="/colleges" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto">
                  Browse Directory
                </Button>
              </Link>
            </div>

            <div className="pt-6 border-t border-border-subtle w-full flex flex-col items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                Popular Comparisons
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => router.push('/compare?ids=1,2,3')}
                  className="px-3 py-1.5 rounded-lg bg-surface-muted hover:bg-border-subtle/70 text-xs font-semibold text-on-surface transition-colors border border-border-subtle active:scale-[0.97] cursor-pointer"
                >
                  IIT Bombay vs BITS Pilani vs NIT Trichy
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/compare?ids=1,4')}
                  className="px-3 py-1.5 rounded-lg bg-surface-muted hover:bg-border-subtle/70 text-xs font-semibold text-on-surface transition-colors border border-border-subtle active:scale-[0.97] cursor-pointer"
                >
                  IIT Bombay vs IIIT Hyderabad
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/compare?ids=5,6')}
                  className="px-3 py-1.5 rounded-lg bg-surface-muted hover:bg-border-subtle/70 text-xs font-semibold text-on-surface transition-colors border border-border-subtle active:scale-[0.97] cursor-pointer"
                >
                  DTU Delhi vs COEP Pune
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL PICKER TO ADD COLLEGES */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Select a University to Compare"
        >
          <div className="flex flex-col gap-4 py-1">
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search college name, state, or type..."
                aria-label="Search colleges to compare"
                className="w-full h-10 pl-10 pr-4 bg-background border border-border-subtle rounded-xl text-sm text-on-surface placeholder:text-outline outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredPickerColleges.map((col) => {
                const isSelected = collegeIds.includes(col.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    disabled={isSelected}
                    onClick={() => {
                      handleAddCollege(col.id);
                      toast.success(`Added ${col.name}`);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-surface-muted border-border-subtle opacity-60 cursor-not-allowed'
                        : 'bg-surface border-border-subtle hover:border-primary/40 hover:bg-surface-muted/60 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 bg-surface rounded-lg p-1 border border-border-subtle flex items-center justify-center shrink-0">
                        {col.logo_url ? (
                          <Image src={col.logo_url} alt="" width={36} height={36} className="h-full w-full object-contain rounded" />
                        ) : (
                          <Landmark size={18} className="text-outline" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h5 className="text-sm font-semibold text-on-surface leading-snug truncate">{col.name}</h5>
                        <p className="text-xs text-outline truncate font-mono tabular-nums">{col.location} • NIRF #{col.ranking || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-success bg-status-success/10 px-2 py-1 rounded-md">
                          <Check size={13} /> Added
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-lg">
                          + Add
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Modal>

      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <React.Suspense fallback={
      <div className="flex-grow bg-background py-24 min-h-screen flex items-center justify-center">
        <div className="text-sm font-medium text-outline">Loading comparison matrix...</div>
      </div>
    }>
      <CompareContent />
    </React.Suspense>
  );
}


