import { useEffect, useState, useCallback, useRef } from 'react';
import { ApiError } from '@/lib/api';
import {
  getPaymentStatus,
  refreshPaymentStatus,
  paymentState,
  paymentError,
  type PaymentStatusResponse,
} from '@/lib/payments';

export function useRefreshOnReturn(refresh: () => void) {
  useEffect(() => {
    function visible() {
      if (!document.hidden) refresh();
    }
    function restored(event: PageTransitionEvent) {
      if (event.persisted) refresh();
    }
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('pageshow', restored);
    return () => {
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('pageshow', restored);
    };
  }, [refresh]);
}

export function usePayment(id: string) {
  const [payment, setPayment] = useState<PaymentStatusResponse>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [now, setNow] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const deadline = useRef(0);
  const check = useCallback(
    async (reconcile = false) => {
      if (controller.current) return;
      const abort = new AbortController();
      controller.current = abort;
      setBusy(true);
      try {
        const data = reconcile
          ? await refreshPaymentStatus(id, abort.signal).catch((e) => {
              if (e instanceof ApiError && e.status === 409)
                return getPaymentStatus(id, abort.signal);
              throw e;
            })
          : await getPaymentStatus(id, abort.signal);
        if (abort.signal.aborted) return;
        if (data.bookingId !== id) throw new Error();
        setPayment(data);
        setError('');
        return data;
      } catch (e) {
        if (abort.signal.aborted) return;
        if (e instanceof ApiError && [401, 403, 404].includes(e.status)) setPayment(undefined);
        setError(paymentError(e));
      } finally {
        if (!abort.signal.aborted) {
          controller.current = null;
          setNow(Date.now());
          setBusy(false);
        }
      }
    },
    [id],
  );
  useEffect(() => {
    deadline.current = Date.now() + 45000;
    const start = setTimeout(() => check(), 0);
    return () => {
      clearTimeout(start);
      controller.current?.abort();
      controller.current = null;
    };
  }, [check]);
  useRefreshOnReturn(check);
  const state = payment && paymentState(payment, now);
  const polling = state === 'checking' || state === 'resume';
  useEffect(() => {
    if (!polling || busy || error) return;
    const timer = setTimeout(() => {
      if (!document.hidden && Date.now() < deadline.current) void check();
    }, 4000);
    return () => clearTimeout(timer);
  }, [polling, busy, error, check, payment]);
  const expiry =
    payment?.booking.status === 'PENDING' ? Date.parse(payment.booking.holdExpiresAt) : 0;
  useEffect(() => {
    if (!expiry) return;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (time >= expiry) {
        clearInterval(timer);
        void check();
      }
    }
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [expiry, check]);
  return {
    payment,
    error,
    busy,
    check,
    state,
    now,
    seconds: Math.max(0, Math.ceil((expiry - now) / 1000)),
  };
}
