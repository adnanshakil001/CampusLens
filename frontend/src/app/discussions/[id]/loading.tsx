import * as React from 'react';
import { PageLoading } from '@/components/layout/PageLoading';

export default function DiscussionDetailLoading() {
  return <PageLoading variant="discussion" label="Loading the discussion…" />;
}
