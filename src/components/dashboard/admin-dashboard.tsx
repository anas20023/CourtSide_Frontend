'use client';

import { Activity, ShieldCheck, UsersRound } from 'lucide-react';
import { DashboardShell, DashboardStat } from './dashboard-shell';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
type Application = {
  id: string;
  location: string;
  email: string;
  descriptionMarkdown: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  user: { name: string; email: string };
};

export function AdminDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    apiFetch<Application[]>('/users/provider-applications')
      .then(setApplications)
      .catch((e) => setError(e instanceof Error ? e.message : 'Unable to load applications.'));
  }, []);
  async function decide(id: string, status: 'APPROVED' | 'REJECTED') {
    const rejectionReason =
      status === 'REJECTED' ? window.prompt('Reason for rejection?')?.trim() : undefined;
    if (status === 'REJECTED' && !rejectionReason) return;
    const updated = await apiFetch<Application>(`/users/provider-applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, rejectionReason }),
    });
    setApplications((items) => items.map((item) => (item.id === id ? updated : item)));
  }
  return (
    <DashboardShell
      eyebrow="Admin workspace"
      title="A clear view of CourtSide."
      description="Monitor accounts, providers, and the booking network from one place."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <DashboardStat label="Players" value="—" note="Account directory" />
        <DashboardStat label="Providers" value="—" note="Application queue" />
        <DashboardStat label="Bookings" value="—" note="Platform activity" />
      </div>
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
        <article className="rounded-xl border border-border bg-background p-6 sm:p-7">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-accent text-brand">
              <UsersRound size={19} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">
                Review queue
              </p>
              <h2 className="mt-1 text-xl font-bold">Provider applications</h2>
            </div>
          </div>
          {error ? (
            <p className="mt-7 text-sm text-red-600">{error}</p>
          ) : applications.length === 0 ? (
            <p className="mt-7 rounded-lg bg-court-wash p-4 text-sm leading-6 text-muted-foreground">
              No provider applications yet.
            </p>
          ) : (
            <div className="mt-6 grid gap-3">
              {applications.map((application) => (
                <div className="rounded-lg border border-border p-4" key={application.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold">{application.user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {application.email} · {application.location}
                      </p>
                    </div>
                    <span className="text-xs font-bold">{application.status}</span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                    {application.descriptionMarkdown}
                  </p>
                  {application.status === 'PENDING' && (
                    <div className="mt-4 flex gap-2">
                      <Button
                        size="sm"
                        variant="success"
                        type="button"
                        onClick={() => void decide(application.id, 'APPROVED')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        type="button"
                        onClick={() => void decide(application.id, 'REJECTED')}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </article>
        <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-7">
          <Activity className="text-lime" size={21} />
          <h2 className="mt-6 text-xl font-bold">Platform health</h2>
          <div className="mt-5 flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="text-lime" size={17} /> Systems ready
          </div>
          <p className="mt-3 text-sm leading-6 text-primary-foreground/70">
            Review activity and keep the booking experience reliable for every player.
          </p>
        </article>
      </section>
    </DashboardShell>
  );
}
