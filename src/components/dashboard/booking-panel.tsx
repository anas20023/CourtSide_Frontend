'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiFetch, ApiError } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useRefreshOnReturn } from '@/components/payment/use-payment';
import {
  dateTime,
  getBookings,
  getPaymentHistory,
  getPaymentStatus,
  money,
  managementAction,
  paymentError,
  paymentState,
  type Booking,
  type Page,
  type Payment,
  type PaymentHistoryResponse,
  type PaymentStatusResponse,
} from '@/lib/payments';

type Role = 'player' | 'provider' | 'admin';
type Action = { id: string; status: 'APPROVED' | 'COMPLETED' | 'CANCELLED'; label: string };
type Row = {
  booking: Booking | PaymentHistoryResponse['items'][number]['booking'];
  payment: Payment | null;
  id: string;
  verified?: PaymentStatusResponse;
};

async function load(
  page: number,
  role: Role,
  history: boolean,
  allPayments: boolean,
  signal: AbortSignal,
): Promise<Page<Row>> {
  if (allPayments && role === 'player') {
    const { items, meta } = await getPaymentHistory({ page, pageSize: 10 }, signal);
    return {
      meta,
      items: items.map((payment) => ({ id: payment.bookingId, booking: payment.booking, payment })),
    };
  }
  const { items, meta } = await getBookings(page, history, signal);
  return {
    meta,
    items: await Promise.all(
      items.map(async (booking) => {
        // Only the owner status endpoint distinguishes review from an open checkout.
        const verified =
          role === 'player' &&
          booking.payment &&
          ['PENDING', 'FAILED'].includes(booking.payment.status)
            ? await getPaymentStatus(booking.id, signal).catch(() => undefined)
            : undefined;
        return { id: booking.id, booking, payment: verified ?? booking.payment, verified };
      }),
    ),
  };
}

function PlayerAction({ row, now }: { row: Row; now: number }) {
  const { id, booking, payment, verified } = row;
  const status = verified?.booking.status ?? booking.status;
  const state = verified && paymentState(verified, now);
  const result = '/payment/result?bookingId=' + encodeURIComponent(id);
  const slot = booking.courtSlot;
  const eligible =
    state &&
    ['ready', 'failed', 'cancelled'].includes(state) &&
    booking.bookingDate &&
    slot &&
    Date.parse(slot.startsAt) > now;
  let label = 'View details';
  if (payment?.status === 'REFUNDED') label = 'View refund status';
  else if (state === 'review') label = 'Under review';
  else if (state === 'checking' || state === 'resume') label = 'Check status';
  else if (eligible)
    label =
      state === 'failed' ? 'Retry payment' : state === 'cancelled' ? 'Resume checkout' : 'Pay now';
  else if (status === 'PAID' && payment?.status === 'PAID') label = 'Awaiting approval';
  else if (status === 'APPROVED') label = 'View booking';
  else if (status === 'PENDING') label = 'Check status';
  return (
    <>
      {payment && (
        <Link
          className={buttonVariants({ size: 'sm', variant: eligible ? 'default' : 'secondary' })}
          href={eligible ? '/checkout/' + encodeURIComponent(id) : result}
        >
          {label}
        </Link>
      )}
      {(status === 'EXPIRED' || (state === 'closed' && status === 'PENDING')) &&
        payment?.status !== 'PAID' &&
        payment?.status !== 'REFUNDED' &&
        state !== 'review' &&
        state !== 'checking' && (
          <Link href="/courts" className={buttonVariants({ size: 'sm' })}>
            Book again
          </Link>
        )}
    </>
  );
}

