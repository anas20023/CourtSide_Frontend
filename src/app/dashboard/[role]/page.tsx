import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { LogoutButton } from '@/components/auth/logout-button';
import { Navbar } from '@/components/landing/navbar';

const roles = new Set(['player', 'provider', 'admin']);

async function DashboardContent({
    params,
}: {
    params: Promise<{ role: string }>;
}) {
    const { role } = await params;
    if (!roles.has(role)) notFound();

    const title =
        role === 'admin'
            ? 'Admin dashboard'
            : role === 'provider'
              ? 'Provider dashboard'
              : 'Player dashboard';
    const description =
        role === 'admin'
            ? 'Review the CourtSide platform.'
            : role === 'provider'
              ? 'Manage your courts and availability.'
              : 'Keep track of your bookings and next games.';

    return (
        <>
            <Navbar />
            <main className="mx-auto w-[calc(100%-32px)] max-w-290 py-14 sm:w-[calc(100%-48px)] sm:py-20">
                <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-[.16em] text-brand">
                            {role} account
                        </p>
                        <h1 className="mt-3 text-4xl font-bold tracking-[-.06em] sm:text-6xl">
                            {title}
                        </h1>
                        <p className="mt-4 text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    <LogoutButton />
                </div>
                <section className="mt-8 rounded-2xl border border-border bg-white p-6 sm:p-8">
                    <h2 className="text-xl font-bold">Welcome to CourtSide.</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Your role-based workspace is ready. More booking tools
                        can be added here next.
                    </p>
                </section>
            </main>
        </>
    );
}

export default function DashboardPage({
    params,
}: {
    params: Promise<{ role: string }>;
}) {
    return (
        <Suspense
            fallback={
                <main className="mx-auto max-w-290 px-4 py-24 text-sm text-muted-foreground">
                    Loading dashboard…
                </main>
            }>
            <DashboardContent params={params} />
        </Suspense>
    );
}
