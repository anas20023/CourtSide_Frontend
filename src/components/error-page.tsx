'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTransition } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';

const messages = {
  missing: [
    '404',
    'Page not found',
    'The link may be out of date. Browse courts to find a venue and check its schedule.',
  ],
  service: [
    '500',
    'We couldn’t load this page',
    'Try again in a moment. If you just submitted a booking, check My bookings before submitting it again.',
  ],
  courts: [
    'Court schedule',
    'Availability couldn’t load',
    'We couldn’t retrieve the latest times and prices. Try again to check available slots.',
  ],
  google: [
    'Google sign-in',
    'Sign-in wasn’t completed',
    'You can try Google again or continue with your email and password.',
  ],
};
export function ErrorPage({
  kind,
  retry,
  register = false,
  authQuery = '',
}: {
  kind: keyof typeof messages;
  retry?: () => void;
  register?: boolean;
  authQuery?: string;
}) {
  const [pending, start] = useTransition();
  const [label, title, copy] = messages[kind];
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-6 py-8 sm:px-12">
      <Link href="/" className="w-fit">
        <Image src="/navbar-logo.png" width={146} height={49} alt="CourtSide home" priority />
      </Link>
      <div className="my-auto grid items-center gap-10 py-12 md:grid-cols-[1.1fr_1fr] md:gap-16">
        <section>
          <p className="mb-4 text-sm font-semibold text-brand">{label}</p>
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">{copy}</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            {retry ? (
              <Button loading={pending} onClick={() => start(retry)}>
                <RefreshCw size={16} />
                Try again
              </Button>
            ) : (
              <Link
                className={buttonVariants()}
                href={
                  kind === 'google'
                    ? (register ? '/register' : '/login') + (authQuery ? '?' + authQuery : '')
                    : '/courts'
                }
              >
                {kind === 'google' ? (register ? 'Create account' : 'Sign in') : 'Browse courts'}
              </Link>
            )}
            <Link className={buttonVariants({ variant: 'ghost' })} href="/">
              <ArrowLeft size={16} />
              Home
            </Link>
          </div>
        </section>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 306"
          className="mx-auto w-full max-w-80 md:max-w-none"
        >
          <rect width="360" height="306" rx="24" fill="#0f3d2e" />
          <g fill="none" stroke="#e4efe6" strokeWidth="2">
            <path d="M26 42H334V264H26Z M26 62H334 M26 244H334 M49 42V264 M311 42V264 M121 42V264 M239 42V264 M26 153H121 M239 153H334" />
            <path d="M180 30V276" strokeDasharray="4 4" opacity=".6" />
          </g>
          <path
            d="M77 201Q149 62 252 121"
            fill="none"
            stroke="#c1f36d"
            strokeWidth="3"
            strokeDasharray="4 8"
            strokeLinecap="round"
          />
          <g transform="translate(267 128) rotate(120)">
            <path d="M-8 0L-19 -36Q0 -44 19 -36L8 0Z" fill="white" />
            <path d="M-8 -38L-4 -4 M8 -38L4 -4 M-11 -9H11" stroke="#0f3d2e" strokeWidth="2" />
            <path fill="#c1f36d" d="M-9 2H9V5A9 9 0 0 1 -9 5Z" />
          </g>
        </svg>
      </div>
    </main>
  );
}
