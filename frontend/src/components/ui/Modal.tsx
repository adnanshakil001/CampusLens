import * as React from 'react';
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
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-on-surface/50 backdrop-blur-xs animate-fade-in"
      />

      <div
        className={cn(
          'relative w-full max-w-lg bg-surface rounded-2xl shadow-xl border border-border-subtle p-6 overflow-hidden z-10 animate-scale-in',
          className
        )}
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-4">
          {title ? (
            <h3 className="text-lg font-bold text-on-surface leading-none">{title}</h3>
          ) : (
            <div />
          )}
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="text-outline hover:text-on-surface p-1.5 rounded-xl hover:bg-surface-muted transition-[color,background-color,transform] duration-150 active:scale-95 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto pr-1 custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};
