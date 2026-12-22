import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';
import { PlayerDashboard } from '@/components/dashboard/player-dashboard';
import { ProviderDashboard } from '@/components/dashboard/provider-dashboard';

const roles = new Set(['player', 'provider', 'admin']);

async function DashboardContent({ params }: { params: Promise<{ role: string }> }) {
    const { role } = await params;
    if (!roles.has(role)) notFound();

    if (role === 'admin') return <AdminDashboard />;
    if (role === 'provider') return <ProviderDashboard />;
    return <PlayerDashboard />;
}

export default function DashboardPage({ params }: { params: Promise<{ role: string }> }) {
    return (
        <Suspense fallback={<main className="mx-auto max-w-290 px-4 py-24 text-sm text-muted-foreground">Loading dashboard…</main>}>
            <DashboardContent params={params} />
        </Suspense>
    );
}
