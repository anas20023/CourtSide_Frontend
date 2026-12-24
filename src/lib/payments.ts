import type { BookingStatus, PaymentAttemptStatus, PaymentStatus } from '@/generated/prisma/enums';
import { apiFetch, ApiError } from './api';

export type Payment = {
  bookingId: string;
  amountMinor: number;
  currency: string;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
};
export type PaymentAttempt = { status: PaymentAttemptStatus; createdAt: string };
export type Booking = {
  review?: { status: string } | null;
  id: string;
  status: BookingStatus;
  bookingDate: string | null;
  holdExpiresAt: string;
  user: { name: string; email: string };
  courtSlot: {
    startsAt: string;
    endsAt: string;
    priceMinor: number;
    court: { id: string; name: string; area: string; address: string };
  } | null;
  payment: (Payment & { checkoutId: string | null }) | null;
};
export type Page<T> = {
  items: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
};
export type PaymentStatusResponse = Payment & {
  booking: Pick<Booking, 'status' | 'holdExpiresAt'>;
  attempts: PaymentAttempt[];
};
export type PaymentHistoryQuery = { page: number; pageSize: number };
export type PaymentHistoryResponse = Page<
  Payment & {
    booking: Pick<Booking, 'status' | 'bookingDate'> & {
      courtSlot: {
        startsAt: string;
        endsAt: string;
        court: { id: string; name: string; area: string };
      } | null;
    };
  }
>;
export type InitiatePaymentInput = {
  bookingId: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
};
export type InitiatePaymentResponse = { paymentUrl: string; transactionId: string };

function request<T>(path: string, signal?: AbortSignal, init?: RequestInit) {
  const timeout = AbortSignal.timeout(25000);
  return apiFetch<T>(path, {
    ...init,
    cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
}
export function initiatePayment(
  { bookingId, phone, address, city, postcode }: InitiatePaymentInput,
  signal?: AbortSignal,
) {
  return request<InitiatePaymentResponse>('/payments/initiate', signal, {
    method: 'POST',
    body: JSON.stringify({ bookingId, phone, address, city, postcode }),
  });
}
export function getPaymentStatus(id: string, signal?: AbortSignal) {
  return request<PaymentStatusResponse>('/payments/status/' + encodeURIComponent(id), signal);
}
export function refreshPaymentStatus(id: string, signal?: AbortSignal) {
  return request<PaymentStatusResponse>('/payments/refresh/' + encodeURIComponent(id), signal, {
    method: 'POST',
  });
}
export function getPaymentHistory({ page, pageSize }: PaymentHistoryQuery, signal?: AbortSignal) {
  return request<PaymentHistoryResponse>(
    `/payments/history?page=${page}&pageSize=${pageSize}`,
    signal,
  );
}
export function getBookings(page: number, history: boolean, signal?: AbortSignal, pageSize = 10) {
  return request<Page<Booking>>(
    `/bookings?page=${page}&pageSize=${pageSize}&history=${history}`,
    signal,
  );
}

export function gatewayUrl(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.origin !== 'https://sandbox.sslcommerz.com' ||
    url.username ||
    url.password
  )
    throw new Error('Invalid checkout link');
  return url.href;
}
export function money({ amountMinor, currency }: Pick<Payment, 'amountMinor' | 'currency'>) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}
export function dateTime(value: string) {
  return new Date(value).toLocaleString('en-BD', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
export function paymentState(
  p: PaymentStatusResponse,
  now: number,
):
  | 'refunded'
  | 'review'
  | 'paid'
  | 'checking'
  | 'resume'
  | 'closed'
  | 'unsupported'
  | 'cancelled'
  | 'failed'
  | 'ready' {
  const attempt = p.attempts[0]?.status;
  if (p.status === 'REFUNDED') return 'refunded';
  if (attempt === 'REVIEW') return 'review';
  if (p.status === 'PAID') return 'paid';
  const active = p.booking.status === 'PENDING' && Date.parse(p.booking.holdExpiresAt) > now;
  if (attempt === 'INITIALIZING' || attempt === 'PAID') return 'checking';
  if (attempt === 'PENDING') return active && p.status === 'PENDING' ? 'resume' : 'checking';
  if (!active) return 'closed';
  if (p.currency !== 'BDT' || p.amountMinor < 1000) return 'unsupported';
  if (attempt === 'CANCELLED') return 'cancelled';
  if (p.status === 'FAILED' || attempt === 'FAILED') return 'failed';
  return 'ready';
}
export function canPay(state: ReturnType<typeof paymentState>) {
  return ['ready', 'resume', 'cancelled', 'failed'].includes(state);
}

export function checkoutMatches(
  previous: PaymentStatusResponse,
  latest: PaymentStatusResponse,
  startsAt: string,
  now: number,
) {
  const state = paymentState(latest, now);
  return (
    latest.bookingId === previous.bookingId &&
    latest.amountMinor === previous.amountMinor &&
    latest.currency === previous.currency &&
    canPay(state) &&
    state === paymentState(previous, now) &&
    latest.attempts[0]?.createdAt === previous.attempts[0]?.createdAt &&
    Date.parse(startsAt) > now
  );
}

export function managementAction(status: BookingStatus, payment?: PaymentStatus) {
  if (payment !== 'PAID') return null;
  if (status === 'PAID') return 'APPROVED';
  if (status === 'APPROVED') return 'COMPLETED';
  return null;
}

export function paymentError(error: unknown) {
  const messages: Record<number, string> = {
    400: 'Check your booking and billing details.',
    401: 'Sign in again to check this payment.',
    403: 'You do not have access to this payment.',
    404: 'Booking or payment not found.',
    409: 'Checkout could not be confirmed. Check the latest payment status before continuing.',
    422: 'Check your booking reference and billing details.',
    429: 'Too many requests. Wait a moment before checking again.',
    500: 'The service is unavailable. Check your payment status again shortly.',
    502: 'The gateway could not confirm checkout. Check payment status before paying again.',
  };
  return (
    (error instanceof ApiError && messages[error.status]) ||
    'Connection interrupted. Check payment status before paying again.'
  );
}
