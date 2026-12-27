'use client';

import * as React from 'react';
import { Dialog } from '@base-ui-components/react/dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className,
}) => {
  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop fixed inset-0 z-50 bg-on-surface/50" />
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Popup
            className={cn(
              'dialog-popup pointer-events-auto relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface text-on-surface shadow-[var(--shadow-lift)]',
              className
            )}
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border-subtle px-6 py-4">
              {title ? (
                <Dialog.Title className="font-display text-xl font-semibold leading-tight text-on-surface">
                  {title}
                </Dialog.Title>
              ) : (
                <Dialog.Title className="sr-only">Dialog</Dialog.Title>
              )}
              <Dialog.Close
                aria-label="Close dialog"
                className="-mr-1 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-on-surface-variant transition-[color,background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-muted hover:text-on-surface active:scale-95"
              >
                <X aria-hidden="true" size={18} />
              </Dialog.Close>
            </div>

            <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">
              {children}
            </div>
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
