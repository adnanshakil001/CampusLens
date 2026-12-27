'use client';

import * as React from 'react';
import { Dialog } from '@base-ui-components/react/dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  side?: 'bottom' | 'right';
  id?: string;
}

/**
 * Mobile bottom sheet / slide-over built on Base UI Dialog for focus trapping,
 * Esc/outside dismissal, scroll lock and safe-area padding.
 */
export const Sheet: React.FC<SheetProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
  side = 'bottom',
  id,
}) => {
  const isRight = side === 'right';

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop fixed inset-0 z-50 bg-on-surface/45" />
        <div
          className={cn(
            'pointer-events-none fixed inset-0 z-50 flex',
            isRight ? 'items-stretch justify-end' : 'items-end justify-center'
          )}
        >
          <Dialog.Popup
            id={id}
            data-side={side}
            className={cn(
              'sheet-popup pointer-events-auto relative flex flex-col overflow-hidden border border-border-subtle bg-surface text-on-surface shadow-[var(--shadow-lift)]',
              isRight
                ? 'h-dvh w-full max-w-sm rounded-l-2xl border-r-0 pb-[env(safe-area-inset-bottom)]'
                : 'max-h-[88dvh] w-full max-w-xl rounded-t-2xl border-b-0 pb-[env(safe-area-inset-bottom)]',
              className
            )}
          >
            {!isRight && (
              <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border-subtle" />
            )}

            <div className="flex shrink-0 items-start justify-between gap-4 px-5 pb-3 pt-4">
              <div className="min-w-0">
                {title ? (
                  <Dialog.Title className="font-display text-xl font-semibold leading-tight text-on-surface">
                    {title}
                  </Dialog.Title>
                ) : (
                  <Dialog.Title className="sr-only">Panel</Dialog.Title>
                )}
                {description && (
                  <Dialog.Description className="mt-1 text-sm text-on-surface-variant">
                    {description}
                  </Dialog.Description>
                )}
              </div>
              <Dialog.Close
                aria-label="Close panel"
                className="-mr-1 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-on-surface-variant transition-[color,background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-muted hover:text-on-surface active:scale-95"
              >
                <X aria-hidden="true" size={18} />
              </Dialog.Close>
            </div>

            <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
              {children}
            </div>
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
