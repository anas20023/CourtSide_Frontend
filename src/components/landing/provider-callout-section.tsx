import Link from 'next/link';
import { ArrowUpRight, Building2, Waves } from 'lucide-react';

export function ProviderCalloutSection() {
  return (
    <section className="bg-court-wash py-20 sm:py-28" aria-labelledby="provider-callout-title">
      <div className="mx-auto grid w-[calc(100%-32px)] max-w-290 gap-8 sm:w-[calc(100%-48px)] lg:grid-cols-[.8fr_1.2fr] lg:items-end">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
            For court and turf providers
          </p>
          <h2
            id="provider-callout-title"
            className="mt-3 max-w-xl text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[.96] tracking-[-.07em]"
          >
            More bookings. Less admin.
          </h2>
        </div>
        <div className="max-w-xl lg:justify-self-end">
          <p className="text-base leading-7 text-muted-foreground">
            We are looking for badminton clubs and turf operators who want a clearer way to publish
            availability and fill their courts.
          </p>
          <ol className="mt-7 grid gap-3 sm:grid-cols-3" aria-label="Provider application process">
            <li className="rounded-xl border border-border bg-background p-4">
              <span className="text-xs font-extrabold text-brand">01</span>
              <p className="mt-2 text-sm font-bold">Create an account</p>
            </li>
            <li className="rounded-xl border border-border bg-background p-4">
              <span className="text-xs font-extrabold text-brand">02</span>
              <p className="mt-2 text-sm font-bold">Submit your interest</p>
            </li>
            <li className="rounded-xl border border-border bg-background p-4">
              <span className="text-xs font-extrabold text-brand">03</span>
              <p className="mt-2 text-sm font-bold">We contact you</p>
            </li>
          </ol>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold text-foreground">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5">
              <Building2 size={16} className="text-brand" /> Court operators
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5">
              <Waves size={16} className="text-brand" /> Turf providers
            </span>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover"
              href="/register"
            >
              Create an account <ArrowUpRight size={16} />
            </Link>
            <Link
              className="text-sm font-bold text-brand hover:underline"
              href="/contact?subject=provider"
            >
              Submit interest
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
