'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CircleCheck, Clock3, CircleAlert, LoaderCircle } from 'lucide-react';
import { Brand } from '@/components/landing/brand';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { authClient } from '@/lib/auth-client';
import { getPublicCourt } from '@/lib/public-courts';
import { dateTime, getBookings, money, type Booking } from '@/lib/payments';
import { usePayment } from './use-payment';
import { Billing } from './billing';

const bookings = '/dashboard/player?view=bookings';
const history = '/dashboard/player?view=payments';
const titles = {
  ready: 'Payment not started',
  resume: 'Payment confirmation pending',
  checking: 'Payment confirmation pending',
  paid: 'Payment successful',
  review: 'Payment under review',
  failed: 'Payment failed',
  cancelled: 'Payment cancelled',
  refunded: 'Payment refunded',
  closed: 'Reservation closed',
  unsupported: 'Online payment unavailable',
};

export function Verifying() {
  return (
    <div role="status" className="mx-auto max-w-lg px-5 py-24 text-center">
      <LoaderCircle aria-hidden className="mx-auto mb-4 animate-spin motion-reduce:animate-none" />
      <p className="font-bold">Verifying your payment…</p>
      <p className="mt-2 text-sm">We’re checking your booking and payment records.</p>
    </div>
  );
}
export function PaymentScreen({ id, checkout = false }: { id?: string; checkout?: boolean }) {
  const { data: session, isPending } = authClient.useSession();
  const valid = id && /^[a-zA-Z0-9_-]{1,128}$/.test(id);
  return (
    <main className="payment-surface min-h-screen bg-court-wash px-4 py-6 text-foreground wrap-anywhere sm:py-10">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link href="/">
            <Brand className="w-32 dark:rounded-sm dark:bg-primary dark:p-1.5" />
          </Link>
          <Link className={buttonVariants({ size: 'sm', variant: 'secondary' })} href={bookings}>
            My bookings
          </Link>
        </header>
        {!valid ? (
          <Notice title={id ? 'Invalid booking reference' : 'Payment confirmation pending'}>
            Open your payment history to check the booking before making another payment.
          </Notice>
        ) : isPending ? (
          <Verifying />
        ) : !session ? (
          <Notice title="Sign in to check your payment">
            <Link href="/login" className="underline">
              Sign in
            </Link>{' '}
            and open your payments.
          </Notice>
        ) : session.user.role !== 'player' && session.user.role !== 'user' ? (
          <Notice title="Player account required">
            Sign in with the account used for this booking.
          </Notice>
        ) : (
          <PaymentDetails key={session.user.id + ':' + id} id={id} checkout={checkout} />
        )}
      </div>
    </main>
  );
}
function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="mx-auto max-w-lg bg-card">
      <CardContent className="grid gap-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <div>{children}</div>
        <Link href={history} className={buttonVariants({ variant: 'secondary' })}>
          Payment history
        </Link>
      </CardContent>
    </Card>
  );
}

