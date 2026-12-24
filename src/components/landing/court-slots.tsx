'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { money } from '@/lib/payments';
import { apiFetch, ApiError } from '@/lib/api';
import type { PublicCourt, PublicSlot } from '@/lib/public-courts';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Skeleton } from '@/components/ui/skeleton';

const zone = 'Asia/Dhaka';
const date = new Intl.DateTimeFormat('en-GB', {
  timeZone: zone,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const time = new Intl.DateTimeFormat('en-GB', {
  timeZone: zone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
function schedule(slot: PublicSlot) {
  const start = new Date(slot.startsAt),
    end = new Date(slot.endsAt);
  return {
    day: date.format(start),
    hours:
      time.format(start) +
      ' – ' +
      (date.format(start) === date.format(end) ? '' : date.format(end) + ' ') +
      time.format(end),
  };
}

export function CourtSlots({ court, initialTime }: { court: PublicCourt; initialTime: number }) {
  const { data: session, isPending } = authClient.useSession();
  const role = session?.user.role;
  const player = role === 'player' || role === 'user';
  const router = useRouter();
  const [selection, select] = useState<{ slot: PublicSlot; key: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [reservation, setReservation] = useState<{ slotId: string; fetchedAt: number }>();
  const reserved = reservation?.fetchedAt === initialTime ? reservation.slotId : null;
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState(initialTime);
  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (event.persisted) router.refresh();
    }
    window.addEventListener('pageshow', restore);
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pageshow', restore);
    };
  }, [router]);
  const slots = court.slots;
  function status(slot: PublicSlot) {
    if (reserved === slot.id || slot.status === 'booked') return 'Booked';
    if (slot.status === 'unavailable') return 'Unavailable';
    if (slot.status === 'ended' || Date.parse(slot.endsAt) <= now) return 'Ended';
    if (slot.status === 'in-progress' || Date.parse(slot.startsAt) <= now) return 'In progress';
    return null;
  }
  const scheduleRows = slots.map((slot) => ({ slot, label: status(slot) }));
  const available = scheduleRows.filter((row) => !row.label).length;
  const keys = useRef(new Map<string, string>());
  const amount = (slot: PublicSlot) =>
    money({ amountMinor: slot.priceMinor, currency: court.currency });
  function chooseSlot(slot: PublicSlot) {
    setError('');
    const request = court.date + ':' + slot.id;
    const key = keys.current.get(request) ?? crypto.randomUUID();
    keys.current.set(request, key);
    select({ slot, key });
  }

  async function book() {
    if (!selection || busy) return;
    const { slot, key } = selection;
    setBusy(true);
    setError('');
    try {
      const booking = await apiFetch<{ id: string }>('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          courtSlotId: slot.id,
          date: court.date,
          idempotencyKey: key,
          expected: {
            priceMinor: slot.priceMinor,
            startsAt: slot.startsAt,
            endsAt: slot.endsAt,
            currency: court.currency,
          },
        }),
      });
      keys.current.delete(court.date + ':' + slot.id);
      setReservation({ slotId: slot.id, fetchedAt: initialTime });
      select(null);
      router.push('/checkout/' + encodeURIComponent(booking.id));
      router.refresh();
    } catch (e) {
      setError(
        e instanceof ApiError && e.status < 500
          ? e.message
          : 'Booking could not be confirmed. Check My bookings or retry the same request.',
      );
      if (e instanceof ApiError && [404, 409, 422].includes(e.status)) {
        select(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label={'Schedule for ' + court.name} className="mt-4 border-t pt-3">
      <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
        <strong>Schedule · {available} available</strong>
        <span className="text-xs text-muted-foreground">Dhaka time</span>
      </div>
      {slots.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No upcoming slots available.</p>
      ) : (
        <>
          <ul className="mt-1 divide-y">
            {(expanded ? scheduleRows : scheduleRows.slice(0, 3)).map(({ slot, label }) => {
              const { day, hours } = schedule(slot);
              return (
                <li
                  key={slot.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 text-sm tabular-nums"
                >
                  <div className="mr-auto">
                    <p className="text-xs text-muted-foreground">{day}</p>
                    <strong>{hours}</strong>
                  </div>
                  <span className="font-semibold">{amount(slot)}</span>
                  {label ? (
                    <span className="rounded-md bg-secondary px-3 py-2 text-xs font-medium text-muted-foreground">
                      {label}
                    </span>
                  ) : isPending ? (
                    <Skeleton className="h-9 w-16" />
                  ) : !session ? (
                    <Link
                      className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                      href={'/login?court=' + encodeURIComponent(court.id) + '&date=' + court.date}
                    >
                      Sign in to book
                    </Link>
                  ) : player ? (
                    <Button
                      size="sm"
                      aria-label={`Book ${court.name} on ${day} at ${hours} for ${amount(slot)}`}
                      onClick={() => chooseSlot(slot)}
                    >
                      Book
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {slots.length > 3 && (
            <Button
              size="sm"
              variant="secondary"
              className="w-full"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Show fewer slots' : `Show all ${slots.length} slots`}
            </Button>
          )}
          {available > 0 && session && !player && (
            <p className="text-xs text-muted-foreground">Bookings require a player account.</p>
          )}
        </>
      )}
      {reserved && (
        <p role="status" className="mt-2 text-sm text-brand">
          Booking reserved.{' '}
          <Link className="font-semibold underline" href="/dashboard/player?view=bookings">
            My bookings
          </Link>
        </p>
      )}
      {error && !selection && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {selection && (
        <ConfirmDialog
          open
          title={'Book ' + court.name + '?'}
          description={`${schedule(selection.slot).day}, ${schedule(selection.slot).hours} (Dhaka time) · ${amount(selection.slot)}`}
          confirmLabel="Confirm and continue"
          variant="default"
          pending={busy}
          onClose={() => {
            setError('');
            select(null);
          }}
          onConfirm={book}
        >
          <p className="text-sm">
            {court.address} · {court.area}
          </p>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </ConfirmDialog>
      )}
    </section>
  );
}
