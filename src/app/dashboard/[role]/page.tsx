import { notFound } from 'next/navigation';
import { Suspense } from 'react';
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
    if (view === 'bookings')
      return (
        <DashboardShell
          eyebrow="Admin workspace"
          title="Booking management"
          description="Manage active bookings and review past bookings across all courts."
        >
          <BookingPanel role="admin" />
        </DashboardShell>
      );
    if (view === 'payments')
      return (
        <DashboardShell
          eyebrow="Admin workspace"
          title="Payment management"
          description="Review payments for current and past bookings across all courts."
        >
          <BookingPanel role="admin" paymentsOnly />
        </DashboardShell>
      );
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
    if (view === 'bookings')
      return (
        <DashboardShell
          eyebrow="Provider workspace"
          title="Bookings"
          description="Manage active bookings and review past bookings on your courts and turfs."
        >
          <BookingPanel role="provider" />
        </DashboardShell>
      );
    if (view === 'payments')
      return (
        <DashboardShell
          eyebrow="Provider workspace"
          title="Payments"
          description="Review payments for current and past bookings on your courts and turfs."
        >
          <BookingPanel role="provider" paymentsOnly />
        </DashboardShell>
      );
    return <ProviderDashboard />;
  }
  if (view === 'bookings')
    return (
      <DashboardShell
        eyebrow="Player workspace"
        title="Your bookings"
        description="Manage active reservations and review your past bookings."
      >
        <BookingPanel key="bookings" role="player" />
      </DashboardShell>
    );
  if (view === 'history')
    return (
      <DashboardShell
        eyebrow="Player workspace"
        title="Booking history"
        description="Review completed, cancelled, and expired bookings."
      >
        <BookingPanel key="history" role="player" history />
      </DashboardShell>
    );
  if (view === 'payments')
    return (
      <DashboardShell
        eyebrow="Player workspace"
        title="Payments"
        description="Review payments for your current and past bookings."
      >
        <BookingPanel key="paymentsOnly" role="player" paymentsOnly />
      </DashboardShell>
    );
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
