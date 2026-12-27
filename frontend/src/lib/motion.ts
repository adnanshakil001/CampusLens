'use client';

/**
 * Motion contract tokens — single source of truth for JS animation values.
 * CSS counterparts live in globals.css (`--ease-out`).
 */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const DURATION = {
  micro: 0.16,
  menu: 0.2,
  reveal: 0.4,
} as const;

export const SPRING = {
  stiffness: 300,
  damping: 30,
} as const;

export const REVEAL_MOTION = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: DURATION.reveal, ease: EASE_OUT },
} as const;

export const VIEWPORT_REVEAL = {
  once: true,
  margin: '-10% 0px',
} as const;

export const STAGGER_STEP = 0.05;

export function revealDelay(index: number, max = 0.25): number {
  return Math.min(index * STAGGER_STEP, max);
}
