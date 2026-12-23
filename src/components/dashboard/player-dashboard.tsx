import Link from 'next/link';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { DashboardShell, DashboardStat } from './dashboard-shell';

export function PlayerDashboard() {
  return (
    <DashboardShell
      eyebrow="Player workspace"
      title="Ready when you are."
      description="Your bookings, next games, and court plans in one place."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <DashboardStat label="Upcoming games" value="—" note="Book your first court" />
        <DashboardStat label="Saved courts" value="—" note="Explore nearby clubs" />
        <DashboardStat label="Games played" value="—" note="Your season starts here" />
      </div>
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-lime">
                Next booking
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-[-.04em]">No court booked yet.</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-primary-foreground/70">
                Find a court, choose a slot, and send the details to your crew.
              </p>
            </div>
            <CalendarDays className="text-lime" />
          </div>
          <Link
            className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-bold text-foreground transition hover:-translate-y-0.5"
            href="/courts"
          >
            Browse courts <ArrowUpRight size={16} />
          </Link>
        </article>
        <article className="rounded-xl border border-border bg-background p-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">
            Quick find
          </p>
          <h2 className="mt-3 text-xl font-bold">Courts around you</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Compare price, surface, and available times across CourtSide clubs.
          </p>
          <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-court-muted">
            <MapPin size={16} /> Dhanmondi · Uttara · Banani
          </p>
        </article>
      </section>
    </DashboardShell>
  );
}
