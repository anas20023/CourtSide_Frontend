'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { authDestination } from '@/lib/auth-destination';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { DashboardShell, DashboardStat } from './dashboard-shell';
import { getBookings } from '@/lib/payments';
import { useRefreshOnReturn } from '@/components/payment/use-payment';
import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function PlayerDashboardLegacy() {
  return (
    <DashboardShell
      eyebrow="Player workspace"
      title="Player overview"
      description="Find a court and manage your bookings."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <DashboardStat label="Upcoming games" value="—" note="Book your first court" />
        <DashboardStat label="Saved courts" value="—" note="Explore nearby clubs" />
        <DashboardStat label="Games played" value="—" note="Your season starts here" />
      </div>
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-lime">
                Next booking
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-[-.04em]">No court booked yet.</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-primary-foreground/70">
                Find a court, choose a slot, and send the details to your crew.
              </p>
            </div>
            <CalendarDays className="text-lime" />
          </div>
          <Link
            className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-bold text-foreground transition hover:-translate-y-0.5"
            href="/courts"
          >
            Browse courts <ArrowUpRight size={16} />
          </Link>
        </article>
        <article className="rounded-xl border border-border bg-background p-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">
            Quick find
          </p>
          <h2 className="mt-3 text-xl font-bold">Courts around you</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Compare price, surface, and available times across CourtSide clubs.
          </p>
          <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-court-muted">
            <MapPin size={16} /> Dhanmondi · Uttara · Banani
          </p>
        </article>
      </section>
    </DashboardShell>
  );
}

type PlayerOverview = {
  stats: { availableCourts: number };
  courtsByArea: { area: string; count: number }[];
};

export function PlayerDashboard() {
  const { destination } = authDestination(useSearchParams());
  const selectedCourt = destination?.startsWith('/courts/') ? destination : null;
  const [count, setCount] = useState<number>();
  const loadCount = useCallback(() => {
    getBookings(1, false, undefined, 1)
      .then(({ meta }) => setCount(meta.total))
      .catch(() => setCount(undefined));
  }, []);
  useRefreshOnReturn(loadCount);
  useEffect(loadCount, [loadCount]);
  const [data, setData] = useState<PlayerOverview | null>(null);
  useEffect(() => {
    apiFetch<PlayerOverview>('/overview/player')
      .then(setData)
      .catch(() => undefined);
  }, []);
  return (
    <DashboardShell
      eyebrow="Player workspace"
      title="Player overview"
      description="Find a court and manage your bookings."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <DashboardStat
          label="Available courts"
          value={String(data?.stats.availableCourts ?? '—')}
          note="Open to book"
        />
        <DashboardStat
          label="Active bookings"
          value={String(count ?? '—')}
          note="Includes pending reservations"
        />
        <DashboardStat label="Saved courts" value="0" note="Build your shortlist" />
      </div>
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <article className="rounded-xl border border-border bg-background p-5 sm:p-6">
          <p className="text-xs font-semibold text-muted-foreground">CourtSide network</p>
          <h2 className="mt-1 text-xl font-bold">Available courts by area</h2>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.courtsByArea ?? []}>
                <CartesianGrid vertical={false} stroke="#e2e6df" />
                <XAxis dataKey="area" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#172019" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-lime">
            Book a court
          </p>
          <h2 className="mt-4 text-2xl font-bold">Choose a court, then invite your crew.</h2>
          <p className="mt-2 text-sm leading-6 text-primary-foreground/70">
            Compare price, surface, and location across the live CourtSide network.
          </p>
          <Link
            className="mt-7 inline-flex h-11 items-center rounded-full bg-lime px-5 text-sm font-bold text-foreground"
            href={selectedCourt ?? '/courts'}
          >
            {selectedCourt ? 'Resume booking' : 'Browse courts'}
          </Link>
        </article>
      </section>
    </DashboardShell>
  );
}
