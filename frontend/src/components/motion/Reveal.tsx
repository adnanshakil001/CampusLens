'use client';

import * as React from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { EASE_OUT, REVEAL_MOTION, VIEWPORT_REVEAL } from '@/lib/motion';
import { cn } from '@/lib/cn';

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'article';
}

/**
 * Quiet reveal-on-view wrapper. Never wrap LCP candidates; content starts
 * visible immediately under prefers-reduced-motion.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  as = 'div',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = m[as];

  if (prefersReducedMotion) {
    const Tag = as;
    return (
      <Tag className={className} data-reveal>
        {children}
      </Tag>
    );
  }

  return (
    <MotionTag
      data-reveal
      className={cn(className)}
      initial={REVEAL_MOTION.initial}
      whileInView={REVEAL_MOTION.animate}
      viewport={VIEWPORT_REVEAL}
      transition={{
        duration: REVEAL_MOTION.transition.duration,
        ease: EASE_OUT,
        delay,
      }}
    >
      {children}
    </MotionTag>
  );
};
