'use client';

import { DashboardStat } from './dashboard-shell';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '@/lib/api';
import { money } from '@/lib/payments';
import { Button } from '@/components/ui/button';

type Stats = {
  bookings: { total: number; upcoming: number; byStatus: Record<string, number> };
  payments: {
    byStatus: Record<string, { count: number }>;
    paidByCurrency: { currency: string; amountMinor: number }[];
  };
};
const colors: Record<string, string> = {
  PAID: '#14604c',
  PENDING: '#b88416',
  FAILED: '#b95643',
  REFUNDED: '#567ba2',
};
function label(s: string) {
  return s[0] + s.slice(1).toLowerCase();
}
type Props = {
  playerCourts?: number | null;
  adminStats?: { users: number; courts: number; applications: number };
};

export function ActivityCharts({ playerCourts, adminStats }: Props) {
  const [stats, setStats] = useState<Stats>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    function load() {
      apiFetch<Stats>('/dashboard/stats', { cache: 'no-store', signal: controller.signal })
        .then((data) => {
          setStats(data);
          setError(false);
        })
        .catch(() => {
          if (!controller.signal.aborted) setError(true);
        });
    }
    load();
    window.addEventListener('focus', load);
    return () => {
      controller.abort();
      window.removeEventListener('focus', load);
    };
  }, [retry]);
  if (error)
    return (
      <Button className="mt-4" variant="secondary" onClick={() => setRetry((n) => n + 1)}>
        Reload activity
      </Button>
    );
  if (!stats)
    return (
      <div
        role="status"
        aria-label="Loading activity"
        className="mt-4 h-60 animate-pulse rounded-xl bg-secondary"
      />
    );
  const { bookings, payments } = stats;
  const { COMPLETED, CANCELLED, EXPIRED } = bookings.byStatus;
  const closed = COMPLETED + CANCELLED + EXPIRED;
  const bars = Object.entries(bookings.byStatus).map(([name, count]) => ({
    name: label(name),
    count,
  }));
  const slices = Object.entries(payments.byStatus).map(([name, { count }]) => ({
    name: label(name),
    count,
    fill: colors[name],
  }));
  const total = slices.reduce((n, s) => n + s.count, 0);
  return (
    <>
      {adminStats && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardStat label="Users" value={String(adminStats.users)} note="All accounts" />
          <DashboardStat
            label="Active courts"
            value={String(adminStats.courts)}
            note="Published inventory"
          />
          <DashboardStat
            label="Applications"
            value={String(adminStats.applications)}
            note="Total submitted"
          />
          <DashboardStat
            label="Order success rate"
            value={closed ? Math.round((COMPLETED * 100) / closed) + '%' : '—'}
            note={COMPLETED + ' completed out of ' + closed + ' closed bookings'}
          />
        </div>
      )}
      {playerCourts !== undefined && (
        <div className="grid gap-3 sm:grid-cols-3">
          <DashboardStat
            label="Available courts"
            value={String(playerCourts ?? '—')}
            note="Open to book"
          />
          <DashboardStat
            label="Active bookings"
            value={String(
              bookings.byStatus.PENDING + bookings.byStatus.APPROVED + bookings.byStatus.PAID,
            )}
            note="Includes pending reservations"
          />
          <DashboardStat
            label="Completed visits"
            value={String(bookings.byStatus.COMPLETED)}
            note="Review from booking history"
          />
        </div>
      )}
      <section
        className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]"
        aria-label="Booking and payment activity"
      >
        <article className="min-w-0 rounded-xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">{bookings.total} bookings</h2>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
              {bookings.upcoming} upcoming
            </span>
          </div>
          <div className="mt-4 h-52">
            {bookings.total ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={bars} margin={{ right: 22, left: 0 }}>
                  <CartesianGrid horizontal={false} stroke="#e6ebe3" />
                  <XAxis type="number" allowDecimals={false} hide />
                  <YAxis
                    width={78}
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <Tooltip cursor={{ fill: '#f2f6ee' }} />
                  <Bar
                    name="Bookings"
                    dataKey="count"
                    fill="#14604c"
                    barSize={14}
                    radius={[0, 6, 6, 0]}
                    label={{ position: 'right', fontSize: 12 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="grid h-full place-items-center text-sm text-muted-foreground">
                No bookings yet
              </p>
            )}
          </div>
        </article>
        <article className="min-w-0 rounded-xl border bg-card p-5">
          <h2 className="text-lg font-bold">Payments</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Paid · {payments.paidByCurrency.map(money).join(' / ') || '—'}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-around gap-3">
            <div className="relative h-44 w-44">
              {total ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slices.filter((s) => s.count)}
                      dataKey="count"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={77}
                      paddingAngle={2}
                    />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="absolute inset-3 rounded-full border-[20px] border-secondary" />
              )}
              <span className="pointer-events-none absolute inset-0 grid place-items-center text-2xl font-bold">
                {total}
              </span>
            </div>
            <ul className="min-w-32 space-y-3">
              {slices.map((s) => (
                <li key={s.name} className="flex items-center gap-2 text-sm">
                  <span className="size-2 rounded-full" style={{ background: s.fill }} />
                  {s.name}
                  <strong className="ml-auto">{s.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>
    </>
  );
}
