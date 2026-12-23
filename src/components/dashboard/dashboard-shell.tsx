import type { ReactNode } from 'react';

export function DashboardShell({
  eyebrow,
  title,
  description,
  children,
}: Readonly<{ eyebrow: string; title: string; description: string; children: ReactNode }>) {
  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-300 py-6 sm:w-[calc(100%-48px)] sm:py-8">
      <div>
        <header className="mb-5 flex flex-col gap-2 border-b border-border pb-5 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">
              {eyebrow}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-[-.06em] sm:text-4xl">{title}</h1>
            <p className="mt-3 text-sm text-muted-foreground">{description}</p>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}

export function DashboardStat({
  label,
  value,
  note,
}: Readonly<{ label: string; value: string; note: string }>) {
  return (
    <article className="rounded-xl border border-border bg-background p-5">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-bold tracking-[-.06em]">{value}</p>
      <p className="mt-2 text-xs text-court-muted">{note}</p>
    </article>
  );
}
