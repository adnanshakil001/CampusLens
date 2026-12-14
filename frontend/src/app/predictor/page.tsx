'use client';

import * as React from 'react';
import Image from 'next/image';
import { usePredictorExams, usePredictColleges } from '@/hooks/usePredictor';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { GraduationCap, AlertCircle, MapPin, ChevronRight, BookOpen, ShieldAlert, Calculator } from 'lucide-react';
import Link from 'next/link';

export default function PredictorPage() {
  const { data: exams, isLoading: isExamsLoading } = usePredictorExams();
  const predictMutation = usePredictColleges();

  // Form states
  const [exam, setExam] = React.useState('');
  const [rank, setRank] = React.useState('');
  const [category, setCategory] = React.useState('General');
  const [quota, setQuota] = React.useState('AI');
  const [error, setError] = React.useState<string | null>(null);

  const selectedExam = exam || exams?.[0] || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const userRank = Number(rank);
    if (!selectedExam || isNaN(userRank) || userRank <= 0) {
      setError('Please enter a valid positive rank.');
      return;
    }

    try {
      await predictMutation.mutateAsync({
        exam: selectedExam,
        rank: userRank,
        category,
        quota,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed. Try again.');
    }
  };

  const categoryOptions = [
    { value: 'General', label: 'General / Open' },
    { value: 'OBC', label: 'OBC' },
    { value: 'SC', label: 'SC' },
    { value: 'ST', label: 'ST' },
    { value: 'EWS', label: 'EWS' },
  ];

  const quotaOptions = [
    { value: 'AI', label: 'All India (AI)' },
    { value: 'HS', label: 'Home State (HS)' },
  ];

  const examOptions = React.useMemo(() => {
    if (!exams) return [];
    return exams.map((ex) => ({ value: ex, label: ex }));
  }, [exams]);

  return (
    <div className="flex-grow bg-background py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Title Details */}
        <div className="flex flex-col gap-2 pb-6 border-b border-border-subtle">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Admission Predictor
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-on-surface">
            Rank &amp; Cutoff Predictor
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant max-w-xl leading-relaxed">
            Enter your exam rank, category, and quota to see which institutes and branches fall inside your cutoff brackets.
          </p>
        </div>

        {/* Predictor Form & Matches Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Inputs Panel */}
          <div className="lg:col-span-1">
            <Card hoverable={false} className="bg-surface border-border-subtle p-6 rounded-2xl flex flex-col gap-5">
              <h2 className="text-base font-semibold text-on-surface pb-3 border-b border-border-subtle flex items-center gap-2">
                <Calculator size={16} className="text-secondary" />
                <span>Rank Calculator</span>
              </h2>

              {isExamsLoading ? (
                <div className="h-10 bg-surface-muted animate-pulse rounded" />
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <Select
                    label="Entrance Exam"
                    options={examOptions}
                    value={selectedExam}
                    onChange={(e) => setExam(e.target.value)}
                  />

                  <Input
                    label="Enter Your Rank / Score"
                    placeholder="e.g. 2500"
                    type="number"
                    value={rank}
                    onChange={(e) => setRank(e.target.value)}
                  />

                  <Select
                    label="Caste Category"
                    options={categoryOptions}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />

                  <Select
                    label="Home State Quota"
                    options={quotaOptions}
                    value={quota}
                    onChange={(e) => setQuota(e.target.value)}
                  />

                  {error && (
                    <div className="flex items-start gap-2 p-3 bg-error/5 text-error rounded-lg text-xs font-semibold">
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    variant="primary"
                    type="submit"
                    isLoading={predictMutation.isPending}
                    className="w-full mt-2"
                  >
                    Predict Colleges
                  </Button>
                </form>
              )}
            </Card>
          </div>

          {/* Matches Output List */}
          <div className="lg:col-span-2">
            {predictMutation.isSuccess && predictMutation.data ? (
              predictMutation.data.length > 0 ? (
                <div className="flex flex-col gap-5">
                  <p className="text-xs font-semibold text-outline uppercase tracking-wider tabular-nums">
                    Found {predictMutation.data.length} Matching Options
                  </p>

                  <div className="flex flex-col gap-4">
                    {predictMutation.data.map((pred) => (
                      <Card
                        key={pred.id}
                        className="bg-surface border-border-subtle p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
                      >
                        <div className="flex gap-4 min-w-0">
                          <div className="h-12 w-12 border border-border-subtle bg-surface p-1 rounded-xl shrink-0 flex items-center justify-center">
                            {pred.logo_url ? (
                              <Image src={pred.logo_url} alt="" width={40} height={40} className="h-full w-full object-contain rounded-lg" />
                            ) : (
                              <GraduationCap size={22} className="text-outline" />
                            )}
                          </div>

                          <div className="flex flex-col gap-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={
                                  pred.chance === 'Safe'
                                    ? 'success'
                                    : pred.chance === 'Target'
                                    ? 'primary'
                                    : 'secondary'
                                }
                              >
                                {pred.chance} Chance
                              </Badge>
                              <span className="text-xs font-mono font-medium text-outline tabular-nums">
                                Cutoff: {pred.rank_cutoff} (2025)
                              </span>
                            </div>

                            <h3 className="text-base font-semibold text-on-surface leading-snug">
                              {pred.branch}
                            </h3>
                            
                            <p className="text-xs font-medium text-on-surface-variant flex items-center gap-1 truncate">
                              <MapPin size={12} className="text-outline shrink-0" />
                              <span className="truncate">{pred.college_name} · {pred.location}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:flex-col md:items-end gap-3 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 border-border-subtle">
                          <div className="text-left md:text-right">
                            <p className="text-[11px] font-semibold text-outline uppercase tracking-wider">Annual Fee</p>
                            <p className="text-sm font-mono font-semibold text-primary tabular-nums">
                              ₹{(pred.fees / 100000).toFixed(2)}L
                            </p>
                          </div>
                          
                          <Link href={`/colleges/${pred.college_slug}`}>
                            <Button variant="outline" size="sm" className="flex items-center gap-1">
                              <span>College Info</span>
                              <ChevronRight size={14} />
                            </Button>
                          </Link>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-surface border border-border-subtle p-14 text-center rounded-2xl flex flex-col items-center gap-3">
                  <ShieldAlert size={40} className="text-outline" />
                  <h3 className="font-display text-xl font-semibold text-on-surface">No Predictions Match</h3>
                  <p className="text-sm text-on-surface-variant max-w-sm">
                    Your entered rank is above the recorded closing cutoffs for the selected category and quota.
                  </p>
                </div>
              )
            ) : (
              <div className="bg-surface border border-border-subtle p-14 text-center rounded-2xl flex flex-col items-center gap-3 h-full justify-center">
                <BookOpen size={40} className="text-outline" />
                <h3 className="font-display text-xl font-semibold text-on-surface">Predictions Console</h3>
                <p className="text-sm text-on-surface-variant max-w-sm">
                  Enter your entrance exam, rank, category, and quota in the calculator to view eligible colleges and branches.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
