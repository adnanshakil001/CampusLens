'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Toaster } from 'sonner';

const toasterVars = {
  '--normal-bg': 'var(--surface)',
  '--normal-text': 'var(--on-surface)',
  '--normal-border': 'var(--border-subtle)',
  '--border-radius': '12px',
} as React.CSSProperties;

/**
 * Sonner toaster that follows the next-themes class strategy so toasts match
 * the active light/dark tokens instead of the OS preference alone.
 */
export const ThemedToaster: React.FC = () => {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="bottom-right"
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      style={toasterVars}
      toastOptions={{
        style: {
          fontFamily: 'var(--font-inter), ui-sans-serif, system-ui, sans-serif',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
          background: 'var(--surface)',
          color: 'var(--on-surface)',
          boxShadow: 'var(--shadow-lift)',
        },
      }}
    />
  );
};
