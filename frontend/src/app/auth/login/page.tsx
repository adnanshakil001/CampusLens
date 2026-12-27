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
import { buildAuthHref, sanitizeCallbackUrl } from '@/lib/auth-redirect';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get('callbackUrl'), '/dashboard');
  const registered = searchParams.get('registered') === 'true';

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await signIn('credentials', {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError('Email or password is incorrect. Try again.');
      } else {
        toast.success('Welcome back to CampusLens');
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Sign in"
      title="Pick up where you left off."
      description="Save shortlisted colleges, vote on campus threads, and keep your rank predictions together."
      footer={
        <p className="text-center text-sm text-on-surface-variant">
          Don&apos;t have an account?{' '}
          <Link
            href={buildAuthHref('/auth/signup', callbackUrl)}
            className="font-semibold text-primary-text underline underline-offset-4 transition-colors hover:decoration-2"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {registered ? (
        <p
          role="status"
          className="rounded-xl border border-status-success/25 bg-status-success/10 px-3 py-2.5 text-xs font-medium leading-relaxed text-status-success"
        >
          Account created. Sign in to continue.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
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
          <span>Sign in</span>
          <ArrowRight aria-hidden="true" size={16} />
        </Button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<AuthPageFallback />}>
      <LoginForm />
    </React.Suspense>
  );
}