export function BookingPanel({
  role,
  history = false,
  paymentsOnly = false,
}: {
  role: Role;
  history?: boolean;
  paymentsOnly?: boolean;
}) {
  const [revision, refresh] = useState(0);
  const [allPayments, setAllPayments] = useState(false);
  const [action, confirm] = useState<Action | null>(null);
  const [updating, setUpdating] = useState(false);
  const reload = useCallback(() => {
    confirm(null);
    refresh((n) => n + 1);
  }, []);
  useRefreshOnReturn(reload);
  async function updateBooking() {
    if (!action || updating) return;
    setUpdating(true);
    try {
      await apiFetch('/bookings/' + encodeURIComponent(action.id) + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: action.status }),
      });
      toast.success('Booking ' + action.status.toLowerCase() + '.');
    } catch (e) {
      toast.error(
        e instanceof ApiError && e.status === 409
          ? 'Booking status changed or this action is unavailable. Check the updated booking.'
          : paymentError(e),
      );
    } finally {
      setUpdating(false);
      reload();
    }
  }
  const lists: List[] = allPayments ? ['all'] : history ? ['history'] : ['active', 'history'];
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {paymentsOnly && role === 'player' && (
          <Button variant="secondary" size="sm" onClick={() => setAllPayments((value) => !value)}>
            {allPayments ? 'Show current and past separately' : 'View all payments together'}
          </Button>
        )}
        <Button
          className="ml-auto"
          variant="secondary"
          size="sm"
          onClick={reload}
          disabled={updating}
        >
          <RefreshCw size={15} aria-hidden /> Refresh
        </Button>
      </div>
      {lists.map((list) => (
        <BookingList
          key={list}
          role={role}
          list={list}
          paymentsOnly={paymentsOnly}
          revision={revision}
          reload={reload}
          confirm={confirm}
        />
      ))}
      <ConfirmDialog
        open={!!action}
        pending={updating}
        title="Confirm booking action"
        description={`Are you sure you want to ${action?.label ?? 'continue'}?`}
        confirmLabel="Continue"
        onClose={() => confirm(null)}
        onConfirm={updateBooking}
      />
    </div>
  );
}

