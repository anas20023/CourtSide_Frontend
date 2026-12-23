'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function dashboardForRole(role: unknown) {
  return role === 'admin' || role === 'provider' || role === 'player' ? role : 'player';
}

function Field({
  id,
  label,
  type = 'text',
  autoComplete,
  required = true,
}: Readonly<{
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}>) {
  return (
    <Label className="mt-3 block" htmlFor={id}>
      {label}
      <Input
        className="mt-1.5 h-11 rounded-lg"
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        minLength={type === 'password' ? 8 : undefined}
        required={required}
      />
    </Label>
  );
}

function courtDestination() {
  const params = new URLSearchParams(window.location.search);
  const court = params.get('court');
  const day = params.get('date');
  if (!court || !/^[-\w]+$/.test(court)) return null;
  return '/courts/' + court + (day ? '?date=' + encodeURIComponent(day) : '');
}

function AuthForm({ register }: { register: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState<'email' | 'google' | null>(null);

  async function google() {
    if (pending) return;
    setPending('google');
    try {
      const { data, error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: courtDestination() ?? '/dashboard',
        errorCallbackURL: '/auth-error?from=' + (register ? 'register' : 'login'),
      });
      if (error || !data?.url) throw new Error();
    } catch {
      setPending(null);
      toast.error('Could not connect to Google. Try again or use your email.');
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')),
      password = String(form.get('password'));
    if (register && password !== form.get('confirmPassword'))
      return void toast.error('Passwords do not match.');
    setPending('email');
    try {
      const { data, error } = register
        ? await authClient.signUp.email({ name: String(form.get('name')), email, password })
        : await authClient.signIn.email({ email, password, rememberMe: true });
      if (error) {
        toast.error(
          error.message ||
            (register ? 'Could not create your account.' : 'Check your email and password.'),
        );
        setPending(null);
        return;
      }
      toast.success(register ? 'Account created successfully.' : 'Welcome back.');
      const role = (data?.user as { role?: unknown } | undefined)?.role;
      router.replace(courtDestination() ?? '/dashboard/' + dashboardForRole(role));
      router.refresh();
    } catch {
      setPending(null);
      toast.error('Could not reach CourtSide. Please try again.');
    }
  }
  return (
    <form onSubmit={submit}>
      <Button
        type="button"
        variant="secondary"
        loading={pending === 'google'}
        disabled={!!pending}
        onClick={google}
        className="h-11 w-full border border-[#747775] bg-white font-medium text-[#1f1f1f] hover:bg-[#f8fafd]"
      >
        {pending !== 'google' && (
          <Image src="/google.svg" alt="" width={18} height={18} unoptimized />
        )}
        Continue with Google
      </Button>
      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        or
      </div>
      {register && <Field id="name" label="Full name" autoComplete="name" />}
      <Field id="email" label="Email address" type="email" autoComplete="email" />
      <Field
        id="password"
        label="Password"
        type="password"
        autoComplete={register ? 'new-password' : 'current-password'}
      />
      {register && (
        <Field
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
        />
      )}
      <Button
        type="submit"
        className="mt-4 h-11 w-full"
        disabled={!!pending}
        loading={pending === 'email'}
      >
        {register ? 'Create account' : 'Sign in'}
      </Button>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {register ? 'Already have an account?' : 'New to CourtSide?'}{' '}
        <Link
          className="font-bold text-brand hover:underline"
          href={register ? '/login' : '/register'}
        >
          {register ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </form>
  );
}
export function LoginForm() {
  return <AuthForm register={false} />;
}
export function RegistrationForm() {
  return <AuthForm register />;
}
