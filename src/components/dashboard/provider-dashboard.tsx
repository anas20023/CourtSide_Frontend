'use client';

import { DashboardShell, DashboardStat } from './dashboard-shell';
import { ActivityCharts } from './activity-charts';
import { CourtAreaChart, useCourtOverview } from './court-overview';

export function ProviderDashboard() {
  const { stats, chart } = useCourtOverview('provider');

  return (
    <DashboardShell
      eyebrow="Provider workspace"
      title="Provider overview"
      description="Publish courts, set prices, and manage availability."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <DashboardStat
          label="Active courts"
          value={String(stats?.activeCourts ?? '—')}
          note="Published inventory"
        />
        <DashboardStat
          label="All courts"
          value={String(stats?.courts ?? '—')}
          note="Your venue list"
        />
        <DashboardStat
          label="Application"
          value={stats?.applicationStatus ?? '—'}
          note="Current provider status"
        />
      </div>
      <ActivityCharts />
      <section className="mt-4">
        <CourtAreaChart {...chart} title="Courts by area" color="#6b8e23" />
      </section>
    </DashboardShell>
  );
}
