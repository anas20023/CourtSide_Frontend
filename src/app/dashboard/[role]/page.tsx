import { ReviewsPanel } from '@/components/dashboard/reviews-panel';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { InterestQueue } from '@/components/dashboard/interest-queue';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';
import { PlayerDashboard } from '@/components/dashboard/player-dashboard';
import { ProviderDashboard } from '@/components/dashboard/provider-dashboard';
import { DashboardSettings } from '@/components/dashboard/dashboard-settings';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { AdminUserManagement } from '@/components/dashboard/admin-user-management';
import { AdminCourtsPanel } from '@/components/dashboard/admin-courts-panel';
import { BookingPanel } from '@/components/dashboard/booking-panel';
import { ProviderInventoryPanel } from '@/components/dashboard/provider-inventory-panel';
import { Skeleton } from '@/components/ui/skeleton';

const workspaces = {
  player: 'Player workspace',
  provider: 'Provider workspace',
  admin: 'Admin workspace',
};

async function DashboardContent({
  params,
  searchParams,
}: {
  params: Promise<{ role: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { role } = await params;
  const { view } = await searchParams;
  if (role !== 'player' && role !== 'provider' && role !== 'admin') notFound();

  if (view === 'bookings' || view === 'payments') {
    const payments = view === 'payments';
    const title = payments ? 'Payments' : 'Bookings';
    const scope = { player: 'your account', provider: 'your courts', admin: 'all courts' };
    return (
      <DashboardShell
        eyebrow={workspaces[role]}
        title={title}
        description={'Current and past ' + view + ' for ' + scope[role]}
      >
        <BookingPanel key={view} role={role} paymentsOnly={payments} />
      </DashboardShell>
    );
  }

  if (view === 'reviews')
    return (
      <DashboardShell
        eyebrow="Player feedback"
        title={role === 'admin' ? 'Manage reviews' : 'Review history'}
        description={
          role === 'admin'
            ? 'Choose which reviews appear on the homepage.'
            : role === 'provider'
              ? 'Feedback from players at your venues.'
              : 'Review completed visits from your booking history.'
        }
      >
        <ReviewsPanel admin={role === 'admin'} />
      </DashboardShell>
    );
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
  if (role === 'admin') {
    if (view === 'users')
      return (
        <DashboardShell
          eyebrow="Admin workspace"
          title="User management"
          description="Manage platform accounts with Better Auth."
        >
          <AdminUserManagement />
        </DashboardShell>
      );
    if (view === 'courts')
      return (
        <DashboardShell
          eyebrow="Admin workspace"
          title="Court management"
          description="Review and publish the platform inventory."
        >
          <AdminCourtsPanel />
        </DashboardShell>
      );
    if (view === 'queue') return <InterestQueue />;
    return <AdminDashboard />;
  }
  if (role === 'provider') {
    if (view === 'inventory')
      return (
        <DashboardShell
          eyebrow="Provider workspace"
          title="Provider inventory"
          description="Publish courts and turfs, manage images, prices, and available slots."
        >
          <ProviderInventoryPanel />
        </DashboardShell>
      );
    return <ProviderDashboard />;
  }
  if (view === 'history') redirect('/dashboard/player?view=bookings#booking-history');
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
        <main className="mx-auto grid max-w-290 gap-4 px-4 py-24">
          <Skeleton className="h-12 w-56" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-64 w-full" />
        </main>
      }
    >
      <DashboardContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
