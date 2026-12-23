import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';
import { PlayerDashboard } from '@/components/dashboard/player-dashboard';
import { ProviderDashboard } from '@/components/dashboard/provider-dashboard';
import { DashboardSettings } from '@/components/dashboard/dashboard-settings';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { AdminUsersPanel } from '@/components/dashboard/admin-users-panel';
import { AdminCourtsPanel } from '@/components/dashboard/admin-courts-panel';
import { BookingPanel } from '@/components/dashboard/booking-panel';
import { ProviderCourtManager } from '@/components/dashboard/provider-court-manager';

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
  if (role === 'admin') {
    if (view === 'users')
      return <DashboardShell eyebrow="Admin workspace" title="User management" description="Manage platform accounts with Better Auth."><AdminUsersPanel /></DashboardShell>;
    if (view === 'courts')
      return <DashboardShell eyebrow="Admin workspace" title="Court management" description="Review and publish the platform inventory."><AdminCourtsPanel /></DashboardShell>;
    if (view === 'bookings')
      return <DashboardShell eyebrow="Admin workspace" title="Booking management" description="Review booking activity and take operational actions."><BookingPanel role="admin" /></DashboardShell>;
    if (view === 'payments')
      return <DashboardShell eyebrow="Admin workspace" title="Payment management" description="Review payment status alongside every booking."><BookingPanel role="admin" /></DashboardShell>;
    return <AdminDashboard />;
  }
  if (role === 'provider') {
    if (view === 'inventory')
      return <DashboardShell eyebrow="Provider workspace" title="Provider inventory" description="Publish courts and turfs, manage images, prices, and available slots."><ProviderCourtManager /></DashboardShell>;
    if (view === 'bookings')
      return <DashboardShell eyebrow="Provider workspace" title="Bookings" description="Manage bookings made on your courts and turfs."><BookingPanel role="provider" /></DashboardShell>;
    if (view === 'payments')
      return <DashboardShell eyebrow="Provider workspace" title="Payments" description="Review and update payment status for your bookings."><BookingPanel role="provider" /></DashboardShell>;
    return <ProviderDashboard />;
  }
  if (view === 'bookings')
    return <DashboardShell eyebrow="Player workspace" title="Your bookings" description="Manage upcoming court bookings in one place."><BookingPanel role="player" /></DashboardShell>;
  if (view === 'history')
    return <DashboardShell eyebrow="Player workspace" title="Booking history" description="Review completed, cancelled, and expired bookings."><BookingPanel role="player" history /></DashboardShell>;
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