type List = 'active' | 'history' | 'all';
function BookingList({
  role,
  list,
  paymentsOnly,
  revision,
  reload,
  confirm,
}: {
  role: Role;
  list: List;
  paymentsOnly: boolean;
  revision: number;
  reload: () => void;
  confirm: (action: Action) => void;
}) {
  const history = list === 'history';
  const showActions = role === 'player' || !history;
  const title =
    list === 'all'
      ? 'All payments'
      : paymentsOnly
        ? history
          ? 'Payment history'
          : 'Payments for active bookings'
        : history
          ? 'Booking history'
          : 'Active bookings';
  const [result, setResult] = useState<{ query: string; data?: Page<Row>; error?: string }>();
  const [page, setPage] = useState(1);
  const [now, setNow] = useState(0);
  const query = [role, list, paymentsOnly, page, revision].join('/');
  const loading = result?.query !== query;
  const data = loading ? undefined : result.data;
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    load(page, role, history, list === 'all', signal)
      .then((data) => {
        if (signal.aborted) return;
        if (!data.items.length && page > 1) {
          setPage(Math.max(1, data.meta.totalPages));
          return;
        }
        setNow(Date.now());
        setResult({ query, data });
      })
      .catch((e) => {
        if (!signal.aborted) setResult({ query, error: paymentError(e) });
      });
    return () => controller.abort();
  }, [page, role, history, list, query]);
  useEffect(() => {
    if (!data?.items.some((row) => row.verified?.booking.status === 'PENDING')) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [data]);

  return (
    <Card aria-label={title}>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>{title}</CardTitle>
          {history && (
            <p className="mt-1 text-xs text-muted-foreground">
              Completed, cancelled, and expired bookings
            </p>
          )}
        </div>
        {data && (
          <Badge>
            {data.meta.total} {data.meta.total === 1 ? 'record' : 'records'}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="p-0 sm:p-0">
        {loading ? (
          <div role="status" className="grid gap-3 p-5">
            <span className="sr-only">Loading records</span>
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : result.error ? (
          <div role="alert" className="grid justify-items-start gap-3 p-5">
            {result.error}
            <Button onClick={reload}>Try again</Button>
          </div>
        ) : !data?.items.length ? (
          <p className="p-6 text-sm text-muted-foreground">
            {history
              ? paymentsOnly
                ? 'No past payments yet.'
                : 'No past bookings yet.'
              : list === 'all'
                ? 'No payments yet.'
                : paymentsOnly
                  ? 'No payments for active bookings.'
                  : 'No active bookings.'}
          </p>
        ) : (
          <Table className="max-xl:block wrap-anywhere xl:table-fixed xl:[&_td:first-child]:pl-6 xl:[&_th:first-child]:pl-6 xl:[&_td:last-child]:pr-6 xl:[&_th:last-child]:pr-6 [&_thead]:max-xl:sr-only [&_tbody]:max-xl:block [&_td]:max-xl:block [&_td]:max-xl:px-0 [&_td]:max-xl:py-1">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[26%]">Court and reference</TableHead>
                <TableHead>Slot (Dhaka)</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="w-[15%]">Booking</TableHead>
                {showActions && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((row) => {
                const { id, booking, payment, verified } = row;
                const slot = booking.courtSlot;
                const status = verified?.booking.status ?? booking.status;
                const nextStatus = managementAction(status, payment?.status);
                const original = 'payment' in booking ? booking.payment : null;
                const canCancel =
                  !history &&
                  status === 'PENDING' &&
                  !original?.checkoutId &&
                  payment?.status !== 'PAID' &&
                  payment?.status !== 'REFUNDED' &&
                  'holdExpiresAt' in booking &&
                  (role !== 'player' ||
                    !payment ||
                    (verified &&
                      ['ready', 'failed', 'cancelled', 'unsupported', 'closed'].includes(
                        paymentState(verified, now),
                      )));
                return (
                  <TableRow
                    key={id}
                    className="max-xl:grid max-xl:grid-cols-1 max-xl:gap-x-4 max-xl:gap-y-1 max-xl:p-5 sm:max-xl:grid-cols-2 sm:max-xl:px-6"
                  >
                    <TableCell>
                      <p className="font-semibold">{slot?.court.name ?? 'Court unavailable'}</p>
                      <p>{slot?.court.area}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{id}</p>
                      {role !== 'player' && 'user' in booking && (
                        <p className="mt-2 text-xs">
                          {booking.user.name} · {booking.user.email}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-xs sm:max-xl:text-right">
                      {slot && booking.bookingDate ? (
                        'holdExpiresAt' in booking ? (
                          <>
                            {dateTime(slot.startsAt)} – {dateTime(slot.endsAt)}
                          </>
                        ) : (
                          <>
                            {booking.bookingDate.slice(0, 10)} · {slot.startsAt} – {slot.endsAt}
                          </>
                        )
                      ) : (
                        'Schedule unavailable'
                      )}
                      {status === 'PENDING' && 'holdExpiresAt' in booking && (
                        <p className="text-muted-foreground">
                          Hold ends {dateTime(booking.holdExpiresAt)}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {payment ? (
                        <>
                          <p className="mb-1 font-semibold tabular-nums">{money(payment)}</p>
                          <span className="xl:sr-only">Payment </span>
                          <Badge>{payment.status}</Badge>
                          {payment.paidAt && (
                            <p className="text-xs">Paid {dateTime(payment.paidAt)}</p>
                          )}
                        </>
                      ) : (
                        'No payment record'
                      )}
                    </TableCell>
                    <TableCell className="sm:max-xl:text-right">
                      <span className="xl:sr-only">Booking </span>
                      <Badge>{status}</Badge>
                    </TableCell>
                    {showActions && (
                      <TableCell className="max-xl:col-span-full">
                        <div className="flex flex-wrap gap-2 max-xl:mt-2 xl:justify-end">
                          {role === 'player' ? (
                            <PlayerAction row={row} now={now} />
                          ) : (
                            nextStatus && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  confirm({
                                    id,
                                    status: nextStatus,
                                    label:
                                      nextStatus === 'APPROVED'
                                        ? 'approve this booking'
                                        : 'complete this booking',
                                  })
                                }
                              >
                                {nextStatus === 'APPROVED' ? 'Approve' : 'Complete'}
                              </Button>
                            )
                          )}
                          {canCancel && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                confirm({ id, status: 'CANCELLED', label: 'cancel this booking' })
                              }
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        {data && data.meta.totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-4">
            <p className="text-xs">
              Page {data.meta.page} of {data.meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="secondary"
                aria-label={title + ' previous page'}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </Button>
              <Button
                size="icon"
                variant="secondary"
                aria-label={title + ' next page'}
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
