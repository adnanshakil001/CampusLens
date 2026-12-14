'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { GraduationCap, ShieldAlert, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();

  // Form states
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    if (!fullName || !email || !password) {
      setError('Please fill in all registration fields.');
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setIsLoading(false);
      return;
    }

    try {
      // Direct Express POST registration
      const data = await apiFetch<{ token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password,
        }),
      });

      if (data && data.token) {
        // Auto-signin after successful registration!
        const signinRes = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });

        if (signinRes?.error) {
          router.push('/auth/login?registered=true');
        } else {
          toast.success('Account created');
          router.push('/dashboard');
          router.refresh();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-grow bg-background flex items-center justify-center py-16 px-4 min-h-screen">
      <Card hoverable={false} className="bg-surface border-border-subtle p-8 rounded-2xl shadow-sm max-w-md w-full flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2.5">
          <div className="h-11 w-11 rounded-xl bg-primary flex items-center justify-center text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-on-surface">
            Create your Account
          </h1>
          <p className="text-sm text-on-surface-variant max-w-xs leading-relaxed">
            Start saving colleges and comparing institutions side by side.
          </p>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Your Full Name"
            placeholder="Aarav Sharma"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <Input
            label="Email Address"
            placeholder="student@example.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Choose Password"
            placeholder="••••••••"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <div className="flex items-start gap-2 p-3 bg-error/5 text-error rounded-lg text-xs font-semibold">
              <ShieldAlert size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button variant="primary" type="submit" isLoading={isLoading} className="w-full mt-2 flex items-center justify-center gap-1.5">
            <span>Create Account</span>
            <ArrowRight size={16} />
          </Button>
        </form>

        <hr className="border-border-subtle" />

        {/* Signin Redirect */}
        <p className="text-sm font-semibold text-on-surface-variant text-center">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-secondary hover:text-secondary-container font-extrabold transition-colors">
            Sign In Instead
          </Link>
        </p>

      </Card>
    </div>
  );
}
