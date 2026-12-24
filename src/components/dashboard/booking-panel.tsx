'use client';
import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, CreditCard, History, RefreshCw } from 'lucide-react';
import { BookingRow, type Action, type Role, type Row, type List } from './booking-row';
import { Pagination } from '@/components/ui/pagination';
import toast from 'react-hot-toast';
import { apiFetch, ApiError } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useRefreshOnReturn } from '@/components/payment/use-payment';
import {
  getBookings,
  getPaymentHistory,
  getPaymentStatus,
  paymentError,
  type Page,
} from '@/lib/payments';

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
  const content = {
    all: ['All payments', 'No payments yet.'],
    history: paymentsOnly
      ? ['Payment history', 'No past payments yet.']
      : ['Booking history', 'No past bookings yet.'],
    active: paymentsOnly
      ? ['Payments for active bookings', 'No payments for active bookings.']
      : ['Active bookings', 'No active bookings.'],
  };
  const [title, empty] = content[list];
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
          <p className="p-6 text-sm text-muted-foreground">{empty}</p>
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
              {data.items.map((row) => (
                <BookingRow
                  key={row.id}
                  row={row}
                  list={list}
                  role={role}
                  now={now}
                  paymentsOnly={paymentsOnly}
                  confirm={confirm}
                  open={expanded === row.id}
                  toggle={() => setExpanded(expanded === row.id ? null : row.id)}
                />
              ))}
            </TableBody>
          </Table>
        )}
        {data && (
          <Pagination
            label={title}
            page={page}
            totalPages={data.meta.totalPages}
            onChange={setPage}
          />
        )}
      </CardContent>
    </Card>
  );
}
