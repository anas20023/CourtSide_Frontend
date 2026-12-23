'use client';

import Link from 'next/link';
import { ArrowUpRight, BarChart3, CircleCheck, Plus } from 'lucide-react';
import { DashboardShell, DashboardStat } from './dashboard-shell';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { ProviderCourtManager } from './provider-court-manager';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function ProviderDashboardLegacy() {
  return (
    <DashboardShell
      eyebrow="Provider workspace"
      title="Your courts, clearly managed."
      description="Keep availability current and give players an easier way to book."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <DashboardStat label="Active courts" value="—" note="Add your first court" />
        <DashboardStat label="Today’s bookings" value="—" note="No bookings yet" />
        <DashboardStat label="Occupancy" value="—" note="Updates as you fill slots" />
      </div>
      <section className="mt-4 grid gap-4 lg:grid-cols-[.85fr_1.15fr]">
        <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
          <BarChart3 className="text-lime" size={22} />
          <h2 className="mt-6 text-2xl font-bold tracking-[-.04em]">
            Build your provider workspace.
          </h2>
          <p className="mt-2 text-sm leading-6 text-primary-foreground/70">
            Add courts and open slots once your provider application is approved.
          </p>
          <Link
            className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-bold text-foreground transition hover:-translate-y-0.5"
            href="/contact?subject=provider"
          >
            Apply as a provider <ArrowUpRight size={16} />
          </Link>
        </article>
        <article className="rounded-xl border border-border bg-background p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">
                Court inventory
              </p>
              <h2 className="mt-3 text-xl font-bold">No courts added</h2>
            </div>
            <CircleCheck className="text-court-muted" size={20} />
          </div>
          <div className="mt-7 rounded-lg border border-dashed border-border p-5 text-center">
            <Plus className="mx-auto text-court-muted" size={20} />
            <p className="mt-3 text-sm font-semibold">Add courts after approval</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Your team will manage names, prices, surfaces, and slots here.
            </p>
          </div>
        </article>
      </section>
    </DashboardShell>
  );
}

type ProviderOverview = {
  stats: { courts: number; activeCourts: number; applicationStatus: string };
  courtsByArea: { area: string; count: number }[];
};

export function ProviderDashboard() {
  const [data, setData] = useState<ProviderOverview | null>(null);
  useEffect(() => {
    apiFetch<ProviderOverview>('/overview/provider')
      .then(setData)
      .catch(() => undefined);
  }, []);
  return (
    <DashboardShell
      eyebrow="Provider workspace"
      title="Your courts, clearly managed."
      description="Keep availability current and give players an easier way to book."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <DashboardStat
          label="Active courts"
          value={String(data?.stats.activeCourts ?? '—')}
          note="Published inventory"
        />
        <DashboardStat
          label="All courts"
          value={String(data?.stats.courts ?? '—')}
          note="Your venue list"
        />
        <DashboardStat
          label="Application"
          value={data?.stats.applicationStatus ?? '—'}
          note="Current provider status"
        />
      </div>
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
        <article className="rounded-xl border border-border bg-background p-5 sm:p-6">
          <p className="text-xs font-semibold text-muted-foreground">Your venue footprint</p>
          <h2 className="mt-1 text-xl font-bold">Courts by area</h2>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.courtsByArea ?? []}>
                <CartesianGrid vertical={false} stroke="#e2e6df" />
                <XAxis dataKey="area" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#6b8e23" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-lime">
            Next step
          </p>
          <h2 className="mt-4 text-2xl font-bold">Keep your inventory current.</h2>
          <p className="mt-2 text-sm leading-6 text-primary-foreground/70">
            Players see active courts first. Add clear names, surfaces, prices, and availability as
            your venue grows.
          </p>
          <Link
            className="mt-7 inline-flex h-11 items-center rounded-full bg-lime px-5 text-sm font-bold text-foreground"
            href="/courts"
          >
            View public courts
          </Link>
        </article>
        <ProviderCourtManager />
      </section>
    </DashboardShell>
  );
}
