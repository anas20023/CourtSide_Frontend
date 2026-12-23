'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Check, CreditCard, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Booking = {
  id: string;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  courtSlot?: { startsAt: string; endsAt: string; priceMinor: number; court: { name: string; area: string } } | null;
  payment?: { status: string } | null;
};
type BookingPage = { items: Booking[]; meta: { page: number; totalPages: number } };

const money = (minor = 0) => `৳${(minor / 100).toLocaleString('en-BD')}`;
const date = (value?: string) => (value ? new Date(value).toLocaleString('en-BD', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

export function BookingPanel({ role, history = false }: { role: 'admin' | 'provider' | 'player'; history?: boolean }) {
  const [data, setData] = useState<BookingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { setData(await apiFetch<BookingPage>('/bookings?page=1&pageSize=50')); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Unable to load bookings.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  const items = (data?.items ?? []).filter((item) => history ? ['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(item.status) : !['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(item.status));
  async function update(id: string, status: 'APPROVED' | 'COMPLETED' | 'CANCELLED') {
    try { await apiFetch(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); toast.success(`Booking ${status.toLowerCase()}.`); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Unable to update booking.'); }
  }
  async function updatePayment(id: string, status: 'PAID' | 'FAILED' | 'REFUNDED') {
    try { await apiFetch(`/bookings/${id}/payment`, { method: 'PATCH', body: JSON.stringify({ status }) }); toast.success('Payment updated.'); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Unable to update payment.'); }
  }
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div><p className="text-xs font-semibold text-muted-foreground">{history ? 'Completed and cancelled' : 'Live booking activity'}</p><CardTitle className="mt-1">{history ? 'Booking history' : role === 'player' ? 'Your bookings' : 'Bookings on your inventory'}</CardTitle></div>
        <CalendarDays className="text-brand" size={20} aria-hidden="true" />
      </CardHeader>
      <CardContent className="p-0">
        {loading ? <p className="p-6 text-sm text-muted-foreground">Loading bookings…</p> : items.length === 0 ? <p className="p-6 text-sm text-muted-foreground">No bookings in this view.</p> : (
          <Table><TableHeader><TableRow><TableHead>Court</TableHead><TableHead>{role === 'player' ? 'Provider' : 'Player'}</TableHead><TableHead>Slot</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>
            {items.map((item) => <TableRow key={item.id}>
              <TableCell><p className="font-semibold">{item.courtSlot?.court.name ?? 'Court unavailable'}</p><p className="text-xs text-muted-foreground">{item.courtSlot?.court.area}</p></TableCell>
              <TableCell>{role === 'player' ? 'CourtSide provider' : <><p className="font-semibold">{item.user.name}</p><p className="text-xs text-muted-foreground">{item.user.email}</p></>}</TableCell>
              <TableCell className="whitespace-nowrap text-xs">{date(item.courtSlot?.startsAt)}<br />to {date(item.courtSlot?.endsAt)}</TableCell>
              <TableCell>{money(item.courtSlot?.priceMinor)}<p className="text-xs text-muted-foreground">{item.payment?.status ?? 'PENDING'}</p></TableCell>
              <TableCell><Badge>{item.status}</Badge></TableCell>
              <TableCell><div className="flex justify-end gap-2">
                {!history && (role === 'provider' || role === 'admin') && item.status === 'PENDING' && <Button size="sm" variant="success" onClick={() => void update(item.id, 'APPROVED')} aria-label="Approve booking"><Check size={15} /></Button>}
                {!history && (role === 'provider' || role === 'admin') && item.status === 'APPROVED' && <Button size="sm" onClick={() => void update(item.id, 'COMPLETED')}>Complete</Button>}
                {!history && item.status !== 'COMPLETED' && <Button size="sm" variant="danger" onClick={() => void update(item.id, 'CANCELLED')} aria-label="Cancel booking"><X size={15} /></Button>}
                {(role === 'provider' || role === 'admin') && !history && item.payment?.status === 'PENDING' && <Button size="sm" variant="secondary" onClick={() => void updatePayment(item.id, 'PAID')} aria-label="Mark payment paid"><CreditCard size={15} /></Button>}
              </div></TableCell>
            </TableRow>)}
          </TableBody></Table>
        )}
      </CardContent>
    </Card>
  );
}
