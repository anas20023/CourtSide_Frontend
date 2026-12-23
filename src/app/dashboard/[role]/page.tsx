import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';
import { PlayerDashboard } from '@/components/dashboard/player-dashboard';
import { ProviderDashboard } from '@/components/dashboard/provider-dashboard';
import { DashboardSettings } from '@/components/dashboard/dashboard-settings';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';

const roles = new Set(['player', 'provider', 'admin']);

async function DashboardContent({
  params,
  searchParams,
}: {
  params: Promise<{ role: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { role } = await params;
  const { view } = await searchParams;
  if (!roles.has(role)) notFound();

  if (view === 'settings') {
    return (
      <DashboardShell
        eyebrow="Account settings"
        title="Settings"
        description="Manage your profile and account security."
      >
        <DashboardSettings />
      </DashboardShell>
    );
  }
  if (role === 'admin') return <AdminDashboard />;
  if (role === 'provider') return <ProviderDashboard />;
  return <PlayerDashboard />;
}

export default function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ role: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-290 px-4 py-24 text-sm text-muted-foreground">
          Loading dashboard…
        </main>
      }
    >
      <DashboardContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
