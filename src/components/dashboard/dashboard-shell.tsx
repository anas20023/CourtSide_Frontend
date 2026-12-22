import type { ReactNode } from 'react';
import { CalendarDays, LayoutDashboard, Settings2 } from 'lucide-react';
import { Navbar } from '@/components/landing/navbar';

export function DashboardShell({
    eyebrow,
    title,
    description,
    children,
}: Readonly<{ eyebrow: string; title: string; description: string; children: ReactNode }>) {
    return (
        <div className="min-h-screen bg-court-wash">
            <Navbar />
            <main className="mx-auto grid w-[calc(100%-32px)] max-w-300 gap-6 py-8 sm:w-[calc(100%-48px)] sm:py-12 lg:grid-cols-[210px_1fr]">
                <aside className="hidden lg:block">
                    <div className="sticky top-6 rounded-2xl border border-border bg-background p-3">
                        <p className="px-3 pb-3 pt-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-court-muted">Workspace</p>
                        <nav className="grid gap-1" aria-label="Dashboard navigation">
                            <span className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground"><LayoutDashboard size={16} /> Overview</span>
                            <span className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground"><CalendarDays size={16} /> Bookings</span>
                            <span className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground"><Settings2 size={16} /> Settings</span>
                        </nav>
                    </div>
                </aside>
                <div>
                    <header className="mb-7 flex flex-col gap-2 border-b border-border pb-7 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">{eyebrow}</p>
                            <h1 className="mt-2 text-4xl font-bold tracking-[-.07em] sm:text-5xl">{title}</h1>
                            <p className="mt-3 text-sm text-muted-foreground">{description}</p>
                        </div>
                    </header>
                    {children}
                </div>
            </main>
        </div>
    );
}

export function DashboardStat({ label, value, note }: Readonly<{ label: string; value: string; note: string }>) {
    return <article className="rounded-xl border border-border bg-background p-5"><p className="text-xs font-semibold text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-bold tracking-[-.06em]">{value}</p><p className="mt-2 text-xs text-court-muted">{note}</p></article>;
}
