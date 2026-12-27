'use client';

import * as React from 'react';
import { FeaturedDirectoryView } from './FeaturedDirectoryView';

/**
 * Compatibility entry point with the original no-prop signature. The server
 * page renders FeaturedDirectoryView directly so it can seed the real feed.
 */
export const FeaturedDirectory: React.FC = () => {
  return <FeaturedDirectoryView />;
};
