'use client';

import * as React from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';

/**
 * Single LazyMotion provider for the app. `domAnimation` covers the entrance,
 * stagger and bar animations used across routes; layout animations are not
 * needed (the Tabs indicator animates with a CSS transform).
 */
export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
};
