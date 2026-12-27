import * as React from 'react';
import { PageLoading } from '@/components/layout/PageLoading';

export default function PredictorLoading() {
  return <PageLoading variant="predictor" label="Loading the rank predictor…" />;
}
