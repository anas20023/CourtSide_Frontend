'use client';
import { InvoiceButton } from './invoice-button';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  UserRound,
  Timer,
  ReceiptText,
  CalendarDays,
  MapPin,
  CircleCheck,
  Clock3,
  CircleAlert,
  LoaderCircle,
} from 'lucide-react';
import { Navbar } from '@/components/landing/navbar';
import { StatusBadge } from './status-badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 wrap-anywhere py-8 sm:w-[calc(100%-48px)] sm:py-12">
        {!valid ? (
          <Notice title={id ? 'Invalid booking reference' : 'Payment confirmation pending'}>
            Check your payment history before paying again.
          </Notice>
        ) : isPending ? (
          <Verifying />
        ) : !session ? (
          <Notice title="Sign in to check your payment" login>
            Use the account you booked with to see your payment status.
          </Notice>
        ) : session.user.role !== 'player' && session.user.role !== 'user' ? (
          <Notice title="Player account required" dashboard>
            Sign in with the account used for this booking.
          </Notice>
        ) : (
          <PaymentDetails key={session.user.id + ':' + id} id={id} checkout={checkout} />
        )}
      </main>
    </>
  );
}
function Notice({
  title,
  children,
  login,
  dashboard,
}: {
  title: string;
  children: React.ReactNode;
  login?: boolean;
  dashboard?: boolean;
}) {
  return (
    <Card className="mx-auto max-w-lg bg-card">
      <CardContent className="grid grid-cols-1 justify-items-center gap-4 text-center sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <div className="max-w-sm text-sm leading-6 text-muted-foreground">{children}</div>
        <Link
          href={login ? '/login' : dashboard ? '/dashboard/player' : history}
          className={buttonVariants({ className: 'mt-2 w-full sm:w-auto' })}
        >
          {login ? 'Sign in' : dashboard ? 'Dashboard' : 'Payment history'}
        </Link>
        {!login && !dashboard && (
          <Link className="text-sm font-semibold hover:underline" href={bookings}>
            My bookings
          </Link>
        )}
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
    <>
      {showForm && (
        <div className="mb-6">
          <Link
            href={bookings}
            className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={15} aria-hidden />
            My bookings
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-[-.06em] sm:text-4xl">Checkout</h1>
        </div>
      )}
      <div
        className={showForm ? 'grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6' : 'mx-auto max-w-xl'}
      >
        <Card className="min-w-0 bg-card">
          {showForm && (
            <CardHeader>
              <CardTitle>Booking summary</CardTitle>
            </CardHeader>
          )}
          <CardContent className="grid grid-cols-1 gap-4 text-sm">
            {!showForm && (
              <div className="flex items-center gap-3">
                <Icon className="shrink-0 text-brand" aria-hidden />
                <h1 className="text-2xl font-bold tracking-tight" aria-live="polite">
                  {titles[state]}
                </h1>
              </div>
            )}
            {showForm && state !== 'ready' && (
              <p role="status" className="font-semibold">
                {titles[state]}
              </p>
            )}
            {state === 'paid' && status === 'PAID' && <p>Awaiting provider approval.</p>}
            {state === 'review' && (
              <p role="alert">
                Manual review required. Please do not pay again.{' '}
                <Link className="underline" href="/contact">
                  Contact support
                </Link>
              </p>
            )}
            {pending && <p>Already paid? Check the status before continuing.</p>}
            {state === 'failed' && <p>You can retry while the reservation is active.</p>}
            {state === 'closed' && <p>This reservation is closed.</p>}
            {state === 'unsupported' && (
              <p>Online checkout requires a booking of at least BDT 10 in Bangladeshi taka.</p>
            )}
            {status === 'PENDING' && (payable || (pending && seconds > 0 && !unavailable)) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-accent px-4 py-3 text-accent-foreground">
                <div>
                  <p className="flex items-center gap-2 font-semibold">
                    <Timer size={16} aria-hidden />
                    Hold expires in
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {dateTime(payment.booking.holdExpiresAt)} · Dhaka
                  </p>
                </div>
                <span role="timer" className="text-xl font-bold tabular-nums">
                  {remaining}
                </span>
                {seconds <= 120 && (
                  <p className="w-full text-xs font-semibold text-red-700">
                    Two minutes or less remaining.
                  </p>
                )}
              </div>
            )}
            {pending && (!seconds || unavailable) && (
              <p>The slot is no longer payable. Check the transaction before booking again.</p>
            )}
            {slot && booking.bookingDate && (
              <>
                <div className="flex items-center gap-3">
                  {image && (
                    <Image
                      src={image}
                      width={160}
                      height={160}
                      alt=""
                      className="size-16 shrink-0 rounded-md object-cover sm:size-20"
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold tracking-tight">{slot.court.name}</h2>
                    <p className="mt-1 flex gap-1.5 text-muted-foreground">
                      <MapPin aria-hidden size={15} className="mt-0.5 shrink-0" />
                      {slot.court.address} · {slot.court.area}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 border-t pt-4">
                  <CalendarDays aria-hidden size={17} className="mt-0.5 shrink-0 text-brand" />
                  <div>
                    <p className="font-semibold">
                      {dateTime(slot.startsAt)} –{' '}
                      {new Date(slot.endsAt).toLocaleTimeString('en-BD', {
                        timeZone: 'Asia/Dhaka',
                        timeStyle: 'short',
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(Date.parse(slot.endsAt) - Date.parse(slot.startsAt)) / 60000} minutes ·
                      Dhaka time
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <UserRound size={17} aria-hidden className="mt-0.5 shrink-0 text-brand" />
                  <div>
                    <p className="font-semibold">{booking.user.name}</p>
                    <p className="text-muted-foreground">{booking.user.email}</p>
                  </div>
                </div>
              </>
            )}
            {failed && (
              <Button variant="secondary" onClick={retry}>
                Reload booking details
              </Button>
            )}
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 border-t pt-4 [&_dt]:text-muted-foreground [&_dd]:text-right">
              <dt className="flex items-center gap-1.5">
                <ReceiptText size={15} aria-hidden />
                Reference
              </dt>
              <dd className="text-xs">{id}</dd>
              <dt>Booking</dt>
              <dd>
                <StatusBadge status={payment.booking.status} />
              </dd>
              <dt>Payment</dt>
              <dd>
                <StatusBadge status={payment.status} />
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
            {['PAID', 'REFUNDED'].includes(payment.status) && <InvoiceButton id={id} />}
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
                href={archived ? bookings + '#booking-history' : bookings}
              >
                {state === 'paid' ? 'View booking' : 'Return to bookings'}
              </Link>
            )}
            {!showForm && (
              <Link className="text-center font-semibold hover:underline" href="/dashboard/player">
                Return to dashboard
              </Link>
            )}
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
            <Card className="bg-card">
              <CardHeader>
                <CardTitle>Billing information</CardTitle>
              </CardHeader>
              <CardContent role="status" className="text-sm text-muted-foreground">
                {failed || booking
                  ? 'Booking details unavailable. Check your bookings before paying.'
                  : 'Loading booking details…'}
              </CardContent>
            </Card>
          ))}
      </div>
    </>
  );
}
