'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Check, CreditCard, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AsyncButton } from '@/components/ui/async-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Booking = {
  id: string;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  courtSlot?: {
    startsAt: string;
    endsAt: string;
    priceMinor: number;
    court: { name: string; area: string };
  } | null;
  payment?: { status: string } | null;
};
type BookingPage = { items: Booking[]; meta: { page: number; totalPages: number } };

const money = (minor = 0) => `৳${(minor / 100).toLocaleString('en-BD')}`;
const date = (value?: string) =>
  value
    ? new Date(value).toLocaleString('en-BD', {
        timeZone: 'Asia/Dhaka',
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '—';

export function BookingPanel({
  role,
  history = false,
  paymentsOnly = false,
}: {
  role: 'admin' | 'provider' | 'player';
  history?: boolean;
  paymentsOnly?: boolean;
}) {
  const [result, setResult] = useState<{ query: string; data: BookingPage | null } | null>(null);
  const [revision, refresh] = useState(0);
  const [page, setPage] = useState(1);
  const [updating, setUpdating] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    status: 'APPROVED' | 'COMPLETED' | 'CANCELLED';
    label: string;
  } | null>(null);
  const path = `/bookings?page=${page}&pageSize=10&history=${history}`;
  const query = path + '#' + revision;
  const loading = result?.query !== query;
  const data = loading ? null : result.data;
  useEffect(() => {
    const controller = new AbortController();
    apiFetch<BookingPage>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ query, data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({ query, data: null });
        toast.error(error instanceof Error ? error.message : 'Unable to load bookings.');
      });
    return () => controller.abort();
  }, [query, path]);
  const items = data?.items ?? [];
  async function update(id: string, status: 'APPROVED' | 'COMPLETED' | 'CANCELLED') {
    try {
      await apiFetch(`/bookings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`Booking ${status.toLowerCase()}.`);
      refresh((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update booking.');
    }
  }
  async function updatePayment(id: string, status: 'PAID' | 'FAILED' | 'REFUNDED') {
    try {
      await apiFetch(`/bookings/${id}/payment`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success('Payment updated.');
      refresh((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update payment.');
    }
  }
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">
            {history
              ? 'Completed and cancelled'
              : paymentsOnly
                ? 'Payment activity'
                : 'Live booking activity'}
          </p>
          <CardTitle className="mt-1">
            {history
              ? 'Booking history'
              : paymentsOnly
                ? 'Your payments'
                : role === 'player'
                  ? 'Your bookings'
                  : 'Bookings on your inventory'}
          </CardTitle>
        </div>
        <CalendarDays className="text-brand" size={20} aria-hidden="true" />
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="grid gap-3 p-6">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton className="h-14 w-full" key={index} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No bookings in this view.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Court</TableHead>
                <TableHead>{role === 'player' ? 'Provider' : 'Player'}</TableHead>
                <TableHead>Slot</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <p className="font-semibold">
                      {item.courtSlot?.court.name ?? 'Court unavailable'}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.courtSlot?.court.area}</p>
                  </TableCell>
                  <TableCell>
                    {role === 'player' ? (
                      'CourtSide provider'
                    ) : (
                      <>
                        <p className="font-semibold">{item.user.name}</p>
                        <p className="text-xs text-muted-foreground">{item.user.email}</p>
                      </>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs">
                    {date(item.courtSlot?.startsAt)}
                    <br />
                    to {date(item.courtSlot?.endsAt)}
                  </TableCell>
                  <TableCell>
                    {money(item.courtSlot?.priceMinor)}
                    <p className="text-xs text-muted-foreground">
                      {item.payment?.status ?? 'PENDING'}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge>{item.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {!history &&
                        (role === 'provider' || role === 'admin') &&
                        item.status === 'PENDING' && (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() =>
                              setConfirmAction({
                                id: item.id,
                                status: 'APPROVED',
                                label: 'approve this booking',
                              })
                            }
                            aria-label="Approve booking"
                          >
                            <Check size={15} />
                          </Button>
                        )}
                      {!history &&
                        (role === 'provider' || role === 'admin') &&
                        item.status === 'APPROVED' && (
                          <Button
                            size="sm"
                            onClick={() =>
                              setConfirmAction({
                                id: item.id,
                                status: 'COMPLETED',
                                label: 'complete this booking',
                              })
                            }
                          >
                            Complete
                          </Button>
                        )}
                      {!history && item.status !== 'COMPLETED' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() =>
                            setConfirmAction({
                              id: item.id,
                              status: 'CANCELLED',
                              label: 'cancel this booking',
                            })
                          }
                          aria-label="Cancel booking"
                        >
                          <X size={15} />
                        </Button>
                      )}
                      {(role === 'provider' || role === 'admin') &&
                        !history &&
                        item.payment?.status === 'PENDING' && (
                          <AsyncButton
                            size="sm"
                            variant="secondary"
                            onClick={() => updatePayment(item.id, 'PAID')}
                            aria-label="Mark payment paid"
                          >
                            <CreditCard size={15} />
                          </AsyncButton>
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {!loading && data && data.meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-5 py-4">
            <p className="text-xs text-muted-foreground">
              Page {data.meta.page} of {data.meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft size={15} />
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={15} />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
      <ConfirmDialog
        open={confirmAction !== null}
        pending={updating}
        title="Confirm booking action"
        description={`Are you sure you want to ${confirmAction?.label ?? 'continue'}?`}
        confirmLabel="Continue"
        onClose={() => setConfirmAction(null)}
        onConfirm={async () => {
          if (!confirmAction) return;
          setUpdating(true);
          try {
            await update(confirmAction.id, confirmAction.status);
            setConfirmAction(null);
          } finally {
            setUpdating(false);
          }
        }}
      />
    </Card>
  );
}