// The booking list includes the dated slot. Payment status only includes the hold.
function useBooking(id: string, archived: boolean | undefined) {
  const [booking, setBooking] = useState<Booking>();
  const [image, setImage] = useState('');
  const [failed, setFailed] = useState(false);
  const [revision, retry] = useState(0);
  useEffect(() => {
    if (archived === undefined) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      for (let page = 1; !signal.aborted; page++) {
        const { items, meta } = await getBookings(page, archived === true, signal, 50);
        const item = items.find((b) => b.id === id);
        if (signal.aborted) return;
        if (item) {
          setBooking(item);
          setFailed(false);
          if (item.courtSlot && item.bookingDate) {
            const court = await getPublicCourt(
              item.courtSlot.court.id,
              item.bookingDate.slice(0, 10),
            ).catch(() => null);
            const url = court?.images[0]?.url;
            if (!signal.aborted && url?.startsWith('https://ik.imagekit.io/')) setImage(url);
          }
          return;
        }
        if (page >= meta.totalPages) break;
      }
      if (!signal.aborted) setFailed(true);
    }
    load().catch(() => {
      if (!signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [id, archived, revision]);
  return {
    booking,
    image,
    failed,
    retry: () => {
      setFailed(false);
      retry((n) => n + 1);
    },
  };
}

function PaymentDetails({ id, checkout }: { id: string; checkout: boolean }) {
  const { payment, state: recordState, now, seconds, busy, error, check } = usePayment(id);
  const [submitting, setSubmitting] = useState(false);
  const status = payment?.booking.status;
  const { booking, image, failed, retry } = useBooking(
    id,
    status && ['CANCELLED', 'EXPIRED', 'COMPLETED'].includes(status),
  );
  if (!payment || !recordState)
    return busy ? (
      <Verifying />
    ) : (
      <Notice title="Unable to verify payment">
        <p role="alert">{error}</p>
        <Button className="mt-4" onClick={() => check()}>
          Check again
        </Button>
        <Link className="ml-3 underline" href="/login">
          Sign in
        </Link>
      </Notice>
    );
  const slot = booking?.courtSlot;
  const unavailable =
    booking && (!slot || !booking.bookingDate || !(Date.parse(slot.startsAt) > now));
  const state =
    unavailable && recordState === 'resume'
      ? 'checking'
      : unavailable && ['ready', 'failed', 'cancelled'].includes(recordState)
        ? 'closed'
        : recordState;
  const pending = state === 'resume' || state === 'checking';
  const payable = ['ready', 'resume', 'cancelled', 'failed'].includes(state);
  const showForm = checkout && payable;
  const Icon = state === 'paid' ? CircleCheck : pending || state === 'ready' ? Clock3 : CircleAlert;
  const remaining = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  const archived = ['CANCELLED', 'EXPIRED', 'COMPLETED'].includes(payment.booking.status);
  return (
    <div
      className={showForm ? 'grid items-start gap-5 md:grid-cols-[.9fr_1.1fr]' : 'mx-auto max-w-lg'}
    >
      <Card className="min-w-0 bg-card">
        <CardContent className="grid grid-cols-1 gap-4 text-sm">
          <div className="flex items-center gap-3">
            <Icon className="shrink-0 text-brand" aria-hidden />
            <h1 className="text-2xl font-bold tracking-tight" aria-live="polite">
              {showForm && state === 'ready' ? 'Checkout' : titles[state]}
            </h1>
          </div>
          {state === 'paid' && status === 'PAID' && (
            <p>Payment received. Your booking is awaiting provider approval.</p>
          )}
          {state === 'review' && (
            <p role="alert">
              Your payment needs manual verification. Please do not pay again.{' '}
              <Link className="underline" href="/contact">
                Contact support
              </Link>
            </p>
          )}
          {pending && (
            <p>
              We’re waiting for confirmation. If you already paid, check again before taking any
              other action.
            </p>
          )}
          {state === 'failed' && (
            <p>The last payment attempt failed. You can retry while the reservation is active.</p>
          )}
          {state === 'closed' && <p>This reservation is no longer available for payment.</p>}
          {state === 'unsupported' && (
            <p>Online checkout requires a booking of at least BDT 10 in Bangladeshi taka.</p>
          )}
          {status === 'PENDING' && (payable || (pending && seconds > 0 && !unavailable)) && (
            <div className="rounded-md bg-accent p-3 text-accent-foreground">
              <p className="font-semibold tabular-nums">
                Reservation expires in <span role="timer">{remaining}</span>
              </p>
              {seconds <= 120 && <p className="font-bold">Two minutes or less remaining.</p>}
              <p className="text-xs">{dateTime(payment.booking.holdExpiresAt)} · Dhaka</p>
            </div>
          )}
          {pending && (!seconds || unavailable) && (
            <p>The slot is no longer payable. Check the transaction before booking again.</p>
          )}
          {image && (
            <Image
              src={image}
              width={640}
              height={320}
              alt=""
              className="aspect-2/1 w-full rounded-md object-cover"
            />
          )}
          {slot && booking.bookingDate && (
            <div>
              <h2 className="text-lg font-bold">{slot.court.name}</h2>
              <p className="mb-2 text-muted-foreground">
                {slot.court.address} · {slot.court.area}
              </p>
              <p>
                {dateTime(slot.startsAt)} – {dateTime(slot.endsAt)} (Dhaka)
              </p>
              <p>{(Date.parse(slot.endsAt) - Date.parse(slot.startsAt)) / 60000} minutes</p>
              <p className="mt-3 font-semibold">{booking.user.name}</p>
              <p>{booking.user.email}</p>
            </div>
          )}
          {failed && (
            <Button variant="secondary" onClick={retry}>
              Reload booking details
            </Button>
          )}
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t pt-4 [&_dd]:text-right">
            <dt>Reference</dt>
            <dd>{id}</dd>
            <dt>Booking</dt>
            <dd>
              <Badge>{status}</Badge>
            </dd>
            <dt>Payment</dt>
            <dd>
              <Badge>{payment.status}</Badge>
            </dd>
            {payment.paidAt && (
              <>
                <dt>Paid on</dt>
                <dd>{dateTime(payment.paidAt)}</dd>
              </>
            )}
            <dt>Court booking</dt>
            <dd className="text-lg font-bold">{money(payment)}</dd>
          </dl>
          {error && <p role="alert">{error}</p>}
          {(pending || error) && (
            <Button disabled={submitting} loading={busy} onClick={() => check(pending)}>
              Check again
            </Button>
          )}
          {!checkout && payable && slot && !busy && !error && (
            <Link className={buttonVariants()} href={'/checkout/' + encodeURIComponent(id)}>
              {state === 'failed'
                ? 'Retry payment'
                : state === 'ready'
                  ? 'Pay now'
                  : 'Resume checkout'}
            </Link>
          )}
          {state === 'closed' && (
            <Link className={buttonVariants()} href="/courts">
              Choose another slot
            </Link>
          )}
          {!showForm && (
            <Link
              className={buttonVariants({ variant: 'secondary' })}
              href={archived ? '/dashboard/player?view=history' : bookings}
            >
              {state === 'paid' ? 'View booking' : 'Return to bookings'}
            </Link>
          )}
          <Link className="text-center font-semibold underline" href="/dashboard/player">
            Return to dashboard
          </Link>
        </CardContent>
      </Card>
      {showForm &&
        (slot && booking.bookingDate ? (
          <Billing
            payment={payment}
            onSubmitting={setSubmitting}
            startsAt={slot.startsAt}
            resume={state === 'resume'}
            disabled={busy || !!error}
            check={check}
          />
        ) : (
          <p role="status">
            {failed || booking
              ? 'Booking details unavailable. Check your bookings before paying.'
              : 'Loading booking details…'}
          </p>
        ))}
    </div>
  );
}
