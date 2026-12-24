'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { authDestination } from '@/lib/auth-destination';
import { DashboardShell } from './dashboard-shell';
import { ActivityCharts } from './activity-charts';
import { CourtAreaChart, useCourtOverview } from './court-overview';

export function PlayerDashboard() {
  const { destination } = authDestination(useSearchParams());
  const selectedCourt = destination?.startsWith('/courts/') ? destination : null;
  const { stats, chart } = useCourtOverview('player');

  return (
    <DashboardShell
      eyebrow="Player workspace"
      title="Player overview"
      description="Find a court and manage your bookings."
    >
      <ActivityCharts playerCourts={stats?.availableCourts ?? null} />
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <CourtAreaChart {...chart} title="Available courts by area" color="#172019" />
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
