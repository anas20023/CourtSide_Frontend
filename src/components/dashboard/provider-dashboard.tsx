import Link from 'next/link';
import { ArrowUpRight, BarChart3, CircleCheck, Plus } from 'lucide-react';
import { DashboardShell, DashboardStat } from './dashboard-shell';

export function ProviderDashboard() {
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
