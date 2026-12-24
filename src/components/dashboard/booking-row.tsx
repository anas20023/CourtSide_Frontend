import Link from 'next/link';
import {
  CalendarDays,
  ChevronDown,
  Clock3,
  CreditCard,
  Hash,
  Mail,
  MapPin,
  ReceiptText,
  Timer,
  UserRound,
} from 'lucide-react';
import { InvoiceButton } from '@/components/payment/invoice-button';
import { StatusBadge } from '@/components/payment/status-badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { TableRow, TableCell } from '@/components/ui/table';
import { ReviewForm } from './review-form';
import {
  dateTime,
  money,
  managementAction,
  paymentState,
  type Booking,
  type Payment,
  type PaymentHistoryResponse,
  type PaymentStatusResponse,
} from '@/lib/payments';

export type Role = 'player' | 'provider' | 'admin';
export type Action = { id: string; status: 'APPROVED' | 'COMPLETED' | 'CANCELLED'; label: string };
export type Row = {
  booking: Booking | PaymentHistoryResponse['items'][number]['booking'];
  payment: Payment | null;
  id: string;
  verified?: PaymentStatusResponse;
};

export type List = 'active' | 'history' | 'all';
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

type Props = {
  row: Row;
  list: List;
  role: Role;
  now: number;
  paymentsOnly: boolean;
  open: boolean;
  toggle: () => void;
  confirm: (action: Action) => void;
};
export function BookingRow({ row, list, role, now, paymentsOnly, open, toggle, confirm }: Props) {
  const { id, booking, payment, verified } = row;
  const slot = booking.courtSlot;

  const detailsId = list + '-' + id;
  const court = slot?.court.name ?? 'Court unavailable';
  const status = verified?.booking.status ?? booking.status;
  const nextStatus = managementAction(status, payment?.status);
  const original = 'payment' in booking ? booking.payment : null;
  const canCancel =
    list !== 'history' &&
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
    <>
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
                <CreditCard size={15} aria-hidden className="text-muted-foreground xl:hidden" />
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
          <span className="mb-1 block text-xs text-muted-foreground sm:sr-only">Booking</span>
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
                <Link className="text-xs underline" href="/dashboard/player?view=reviews">
                  Reviewed
                </Link>
              ) : (
                <ReviewForm bookingId={id} court={court} />
              ))}
            {paymentsOnly && payment && ['PAID', 'REFUNDED'].includes(payment.status) && (
              <InvoiceButton id={id} />
            )}
            {canCancel && (
              <Button
                size="sm"
                variant="danger"
                onClick={() => confirm({ id, status: 'CANCELLED', label: 'cancel this booking' })}
              >
                Cancel
              </Button>
            )}
            <Button
              size="icon"
              className="max-sm:absolute max-sm:top-4 max-sm:right-4"
              variant={open ? 'soft' : 'secondary'}
              aria-label={(open ? 'Hide' : 'Show') + ' details for ' + court + ', ' + id}
              title={open ? 'Hide details' : 'View details'}
              aria-expanded={open}
              aria-controls={open ? detailsId : undefined}
              onClick={toggle}
            >
              <ChevronDown size={17} aria-hidden className={open ? 'rotate-180' : ''} />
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
              {!paymentsOnly && payment && ['PAID', 'REFUNDED'].includes(payment.status) && (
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
    </>
  );
}
