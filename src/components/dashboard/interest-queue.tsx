'use client';

import { useEffect, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import type { Page } from '@/lib/payments';
import { MarkdownDescription } from '@/components/markdown-description';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardShell } from './dashboard-shell';

type Application = {
  id: string;
  user: { name: string };
  email: string;
  location: string;
  phoneNumber: string;
  descriptionMarkdown: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
};

const endpoint = '/users/provider-applications';

export function InterestQueue() {
  const [pageNumber, setPageNumber] = useState(1);
  const [page, setPage] = useState<Page<Application>>();
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<{
    item: Application;
    action: 'Details' | 'Approve' | 'Reject';
  }>();
  const [saving, setSaving] = useState(false);

  function load(pageNumber: number, signal?: AbortSignal) {
    return apiFetch<Page<Application>>(endpoint + '?page=' + pageNumber, { signal })
      .then((data) => {
        setPage(data);
        setError('');
      })
      .catch((error) => {
        if (!signal?.aborted) setError(error.message || 'Unable to load applications.');
      });
  }
  useEffect(() => {
    const controller = new AbortController();
    void load(pageNumber, controller.signal);
    return () => controller.abort();
  }, [pageNumber]);

  async function decide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!page || !dialog || dialog.action === 'Details' || saving) return;
    const { item, action } = dialog;
    const reason = String(new FormData(event.currentTarget).get('reason') ?? '').trim();
    if (action === 'Reject' && !reason) return toast.error('Enter a rejection reason.');

    setSaving(true);
    try {
      const updated = await apiFetch<Application>(endpoint + '/' + item.id, {
        method: 'PATCH',
        body: JSON.stringify({
          status: action === 'Approve' ? 'APPROVED' : 'REJECTED',
          rejectionReason: reason || undefined,
        }),
      });
      setPage({ ...page, items: page.items.map((row) => (row.id === item.id ? updated : row)) });
      setDialog(undefined);
      toast.success(action === 'Approve' ? 'Application approved.' : 'Application rejected.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update application.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell
      eyebrow="Admin workspace"
      title="Interest Queue"
      description="Review provider applications and venue details."
    >
      {error ? (
        <div role="alert">
          {error}{' '}
          <Button variant="secondary" onClick={() => void load(pageNumber)}>
            Retry
          </Button>
        </div>
      ) : page?.meta.page !== pageNumber ? (
        <Skeleton className="h-48" />
      ) : (
        <section className="divide-y rounded-xl border bg-card">
          {!page.items.length && <p className="p-5 text-sm">No applications yet.</p>}
          {page.items.map((item) => (
            <article
              key={item.id}
              className="grid items-center gap-4 p-5 text-sm lg:grid-cols-[1fr_1fr_1.3fr_auto]"
            >
              <div className="wrap-anywhere">
                <p className="font-bold">{item.user.name}</p>
                <p className="text-muted-foreground">{item.email}</p>
              </div>
              <div className="wrap-anywhere">
                <p>{item.location}</p>
                <p className="text-muted-foreground">{item.phoneNumber}</p>
              </div>
              <MarkdownDescription source={item.descriptionMarkdown} className="line-clamp-2" />
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{item.status}</Badge>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setDialog({ item, action: 'Details' })}
                >
                  Details
                </Button>
                {item.status === 'PENDING' && (
                  <>
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => setDialog({ item, action: 'Approve' })}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDialog({ item, action: 'Reject' })}
                    >
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </article>
          ))}
          {page.meta.totalPages > 1 && (
            <footer className="flex items-center justify-between gap-2 p-4 text-xs">
              <Button
                size="sm"
                variant="secondary"
                disabled={pageNumber === 1}
                onClick={() => setPageNumber(pageNumber - 1)}
              >
                Previous
              </Button>
              Page {pageNumber} of {page.meta.totalPages} · {page.meta.total} applications
              <Button
                size="sm"
                variant="secondary"
                disabled={pageNumber >= page.meta.totalPages}
                onClick={() => setPageNumber(pageNumber + 1)}
              >
                Next
              </Button>
            </footer>
          )}
        </section>
      )}
      {dialog && (
        <Modal
          open
          busy={saving}
          title={
            dialog.action === 'Details' ? 'Application details' : dialog.action + ' application'
          }
          description={dialog.item.user.name + ' · ' + dialog.item.location}
          onClose={() => setDialog(undefined)}
        >
          <p className="text-sm wrap-anywhere">
            {dialog.item.email} · {dialog.item.phoneNumber}
          </p>
          {dialog.action === 'Details' ? (
            <>
              <MarkdownDescription source={dialog.item.descriptionMarkdown} />
              {dialog.item.rejectionReason && (
                <p>Rejection reason · {dialog.item.rejectionReason}</p>
              )}
              <Button variant="secondary" onClick={() => setDialog(undefined)}>
                Close
              </Button>
            </>
          ) : (
            <form className="grid gap-4" onSubmit={decide}>
              {dialog.action === 'Approve' ? (
                <p>This will grant provider access and email the applicant.</p>
              ) : (
                <Label>
                  Rejection reason
                  <textarea
                    className="mt-2 min-h-28 w-full rounded-lg border bg-background p-3"
                    name="reason"
                    required
                    maxLength={1000}
                    disabled={saving}
                    placeholder="Explain what needs attention…"
                  />
                </Label>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => setDialog(undefined)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={saving}
                  variant={dialog.action === 'Approve' ? 'success' : 'danger'}
                >
                  {dialog.action} application
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </DashboardShell>
  );
}
