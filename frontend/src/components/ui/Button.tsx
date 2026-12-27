import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { buttonStyles, type ButtonSize, type ButtonVariant } from '@/lib/button-styles';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, type, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={buttonStyles({
          variant: variant as ButtonVariant,
          size: size as ButtonSize,
          className,
        })}
        {...props}
      >
        {isLoading && <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
