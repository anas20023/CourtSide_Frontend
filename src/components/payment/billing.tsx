import { useState, useRef, useEffect, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  gatewayUrl,
  initiatePayment,
  money,
  paymentError,
  paymentState,
  type PaymentStatusResponse,
} from '@/lib/payments';

const fields = [
  {
    name: 'phone',
    label: 'Phone number',
    autoComplete: 'tel',
    pattern: /^(?:\+?88)?01[3-9]\d{8}$/,
    message: 'Enter a Bangladeshi mobile number, such as 01712345678.',
  },
  {
    name: 'address',
    label: 'Billing address',
    autoComplete: 'street-address',
    pattern: /^.{3,50}$/,
    message: 'Enter 3 to 50 characters.',
  },
  {
    name: 'city',
    label: 'City',
    autoComplete: 'address-level2',
    pattern: /^.{2,50}$/,
    message: 'Enter 2 to 50 characters.',
  },
  {
    name: 'postcode',
    label: 'Postcode',
    autoComplete: 'postal-code',
    pattern: /^\d{4}$/,
    message: 'Enter four digits.',
  },
] as const;

export function Billing({
  payment,
  resume,
  disabled,
  check,
  startsAt,
  onSubmitting,
}: {
  payment: PaymentStatusResponse;
  resume: boolean;
  disabled: boolean;
  check: () => Promise<PaymentStatusResponse | undefined>;
  onSubmitting: (value: boolean) => void;
  startsAt: string;
}) {
  const [invalid, setInvalid] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const [stage, setStage] = useState('');
  const lock = useRef<AbortController | null>(null);
  useEffect(() => {
    function reset() {
      lock.current?.abort();
      lock.current = null;
      setStage('');
      onSubmitting(false);
    }
    window.addEventListener('pageshow', reset);
    return () => {
      reset();
      window.removeEventListener('pageshow', reset);
    };
  }, [onSubmitting]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || uncertain || lock.current) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const read = (name: string) => String(values.get(name) ?? '').trim();
    const errors = fields
      .filter((field) => !field.pattern.test(read(field.name)))
      .map((field) => field.name);
    setInvalid(errors);
    if (errors.length) {
      form.querySelector<HTMLInputElement>('[name="' + errors[0] + '"]')?.focus();
      return;
    }
    const controller = new AbortController();
    lock.current = controller;
    onSubmitting(true);
    setStage('Preparing secure checkout…');
    setError('');
    let redirecting = false;
    const { bookingId } = payment;
    try {
      const latest = await check();
      if (!latest || controller.signal.aborted) return;
      const now = Date.now();
      if (
        latest.bookingId !== bookingId ||
        latest.amountMinor !== payment.amountMinor ||
        latest.currency !== payment.currency ||
        !['ready', 'failed', 'cancelled', 'resume'].includes(paymentState(latest, now)) ||
        paymentState(latest, now) !== paymentState(payment, now) ||
        latest.attempts[0]?.createdAt !== payment.attempts[0]?.createdAt ||
        !(Date.parse(startsAt) > now)
      ) {
        setError('Your booking changed. Check its status before continuing.');
        return;
      }
      const result = await initiatePayment(
        {
          bookingId,
          phone: read('phone'),
          address: read('address'),
          city: read('city'),
          postcode: read('postcode'),
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const url = gatewayUrl(result.paymentUrl);
      if (
        Date.parse(latest.booking.holdExpiresAt) <= Date.now() ||
        Date.parse(startsAt) <= Date.now()
      ) {
        await check();
        return;
      }
      setStage('Redirecting to SSLCOMMERZ…');
      window.location.assign(url);
      redirecting = true;
      return;
    } catch (e) {
      if (controller.signal.aborted) return;
      setUncertain(true);
      setError(paymentError(e));
      await check();
    } finally {
      if (!controller.signal.aborted && lock.current === controller && !redirecting) {
        lock.current = null;
        onSubmitting(false);
        setStage('');
      }
    }
  }
  return (
    <Card className="flex min-w-0 flex-col bg-card">
      <CardHeader>
        <CardTitle>Billing information</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <form className="flex flex-1 flex-col" onSubmit={submit} noValidate>
          <div className="grid grid-cols-1 gap-4 pb-6 sm:grid-cols-2">
            {fields.map(({ name, label, autoComplete, message }, index) => (
              <div key={name} className={index < 2 ? 'sm:col-span-2' : ''}>
                <Label htmlFor={name}>{label}</Label>
                <Input
                  id={name}
                  name={name}
                  className="mt-2 h-11 text-base"
                  required
                  autoComplete={autoComplete}
                  type={name === 'phone' ? 'tel' : 'text'}
                  inputMode={name === 'postcode' ? 'numeric' : undefined}
                  readOnly={!!stage}
                  aria-invalid={invalid.includes(name)}
                  aria-describedby={invalid.includes(name) ? name + '-error' : undefined}
                  onChange={() => setInvalid((current) => current.filter((key) => key !== name))}
                />
                {invalid.includes(name) && (
                  <p id={name + '-error'} role="alert" className="mt-1 text-sm text-red-700">
                    {message}
                  </p>
                )}
              </div>
            ))}
          </div>
          <p className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-5 font-bold">
            <span>Total payable · {payment.currency}</span>
            <span className="text-xl tabular-nums">{money(payment)}</span>
          </p>
          <p className="my-4 text-sm text-muted-foreground">
            {resume
              ? 'Only resume if you have not already paid. This opens your existing checkout.'
              : 'Choose your payment method and enter payment details on SSLCOMMERZ.'}
          </p>
          {error && (
            <p role="alert" className="mb-3 text-sm font-medium">
              {error}
            </p>
          )}
          {uncertain && (
            <Button
              type="button"
              variant="secondary"
              disabled={disabled || !!stage}
              className="mb-3 w-full"
              onClick={async () => {
                if (await check()) {
                  setUncertain(false);
                  setError('');
                }
              }}
            >
              Verify payment status
            </Button>
          )}
          <Button
            type="submit"
            className="h-auto min-h-12 w-full whitespace-normal py-2"
            disabled={disabled || uncertain}
            loading={!!stage}
          >
            <LockKeyhole size={16} aria-hidden />
            <span aria-live="polite">{stage || (resume ? 'Resume checkout' : 'Pay now')}</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
