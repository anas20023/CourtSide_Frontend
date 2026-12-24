import Image from 'next/image';
import { CalendarDays, MapPin, UserRound, ReceiptText } from 'lucide-react';
import { InvoiceButton } from './invoice-button';
import { StatusBadge } from './status-badge';
import { Button } from '@/components/ui/button';
import { dateTime, money, type Booking, type PaymentStatusResponse } from '@/lib/payments';

type Props = {
  booking?: Booking;
  image: string;
  payment: PaymentStatusResponse;
  failed: boolean;
  retry: () => void;
};

export function PaymentSummary({ booking, image, payment, failed, retry }: Props) {
  const slot = booking?.courtSlot;
  const id = payment.bookingId;
  return (
    <>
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
                {(Date.parse(slot.endsAt) - Date.parse(slot.startsAt)) / 60000} minutes · Dhaka time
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
    </>
  );
}
