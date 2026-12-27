'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { usePredictorExams } from '@/hooks/usePredictor';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

/** Mini rank form inside the Predictor bento tile; hands off to /predictor URL state. */
export const PredictorMiniForm: React.FC = () => {
  const router = useRouter();
  const { data: exams, isLoading, isError } = usePredictorExams();
  const [exam, setExam] = React.useState('');
  const [rank, setRank] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const selectedExam = exam || exams?.[0] || '';
  const examOptions = React.useMemo(
    () => (exams ?? []).map((item) => ({ value: item, label: item })),
    [exams]
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!selectedExam) {
      setError('Choose an entrance exam to continue.');
      return;
    }
    const trimmed = rank.trim();
    if (!/^[1-9]\d*$/.test(trimmed)) {
      setError('Enter a valid positive rank.');
      return;
    }

    const params = new URLSearchParams({
      exam: selectedExam,
      rank: String(Number(trimmed)),
      category: 'General',
      quota: 'AI',
    });
    router.push(`/predictor?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_150px]">
        <div className="min-w-0">
          {isLoading ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-on-surface-variant">Entrance exam</span>
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ) : (
            <Select
              label="Entrance exam"
              options={examOptions}
              value={selectedExam}
              onChange={(event) => setExam(event.target.value)}
              disabled={isError || !exams || exams.length === 0}
            />
          )}
        </div>
        <Input
          label="Your rank"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          placeholder="e.g. 2500"
          value={rank}
          onChange={(event) => {
            setRank(event.target.value);
            if (error) setError(null);
          }}
          className="font-mono tabular-nums"
        />
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" size="md" disabled={isLoading || isError || !selectedExam}>
          <span>Predict my colleges</span>
          <ArrowRight aria-hidden="true" size={15} />
        </Button>
        <p className="text-xs text-on-surface-variant">Defaults to General · All India quota.</p>
      </div>
    </form>
  );
};
