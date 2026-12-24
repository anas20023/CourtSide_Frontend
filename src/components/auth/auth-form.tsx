'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Suspense, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { authDestination } from '@/lib/auth-destination';
import { Skeleton } from '@/components/ui/skeleton';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    <Label className="mt-3 block">
      {label}
      <Input
        className="mt-1.5 h-11 rounded-lg"
        name={id}
        type={type}
        autoComplete={autoComplete}
        minLength={type === 'password' ? 8 : undefined}
        required={required}
      />
    </Label>
  );
}

// Next.js keeps hidden pages mounted. Clear credentials when leaving either form.
function resetOnHide(form: HTMLFormElement | null) {
  if (!form) return;
  const reset = () => form.reset();
  window.addEventListener('pagehide', reset);
  return () => {
    window.removeEventListener('pagehide', reset);
    reset();
  };
}

function AuthForm({ register }: { register: boolean }) {
  const search = useSearchParams();
  const { query } = authDestination(search);
  const dashboard = query ? '/dashboard?' + query : '/dashboard';
  const request = useRef<AbortController | null>(null);
  const [pending, setPending] = useState<'email' | 'google' | null>(null);
  const [message, setMessage] = useState('');

  async function authenticate(form?: FormData) {
    if (request.current) return;
    const name = String(form?.get('name') ?? '').trim();
    const email = String(form?.get('email') ?? '').trim();
    const password = String(form?.get('password') ?? '');
    if (form && register) {
      if (!name) return setMessage('Enter your full name.');
      if (password !== form.get('confirmPassword')) return setMessage('Passwords do not match.');
    }
    const controller = new AbortController();
    request.current = controller;
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    const fetchOptions = { signal };
    setMessage('');
    setPending(form ? 'email' : 'google');
    try {
      if (!form) {
        const { data, error } = await authClient.signIn.social({
          provider: 'google',
          disableRedirect: true,
          callbackURL: dashboard,
          errorCallbackURL:
            '/auth-error?from=' + (register ? 'register' : 'login') + (query ? '&' + query : ''),
          fetchOptions,
        });
        signal.throwIfAborted();
        if (error || !data?.url) throw new Error();
        window.location.assign(data.url);
        return;
      }

      const { data, error } = register
        ? await authClient.signUp.email({ name, email, password, fetchOptions })
        : await authClient.signIn.email({ email, password, rememberMe: true, fetchOptions });
      signal.throwIfAborted();
      if (error || !data?.user) {
        setMessage(
          error?.message ||
            (register ? 'Could not create your account.' : 'Check your email and password.'),
        );
        return;
      }
      if (!data.token) {
        setMessage('Check your email for a verification link, then sign in.');
        return;
      }
      window.location.replace(dashboard);
    } catch {
      if (controller.signal.aborted) return;
      if (signal.aborted) {
        setMessage(
          register && form
            ? 'Registration timed out. Try signing in before creating the account again.'
            : 'Sign-in timed out. Please try again.',
        );
        return;
      }
      setMessage(
        form
          ? 'Could not reach CourtSide. Please try again.'
          : 'Could not connect to Google. Try again or use your email.',
      );
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(null);
      }
    }
  }
  return (
    <form
      ref={resetOnHide}
      onReset={() => {
        request.current?.abort();
        request.current = null;
        setPending(null);
        setMessage('');
      }}
      aria-busy={!!pending}
      onChange={() => setMessage('')}
      onSubmit={(event) => {
        event.preventDefault();
        void authenticate(new FormData(event.currentTarget));
      }}
    >
      <fieldset disabled={!!pending} className="min-w-0">
        <Button
          type="button"
          variant="secondary"
          loading={pending === 'google'}
          disabled={!!pending}
          onClick={() => void authenticate()}
          className="h-11 w-full border border-[#747775] bg-white font-medium text-[#1f1f1f] hover:bg-[#f8fafd]"
        >
          {pending !== 'google' && (
            <Image src="/google.svg" alt="" width={18} height={18} unoptimized />
          )}
          {pending === 'google' ? 'Connecting to Google…' : 'Continue with Google'}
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
        {message && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {message}
          </p>
        )}
        <Button
          type="submit"
          className="mt-4 h-11 w-full"
          disabled={!!pending}
          loading={pending === 'email'}
        >
          {pending === 'email'
            ? register
              ? 'Creating account…'
              : 'Signing in…'
            : register
              ? 'Create account'
              : 'Sign in'}
        </Button>
      </fieldset>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {register ? 'Already have an account?' : 'New to CourtSide?'}{' '}
        <Link
          href={(register ? '/login' : '/register') + (query ? '?' + query : '')}
          className="font-bold text-brand hover:underline"
        >
          {register ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </form>
  );
}
export function FormWithDestination({ register }: { register: boolean }) {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full" />}>
      <AuthForm register={register} />
    </Suspense>
  );
}
