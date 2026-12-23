'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

export function BookingDate({ day, today }: { day: string; today: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Label className="my-4 grid max-w-xs gap-2 text-sm font-semibold">
      Booking date (Dhaka)
      {pending ? (
        <Skeleton className="h-11 w-full" />
      ) : (
        <Input
          key={day}
          type="date"
          min={today}
          defaultValue={day}
          className="h-11 min-w-0"
          onChange={(e) => {
            const input = e.currentTarget;
            if (!input.value || !input.validity.valid) return;
            const url = new URL(window.location.href);
            url.searchParams.set('date', input.value);
            url.searchParams.delete('page');
            startTransition(() => router.replace(url.pathname + url.search, { scroll: false }));
          }}
        />
      )}
    </Label>
  );
}
