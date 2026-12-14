'use client';

import * as React from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useSavedColleges, useUnsaveCollegeAction } from '@/hooks/useUser';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Heart, GraduationCap, ArrowRight, UserCheck, ShieldAlert, Landmark } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  // Redirect to sign in if not authenticated
  React.useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  // Fetch saved colleges using mutation token
  const token = session?.user?.accessToken;
  const { data: savedColleges, isLoading } = useSavedColleges(token);
  const unsaveMutation = useUnsaveCollegeAction();

  const handleUnsaveToggle = async (id: number) => {
    if (!token) return;
    try {
      await unsaveMutation.mutateAsync({
        collegeId: id,
        token,
      });
      toast('Removed from saved colleges');
    } catch {
      toast.error('Failed to remove college');
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex-grow bg-background py-12 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 flex flex-col gap-6">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex-grow bg-background flex flex-col items-center justify-center p-12 min-h-screen">
        <ShieldAlert size={40} className="text-error mb-4" />
        <h3 className="font-display text-2xl font-semibold text-on-surface">Access Denied</h3>
        <p className="text-sm text-on-surface-variant mt-2 text-center max-w-xs">
          You must be logged in to view your dashboard profile.
        </p>
        <Link href="/auth/login" className="mt-6">
          <Button variant="primary">Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-background py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Profile Welcome Banner Card */}
        <Card hoverable={false} className="bg-primary text-white p-7 rounded-2xl border-primary flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 bg-white/15 rounded-2xl flex items-center justify-center border border-white/20 text-white font-semibold text-xl uppercase shrink-0">
              {session.user.name?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-semibold">{session.user.name}</h1>
                <UserCheck size={16} className="text-emerald-300" />
              </div>
              <p className="text-sm text-white/75 mt-0.5">{session.user.email}</p>
            </div>
          </div>

          <div className="shrink-0 flex gap-3">
            <Link href="/colleges">
              <Button variant="secondary" className="flex items-center gap-1.5">
                <span>Browse Directory</span>
                <ArrowRight size={15} />
              </Button>
            </Link>
          </div>
        </Card>

        {/* Dashboard Panels Layout */}
        <div className="flex flex-col gap-4">
          <h3 className="text-base font-bold text-on-surface-variant flex items-center gap-2 uppercase tracking-wider pl-2">
            <Heart size={18} className="text-secondary fill-secondary" />
            My Saved Colleges ({savedColleges?.length || 0})
          </h3>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-72 w-full rounded-xl" />
              ))}
            </div>
          ) : savedColleges && savedColleges.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedColleges.map((college) => {
                const formatFees = (amount: number) => {
                  if (amount >= 100000) {
                    return `₹${(amount / 100000).toFixed(2)} Lakhs`;
                  }
                  return `₹${amount.toLocaleString('en-IN')}`;
                };
                return (
                  <Card key={college.id} className="bg-surface border-border-subtle p-5 rounded-2xl flex flex-col h-full justify-between gap-5 group">
                    <div className="flex gap-4 min-w-0">
                      <div className="h-12 w-12 border border-border-subtle p-1 bg-surface rounded-xl shrink-0 flex items-center justify-center">
                        {college.logo_url ? (
                          <Image src={college.logo_url} alt="" width={40} height={40} className="h-full w-full object-contain rounded-lg" />
                        ) : (
                          <GraduationCap size={22} className="text-outline" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-base font-semibold text-on-surface line-clamp-1 leading-snug group-hover:text-primary transition-colors">
                          {college.name}
                        </h4>
                        <p className="text-xs text-on-surface-variant mt-1 truncate">{college.location}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border-subtle pt-4 mt-auto">
                      <span className="text-xs font-mono font-semibold text-primary tabular-nums">{formatFees(college.fees)} / yr</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUnsaveToggle(college.id)}
                          className="text-error hover:bg-error/5"
                        >
                          Remove
                        </Button>
                        <Link href={`/colleges/${college.slug}`}>
                          <Button variant="primary" size="sm">
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="bg-surface border border-border-subtle p-14 text-center rounded-2xl flex flex-col items-center gap-4 max-w-2xl mx-auto w-full">
              <Landmark size={40} className="text-outline" />
              <h4 className="font-display text-xl font-semibold text-on-surface">No Saved Colleges</h4>
              <p className="text-sm text-on-surface-variant max-w-sm">
                You haven&apos;t bookmarked any colleges yet. Explore the directory and save colleges to compare them here.
              </p>
              <Link href="/colleges">
                <Button variant="outline">Explore Directory</Button>
              </Link>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
