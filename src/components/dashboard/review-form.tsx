'use client';

import { useRef, useState } from 'react';
import { Star, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';

export function ReviewForm({ bookingId, court }: { bookingId: string; court: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  if (sent)
    return (
      <span role="status" className="text-xs font-semibold">
        Awaiting review
      </span>
    );
  return (
    <>
      <Button size="sm" onClick={() => dialog.current?.showModal()}>
        <Star size={14} />
        Review
      </Button>
      <dialog
        ref={dialog}
        aria-label={'Review ' + court}
        className="m-auto w-[min(94vw,28rem)] rounded-2xl bg-card p-6 text-left whitespace-normal text-foreground shadow-xl backdrop:bg-black/35"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const comment = new FormData(e.currentTarget).get('comment');
            setBusy(true);
            setError('');
            try {
              await apiFetch('/reviews', {
                method: 'POST',
                body: JSON.stringify({ bookingId, rating, comment }),
              });
              dialog.current?.close();
              setSent(true);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Please try again.');
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xl font-bold">{court}</h2>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X size={16} />
            </Button>
          </div>
          <fieldset className="my-4">
            <legend className="text-sm font-medium">Rate your experience</legend>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="inline-block cursor-pointer py-2 pr-2">
                <input
                  type="radio"
                  name="rating"
                  className="peer sr-only"
                  aria-label={n + ' stars'}
                  required
                  checked={rating === n}
                  onChange={() => setRating(n)}
                />
                <Star
                  className="text-brand peer-focus-visible:ring-2"
                  size={30}
                  fill={n <= rating ? 'currentColor' : 'none'}
                />
              </label>
            ))}
          </fieldset>
          <textarea
            aria-label="Review"
            required
            name="comment"
            maxLength={500}
            className="w-full rounded-xl border bg-background p-3 text-sm"
            rows={4}
            placeholder="How was the court, surface or lighting?"
          />
          <p className="my-3 text-xs text-muted-foreground">
            Your first name and review may appear on the homepage after approval.
          </p>
          {error && (
            <p role="alert" className="mb-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" loading={busy}>
            Submit review
          </Button>
        </form>
      </dialog>
    </>
  );
}
