'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ActivityCharts } from './activity-charts';
import { DashboardShell } from './dashboard-shell';

type Overview = {
  stats: { users: number; courts: number; applications: number };
  recentApplications: { id: string; status: string; location: string; user: { name: string } }[];
};

export function AdminDashboard() {
  const [overview, setOverview] = useState<Overview>();
  const [error, setError] = useState('');

  function load(signal?: AbortSignal) {
    return apiFetch<Overview>('/overview/admin', { signal })
      .then((data) => {
        setOverview(data);
        setError('');
      })
      .catch((error) => {
        if (!signal?.aborted) setError(error.message || 'Unable to load the overview.');
      });
  }

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, []);

  return (
    <DashboardShell
      eyebrow="Admin workspace"
      title="Admin overview"
      description="Review provider applications and platform activity."
    >
      <ActivityCharts adminStats={overview?.stats} />
      <section className="mt-4 rounded-xl border bg-card p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Recent applications</h2>
          <Link
            className="text-sm font-semibold text-brand hover:underline"
            href="/dashboard/admin?view=queue"
          >
            View queue
          </Link>
        </div>
        {error && (
          <div role="alert">
            {error}{' '}
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        )}
        {!overview && !error && <Skeleton className="h-20" />}
        {overview?.recentApplications.length === 0 && (
          <p className="text-sm">No applications yet.</p>
        )}
        {overview?.recentApplications.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 border-t py-3 text-sm"
          >
            <div className="min-w-0 wrap-anywhere">
              <p className="font-semibold">{item.user.name}</p>
              <p className="text-muted-foreground">{item.location}</p>
            </div>
            <Badge>{item.status}</Badge>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
