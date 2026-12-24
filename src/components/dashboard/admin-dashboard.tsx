'use client';

import { ActivityCharts } from './activity-charts';
import { MarkdownDescription } from '@/components/markdown-description';
import { Activity, ShieldCheck, UsersRound } from 'lucide-react';
import { DashboardShell, DashboardStat } from './dashboard-shell';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { AsyncButton } from '@/components/ui/async-button';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import toast from 'react-hot-toast';
import { useSearchParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
type Application = {
  id: string;
  location: string;
  phoneNumber: string;
  email: string;
  descriptionMarkdown: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  user: { name: string; email: string };
};

export function AdminDashboardLegacy() {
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
      title="Admin overview"
      description="Review provider applications and platform activity."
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
                  <MarkdownDescription
                    source={application.descriptionMarkdown}
                    className="mt-3 line-clamp-3"
                  />
                  {application.status === 'PENDING' && (
                    <div className="mt-4 flex gap-2">
                      <AsyncButton
                        size="sm"
                        variant="success"
                        type="button"
                        onClick={() => decide(application.id, 'APPROVED')}
                      >
                        Approve
                      </AsyncButton>
                      <AsyncButton
                        size="sm"
                        variant="danger"
                        type="button"
                        onClick={() => decide(application.id, 'REJECTED')}
                      >
                        Reject
                      </AsyncButton>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </article>
        <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-7">
          <Activity className="text-lime" size={21} />
          <h2 className="mt-6 text-xl font-bold">Platform status</h2>
          <div className="mt-5 flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="text-lime" size={17} /> No service issues reported
          </div>
          <p className="mt-3 text-sm leading-6 text-primary-foreground/70">
            Review activity and keep the booking experience reliable for every player.
          </p>
        </article>
      </section>
    </DashboardShell>
  );
}

type Overview = {
  stats: { users: number; courts: number; applications: number };
  applicationStatus: { status: string; count: number }[];
  recentApplications: {
    id: string;
    status: string;
    location: string;
    createdAt: string;
    user: { name: string };
  }[];
};
type ApplicationPage = {
  items: Application[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
};

export function AdminDashboard() {
  const searchParams = useSearchParams();
  const view = searchParams.get('view') === 'queue' ? 'queue' : 'overview';
  const [overview, setOverview] = useState<Overview | null>(null);
  const [page, setPage] = useState<ApplicationPage | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [loadedPage, setLoadedPage] = useState(0);
  const loading = loadedPage !== pageNumber;
  const [selected, setSelected] = useState<Application | null>(null);
  const [modal, setModal] = useState<'approve' | 'reject' | null>(null);
  const [reason, setReason] = useState('');

  const loadOverview = () => apiFetch<Overview>('/overview/admin').then(setOverview);
  const loadQueue = () =>
    apiFetch<ApplicationPage>(`/users/provider-applications?page=${pageNumber}`).then(setPage);
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([
      apiFetch<Overview>('/overview/admin', options),
      apiFetch<ApplicationPage>('/users/provider-applications?page=' + pageNumber, options),
    ])
      .then(([overview, queue]) => {
        setOverview(overview);
        setPage(queue);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          toast.error(error instanceof Error ? error.message : 'Unable to load admin data.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedPage(pageNumber);
      });
    return () => controller.abort();
  }, [pageNumber]);

  async function decide() {
    if (!selected || !modal) return;
    if (modal === 'reject' && !reason.trim()) {
      toast.error('Add a rejection reason before continuing.');
      return;
    }
    try {
      await apiFetch(`/users/provider-applications/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: modal === 'approve' ? 'APPROVED' : 'REJECTED',
          rejectionReason: reason.trim() || undefined,
        }),
      });
      toast.success(modal === 'approve' ? 'Application approved.' : 'Application rejected.');
      setModal(null);
      setSelected(null);
      setReason('');
      await Promise.all([loadOverview(), loadQueue()]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update application.');
    }
  }

  const chartData =
    overview?.applicationStatus.map((item) => ({
      name: item.status.toLowerCase(),
      count: item.count,
    })) ?? [];
  return (
    <DashboardShell
      eyebrow="Admin workspace"
      title="Admin overview"
      description="Review provider applications and platform activity."
    >
      {view === 'overview' && <ActivityCharts />}
      {view === 'overview' ? (
        <section className="mt-5 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardStat
              label="Users"
              value={String(overview?.stats.users ?? '—')}
              note="All accounts"
            />
            <DashboardStat
              label="Active courts"
              value={String(overview?.stats.courts ?? '—')}
              note="Published inventory"
            />
            <DashboardStat
              label="Applications"
              value={String(overview?.stats.applications ?? '—')}
              note="Total submitted"
            />
          </div>
          <article className="rounded-xl border border-border bg-background p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <FileText size={18} className="text-brand" />
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Application status</p>
                <h2 className="mt-1 text-lg font-bold">Queue health</h2>
              </div>
            </div>
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={entry.name} fill={['#172019', '#6b8e23', '#b8c1b2'][index % 3]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="rounded-xl border border-border bg-background p-5 sm:p-6 lg:col-span-2">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Latest activity</p>
                <h2 className="mt-1 text-lg font-bold">Recent applications</h2>
              </div>
            </div>
            <div className="mt-4 grid gap-2">
              {overview?.recentApplications.map((item) => (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3 text-sm"
                  key={item.id}
                >
                  <span className="font-semibold">{item.user.name}</span>
                  <span className="text-muted-foreground">{item.location}</span>
                  <span className="text-xs font-bold uppercase tracking-wide">{item.status}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      ) : (
        <section className="mt-5 rounded-xl border border-border bg-background">
          <div className="border-b border-border p-5 sm:p-6">
            <p className="text-xs font-semibold text-muted-foreground">Provider applications</p>
            <h2 className="mt-1 text-xl font-bold">Interest Queue</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Review venue details, contact information, and the applicant’s description.
            </p>
          </div>
          {loading ? (
            <div className="grid gap-3 p-6">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-190 text-left text-sm">
                <thead className="border-b border-border bg-court-wash text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-bold">Applicant</th>
                    <th className="px-5 py-3 font-bold">Venue</th>
                    <th className="px-5 py-3 font-bold">Description</th>
                    <th className="px-5 py-3 font-bold">Status</th>
                    <th className="px-5 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {page?.items.map((application) => (
                    <tr className="border-b border-border last:border-0" key={application.id}>
                      <td className="px-5 py-4">
                        <p className="font-bold">{application.user.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{application.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p>{application.location}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {application.phoneNumber}
                        </p>
                      </td>
                      <td className="max-w-100 px-5 py-4">
                        <MarkdownDescription
                          source={application.descriptionMarkdown}
                          className="line-clamp-2"
                        />
                        <button
                          className="mt-1 text-xs font-bold text-brand hover:underline"
                          type="button"
                          onClick={() => setSelected(application)}
                        >
                          View details
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold uppercase tracking-wide">
                          {application.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {application.status === 'PENDING' && (
                            <>
                              <Button
                                size="sm"
                                variant="success"
                                type="button"
                                onClick={() => {
                                  setSelected(application);
                                  setModal('approve');
                                }}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="danger"
                                type="button"
                                onClick={() => {
                                  setSelected(application);
                                  setReason('');
                                  setModal('reject');
                                }}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {page && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
              <p className="text-xs text-muted-foreground">
                Showing {page.items.length} of {page.meta.total} applications
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="soft"
                  type="button"
                  disabled={pageNumber <= 1}
                  onClick={() => setPageNumber((value) => value - 1)}
                >
                  <ChevronLeft size={15} /> Previous
                </Button>
                <span className="px-2 text-xs font-bold">
                  {page.meta.page} / {Math.max(page.meta.totalPages, 1)}
                </span>
                <Button
                  size="sm"
                  variant="soft"
                  type="button"
                  disabled={pageNumber >= page.meta.totalPages}
                  onClick={() => setPageNumber((value) => value + 1)}
                >
                  Next <ChevronRight size={15} />
                </Button>
              </div>
            </div>
          )}
        </section>
      )}
      <Modal
        open={Boolean(selected && modal)}
        title={modal === 'reject' ? 'Reject application' : 'Approve application'}
        description={
          modal === 'reject'
            ? 'Give the applicant a clear reason so they know what to improve.'
            : 'This will promote the applicant to provider and send an email update.'
        }
        onClose={() => {
          setModal(null);
          setSelected(null);
        }}
      >
        <div className="grid gap-4">
          <div className="rounded-lg bg-court-wash p-4 text-sm">
            <p className="font-bold">{selected?.user.name}</p>
            <p className="mt-1 text-muted-foreground">
              {selected?.location} · {selected?.email}
            </p>
          </div>
          {modal === 'reject' && (
            <label className="grid gap-2 text-sm font-semibold" htmlFor="rejection-reason">
              Rejection reason
              <textarea
                id="rejection-reason"
                className="min-h-28 rounded-lg border border-input bg-background p-3 font-normal outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain what needs attention…"
                required
              />
            </label>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="soft" type="button" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <AsyncButton
              variant={modal === 'reject' ? 'danger' : 'success'}
              type="button"
              onClick={() => decide()}
            >
              {modal === 'reject' ? 'Reject application' : 'Approve application'}
            </AsyncButton>
          </div>
        </div>
      </Modal>
      <Modal
        open={Boolean(selected && !modal)}
        title="Application details"
        description="Full application information."
        onClose={() => setSelected(null)}
      >
        <div className="grid gap-4 text-sm">
          <div>
            <p className="font-bold">Applicant</p>
            <p className="mt-1 text-muted-foreground">
              {selected?.user.name} · {selected?.email}
            </p>
          </div>
          <div>
            <p className="font-bold">Venue</p>
            <p className="mt-1 text-muted-foreground">
              {selected?.location} · {selected?.phoneNumber}
            </p>
          </div>
          <div>
            <p className="font-bold">Description</p>
            <MarkdownDescription source={selected?.descriptionMarkdown} className="mt-1" />
          </div>
          <Button variant="soft" type="button" onClick={() => setSelected(null)}>
            Close
          </Button>
        </div>
      </Modal>
    </DashboardShell>
  );
}
