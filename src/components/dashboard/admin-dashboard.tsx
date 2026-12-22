import { Activity, ShieldCheck, UsersRound } from 'lucide-react';
import { DashboardShell, DashboardStat } from './dashboard-shell';

export function AdminDashboard() {
    return <DashboardShell eyebrow="Admin workspace" title="A clear view of CourtSide." description="Monitor accounts, providers, and the booking network from one place.">
        <div className="grid gap-3 sm:grid-cols-3"><DashboardStat label="Players" value="—" note="Account directory" /><DashboardStat label="Providers" value="—" note="Application queue" /><DashboardStat label="Bookings" value="—" note="Platform activity" /></div>
        <section className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
            <article className="rounded-xl border border-border bg-background p-6 sm:p-7"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-lg bg-accent text-brand"><UsersRound size={19} /></div><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">Review queue</p><h2 className="mt-1 text-xl font-bold">Provider applications</h2></div></div><p className="mt-7 rounded-lg bg-court-wash p-4 text-sm leading-6 text-muted-foreground">Applications will appear here when court and turf providers submit their details.</p></article>
            <article className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-7"><Activity className="text-lime" size={21} /><h2 className="mt-6 text-xl font-bold">Platform health</h2><div className="mt-5 flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="text-lime" size={17} /> Systems ready</div><p className="mt-3 text-sm leading-6 text-primary-foreground/70">Review activity and keep the booking experience reliable for every player.</p></article>
        </section>
    </DashboardShell>;
}
