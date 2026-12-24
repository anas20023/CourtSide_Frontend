'use client';
import { InvoiceButton } from '@/components/payment/invoice-button';
import { ReviewForm } from './review-form';
import { Fragment, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  ChevronDown,
  Clock3,
  CreditCard,
  Hash,
  History,
  Mail,
  MapPin,
  ReceiptText,
  Timer,
  UserRound,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiFetch, ApiError } from '@/lib/api';
import { StatusBadge } from '@/components/payment/status-badge';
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

const day = new Intl.DateTimeFormat('en-BD', { timeZone: 'Asia/Dhaka', dateStyle: 'medium' });
const clock = new Intl.DateTimeFormat('en-BD', { timeZone: 'Asia/Dhaka', timeStyle: 'short' });

function Schedule({ booking }: { booking: Row['booking'] }) {
  const slot = booking.courtSlot;
  if (!slot || !booking.bookingDate) return <>Schedule unavailable</>;
  const range =
    'holdExpiresAt' in booking
      ? clock.formatRange(new Date(slot.startsAt), new Date(slot.endsAt))
      : slot.startsAt + ' – ' + slot.endsAt;
  return (
    <>
      <p className="flex items-center gap-1.5 font-medium">
        <CalendarDays aria-hidden size={14} className="text-brand" />
        {day.format(new Date(booking.bookingDate))}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Clock3 aria-hidden size={14} />
        {range}
        <span className="xl:sr-only">Dhaka</span>
      </p>
    </>
  );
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
  let label = '';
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
      {payment && label && (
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
  paymentsOnly = false,
}: {
  role: Role;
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
  const lists: List[] = allPayments ? ['all'] : ['active', 'history'];
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      {lists.map((list) => (
        <BookingList
          key={list}
          role={role}
          list={list}
          paymentsOnly={paymentsOnly}
          revision={revision}
          reload={reload}
          confirm={confirm}
          controls={
            list !== 'history' && (
              <>
                {paymentsOnly && role === 'player' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={
                      allPayments
                        ? 'Show current and past separately'
                        : 'View all payments together'
                    }
                    onClick={() => setAllPayments((value) => !value)}
                  >
                    {allPayments ? 'Group by booking' : 'All payments'}
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="secondary"
                  title="Refresh"
                  aria-label="Refresh"
                  onClick={reload}
                  disabled={updating}
                >
                  <RefreshCw size={16} aria-hidden />
                </Button>
              </>
            )
          }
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
  controls,
}: {
  role: Role;
  list: List;
  paymentsOnly: boolean;
  revision: number;
  reload: () => void;
  confirm: (action: Action) => void;
  controls: React.ReactNode;
}) {
  const history = list === 'history';
  const [expanded, setExpanded] = useState<string | null>(null);
  const Icon = history ? History : paymentsOnly ? CreditCard : CalendarDays;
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
    <Card
      aria-label={title}
      id={history ? (paymentsOnly ? 'payment-history' : 'booking-history') : undefined}
      className="scroll-mt-24 bg-card"
    >
      <CardHeader className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Icon size={19} aria-hidden className="text-brand" />
        <CardTitle className="text-base sm:text-lg">{title}</CardTitle>
        {data && (
          <Badge className="tabular-nums">
            {data.meta.total}
            <span className="sr-only"> records</span>
          </Badge>
        )}
        {history && <span className="sr-only">Completed, cancelled, and expired bookings</span>}
        {controls && <div className="ml-auto flex items-center gap-1">{controls}</div>}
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
          <Table className="max-xl:block wrap-anywhere xl:table-fixed [&_thead]:bg-court-panel [&_th]:text-[11px] [&_th]:font-semibold [&_th]:tracking-wide xl:[&_td:first-child]:pl-6 xl:[&_th:first-child]:pl-6 xl:[&_td:last-child]:pr-6 xl:[&_th:last-child]:pr-6 [&_thead]:max-xl:sr-only [&_tbody]:max-xl:block [&_td]:max-xl:block [&_td]:max-xl:px-0 [&_td]:max-xl:py-1">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[26%]">Court</TableHead>
                <TableHead>Time (Dhaka)</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="w-[17%]">Booking</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((row) => {
                const { id, booking, payment, verified } = row;
                const slot = booking.courtSlot;
                const open = expanded === id;
                const detailsId = list + '-' + id;
                const court = slot?.court.name ?? 'Court unavailable';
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
                  <Fragment key={id}>
                    <TableRow className="max-sm:relative max-xl:grid max-xl:grid-cols-[1fr_auto] max-xl:items-center max-xl:gap-x-2 max-xl:gap-y-1 max-xl:p-4 sm:max-xl:grid-cols-[1.25fr_1fr_auto] sm:max-xl:px-6 xl:[&_td]:py-4">
                      <TableCell className="max-sm:col-span-2 max-sm:pr-11">
                        <p className="font-semibold">{court}</p>
                        {slot && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin size={14} aria-hidden />
                            {slot.court.area}
                          </p>
                        )}
                        {role !== 'player' && 'user' in booking && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <UserRound size={14} aria-hidden />
                            {booking.user.name}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="max-sm:col-span-2">
                        <Schedule booking={booking} />
                        {status === 'PENDING' && 'holdExpiresAt' in booking && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Timer aria-hidden size={14} />
                            Hold ends {dateTime(booking.holdExpiresAt)}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        {payment ? (
                          <>
                            <p className="mb-1 flex items-center gap-1.5 font-semibold tabular-nums">
                              <CreditCard
                                size={15}
                                aria-hidden
                                className="text-muted-foreground xl:hidden"
                              />
                              {money(payment)}
                            </p>
                            <span className="sr-only">Payment </span>
                            <StatusBadge status={payment.status} />
                          </>
                        ) : (
                          'No payment record'
                        )}
                      </TableCell>
                      <TableCell className="max-sm:self-end max-sm:text-right">
                        <span className="mb-1 block text-xs text-muted-foreground sm:sr-only">
                          Booking
                        </span>
                        <StatusBadge status={status} />
                      </TableCell>
                      <TableCell className="sm:max-xl:col-span-2 max-sm:col-span-full ">
                        <div className="flex flex-wrap items-center justify-end gap-2">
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
                          {role === 'player' &&
                            !paymentsOnly &&
                            status === 'COMPLETED' &&
                            slot &&
                            'payment' in booking &&
                            (booking.review ? (
                              <Link
                                className="text-xs underline"
                                href="/dashboard/player?view=reviews"
                              >
                                Reviewed
                              </Link>
                            ) : (
                              <ReviewForm bookingId={id} court={court} />
                            ))}
                          {paymentsOnly &&
                            payment &&
                            ['PAID', 'REFUNDED'].includes(payment.status) && (
                              <InvoiceButton id={id} />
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
                          <Button
                            size="icon"
                            className="max-sm:absolute max-sm:top-4 max-sm:right-4"
                            variant={open ? 'soft' : 'secondary'}
                            aria-label={
                              (open ? 'Hide' : 'Show') + ' details for ' + court + ', ' + id
                            }
                            title={open ? 'Hide details' : 'View details'}
                            aria-expanded={open}
                            aria-controls={open ? detailsId : undefined}
                            onClick={() => setExpanded(open ? null : id)}
                          >
                            <ChevronDown
                              size={17}
                              aria-hidden
                              className={open ? 'rotate-180' : ''}
                            />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    {open && (
                      <TableRow className="bg-court-panel max-xl:block">
                        <TableCell colSpan={5} className="max-xl:mx-4 sm:max-xl:mx-6">
                          <div
                            id={detailsId}
                            className="flex flex-wrap items-center gap-x-8 gap-y-3 py-2 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Hash aria-hidden size={15} className="shrink-0 text-brand" />
                              <div>
                                <p className="text-muted-foreground">Booking reference</p>
                                <p className="select-all font-medium">{id}</p>
                              </div>
                            </div>
                            {payment?.paidAt && (
                              <div className="flex items-center gap-2">
                                <ReceiptText aria-hidden size={16} className="text-brand" />
                                <div>
                                  <p className="text-muted-foreground">Paid on (Dhaka)</p>
                                  {dateTime(payment.paidAt)}
                                </div>
                              </div>
                            )}
                            {role !== 'player' && 'user' in booking && (
                              <p className="flex min-w-0 items-center gap-2">
                                <Mail aria-hidden size={15} className="shrink-0 text-brand" />
                                {booking.user.email}
                              </p>
                            )}
                            {!paymentsOnly &&
                              payment &&
                              ['PAID', 'REFUNDED'].includes(payment.status) && (
                                <InvoiceButton id={id} />
                              )}
                            {role === 'player' && payment && (
                              <Link
                                href={'/payment/result?bookingId=' + encodeURIComponent(id)}
                                className="font-semibold underline underline-offset-4"
                              >
                                Payment details
                              </Link>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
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
