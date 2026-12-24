'use client';

import { useEffect, useState } from 'react';
import { Star, Eye, EyeOff } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import type { Review } from '@/lib/data';
import toast from 'react-hot-toast';

type Results = { items: (Review & { bookingId: string; status: string })[]; total: number };
export function ReviewsPanel({ admin }: { admin: boolean }) {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');
  const [revision, refresh] = useState(0);
  const [busy, setBusy] = useState('');
  const query = '/reviews?page=' + page + (filter ? '&status=' + filter : '');
  const [result, setResult] = useState<{ query: string; data?: Results; error?: string }>();
  useEffect(() => {
    const controller = new AbortController();
    apiFetch<Results>(query, { signal: controller.signal, cache: 'no-store' })
      .then((data) => {
        if (!controller.signal.aborted) {
          if (!data.items.length && page > 1) setPage(page - 1);
          else setResult({ query, data });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ query, error: 'Could not load reviews.' });
      });
    return () => controller.abort();
  }, [query, revision, page]);
  const data = result?.query === query ? result.data : undefined;
  async function moderate(id: string, status: string) {
    setBusy(id);
    try {
      await apiFetch('/reviews/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      refresh((n) => n + 1);
    } catch {
      toast.error('Unable to update this review.');
    } finally {
      setBusy('');
    }
  }
  return (
    <section>
      <div className="mb-5 flex flex-wrap gap-2">
        {['', 'PENDING', 'PUBLISHED', 'HIDDEN'].map((s) => (
          <Button
            key={s}
            size="sm"
            aria-pressed={filter === s}
            variant={filter === s ? 'default' : 'secondary'}
            onClick={() => {
              setPage(1);
              setFilter(s);
            }}
          >
            {s ? s[0] + s.slice(1).toLowerCase() : 'All reviews'}
          </Button>
        ))}
      </div>
      {result?.query === query && result.error ? (
        <Button onClick={() => refresh((n) => n + 1)}>Retry loading reviews</Button>
      ) : !data ? (
        <p role="status">Loading reviews…</p>
      ) : !data.total ? (
        <p className="rounded-xl border p-8 text-center text-sm">No reviews here yet.</p>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {data.items.map((item) => (
              <article key={item.bookingId} className="min-w-0 rounded-2xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-bold wrap-anywhere">{item.court}</h2>
                  <span className="rounded-full bg-secondary px-3 py-1 text-[10px] font-bold">
                    {item.status}
                  </span>
                </div>
                <div className="my-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex text-brand" aria-label={item.rating + ' out of 5'}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        aria-hidden
                        key={n}
                        size={14}
                        fill={n <= item.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </span>
                  {item.name} ·{' '}
                  {new Date(item.createdAt).toLocaleDateString('en-GB', {
                    timeZone: 'Asia/Dhaka',
                    dateStyle: 'medium',
                  })}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-line wrap-anywhere">
                  {item.comment}
                </p>
                {admin && (
                  <div className="mt-5 flex gap-2 border-t pt-4">
                    {item.status !== 'PUBLISHED' && (
                      <Button
                        size="sm"
                        disabled={!!busy}
                        onClick={() => moderate(item.bookingId, 'PUBLISHED')}
                      >
                        <Eye size={14} />
                        Publish
                      </Button>
                    )}
                    {item.status !== 'HIDDEN' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!!busy}
                        onClick={() => moderate(item.bookingId, 'HIDDEN')}
                      >
                        <EyeOff size={14} />
                        Hide
                      </Button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
          {data.total > 10 && (
            <div className="mt-5 flex items-center justify-end gap-3 text-sm">
              <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              {page} / {Math.ceil(data.total / 10)}
              <Button
                variant="secondary"
                disabled={page * 10 >= data.total}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
