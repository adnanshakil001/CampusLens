'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { buildAuthHref } from '@/lib/auth-redirect';
import { buttonStyles } from '@/lib/button-styles';

export interface SignInPromptProps {
  open: boolean;
  onClose: () => void;
  /** What the signed-out action will do, e.g. "Sign in to save this college". */
  title: string;
  description: string;
  /**
   * Validated same-origin return path, usually produced with `withIntent(...)`
   * so the pending action can resume once after authentication.
   */
  callbackUrl: string;
}

/**
 * Single consistent signed-out prompt used across the app. It never sends
 * users to /dashboard; both auth links return to the validated callbackUrl
 * with its one-shot intent intact.
 */
export const SignInPrompt: React.FC<SignInPromptProps> = ({
  open,
  onClose,
  title,
  description,
  callbackUrl,
}) => {
  const loginHref = buildAuthHref('/auth/login', callbackUrl);
  const signupHref = buildAuthHref('/auth/signup', callbackUrl);

  return (
    <Modal isOpen={open} onClose={onClose} title={title}>
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-relaxed text-on-surface-variant">{description}</p>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link href={loginHref} className={buttonStyles({ variant: 'primary', size: 'md' })}>
            <LogIn aria-hidden="true" size={16} />
            <span>Sign in to continue</span>
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
          <Link href={signupHref} className={buttonStyles({ variant: 'outline', size: 'md' })}>
            <UserPlus aria-hidden="true" size={16} />
            <span>Create an account</span>
          </Link>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <p className="text-xs leading-relaxed text-outline">
            You&apos;ll return to this page after signing in.
          </p>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Not now
          </Button>
        </div>
      </div>
    </Modal>
  );
};
