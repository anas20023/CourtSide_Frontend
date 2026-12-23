import { ArrowUpRight, CalendarCheck, Search, UsersRound } from 'lucide-react';
import Link from 'next/link';
import { Footer } from '@/components/landing/footer';
import { Navbar } from '@/components/landing/navbar';

const steps = [
  {
    icon: Search,
    title: 'Search nearby courts',
    body: 'Compare clubs by area, surface, price, and available times before you leave home.',
  },
  {
    icon: CalendarCheck,
    title: 'Choose a time',
    body: 'Pick a clear slot and keep the booking details together in one place.',
  },
  {
    icon: UsersRound,
    title: 'Invite your crew',
    body: 'Share the game details with your players so everyone arrives ready.',
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 sm:w-[calc(100%-48px)]">
        <section className="py-20 sm:py-32">
          <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
            How CourtSide works
          </p>
          <h1 className="mt-4 max-w-190 text-[clamp(3rem,7vw,6rem)] font-bold leading-[.94] tracking-[-.08em]">
            Find a court.
            <br />
            <span className="text-court-heading-muted">Bring your game.</span>
          </h1>
          <p className="mt-7 max-w-130 text-lg leading-relaxed text-muted-foreground">
            CourtSide keeps badminton booking simple for players and easier to manage for clubs.
          </p>
        </section>
        <section className="grid gap-4 pb-28 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <article className="rounded-2xl border border-border p-6 sm:p-8" key={title}>
              <span className="mb-12 grid size-12 place-items-center rounded-xl bg-foreground text-lime">
                <Icon />
              </span>
              <span className="text-xs font-extrabold text-court-muted">0{index + 1}</span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
        </section>
        <section className="mb-28 rounded-2xl bg-accent px-6 py-12 sm:px-14 sm:py-16">
          <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
            For clubs and turfs
          </p>
          <h2 className="mt-3 max-w-170 text-4xl font-bold tracking-[-.06em] sm:text-5xl">
            One calmer view of every court.
          </h2>
          <p className="mt-4 max-w-130 leading-relaxed text-muted-foreground">
            CourtSide brings bookings, players, and availability into one clear daily view for your
            team.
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
        </section>
      </main>
      <Footer />
    </>
  );
}
