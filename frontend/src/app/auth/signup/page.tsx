'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { ArrowRight, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { AuthPageFallback, AuthShell } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';
import { buildAuthHref, sanitizeCallbackUrl } from '@/lib/auth-redirect';

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get('callbackUrl'), '/dashboard');

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Fill in your name, email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiFetch<{ token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        }),
      });

      if (!data?.token) {
        setError('Registration did not return a session token. Try signing in instead.');
        return;
      }

      // Auto-signin after successful registration, preserving the callback.
      const signinRes = await signIn('credentials', {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (signinRes?.error) {
        router.push(buildAuthHref('/auth/login', callbackUrl, { registered: 'true' }));
      } else {
        toast.success('Account created');
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Create account"
      title="Start a shortlist worth keeping."
      description="An account keeps saved colleges, votes and rank checks together across devices."
      footer={
        <p className="text-center text-sm text-on-surface-variant">
          Already have an account?{' '}
          <Link
            href={buildAuthHref('/auth/login', callbackUrl)}
            className="font-semibold text-primary-text underline underline-offset-4 transition-colors hover:decoration-2"
          >
            Sign in instead
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Aarav Sharma"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
        />

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="student@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby="signup-password-help"
            className="pr-12"
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((value) => !value)}
            className="absolute bottom-0 right-1 inline-flex h-11 w-10 cursor-pointer items-center justify-center rounded-lg text-on-surface-variant transition-colors duration-150 ease-[var(--ease-out)] hover:bg-surface-muted hover:text-on-surface"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" size={16} />
            ) : (
              <Eye aria-hidden="true" size={16} />
            )}
          </button>
        </div>
        <p id="signup-password-help" className="-mt-2 text-xs leading-relaxed text-outline">
          At least 6 characters.
        </p>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-xs font-medium leading-relaxed text-error"
          >
            <ShieldAlert aria-hidden="true" size={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <Button variant="primary" type="submit" isLoading={isLoading} className="mt-1 w-full">
          <span>Create account</span>
          <ArrowRight aria-hidden="true" size={16} />
        </Button>
      </form>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <React.Suspense fallback={<AuthPageFallback />}>
      <SignupForm />
    </React.Suspense>
  );
}
