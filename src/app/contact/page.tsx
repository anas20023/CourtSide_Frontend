import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Navbar } from '@/components/landing/navbar';
import { ProviderInterestForm } from '@/components/provider/provider-interest-form';

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 sm:w-[calc(100%-48px)]">
        <section className="grid gap-12 py-20 sm:py-32 lg:grid-cols-[.85fr_1.15fr] lg:gap-24">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
              Contact CourtSide
            </p>
            <h1 className="mt-4 text-[clamp(3rem,7vw,6rem)] font-bold leading-[.94] tracking-[-.08em]">
              Let’s get your game moving.
            </h1>
            <p className="mt-7 max-w-120 text-lg leading-relaxed text-muted-foreground">
              Have a question about a court, a club partnership, or early access? Send us a note and
              we’ll point you in the right direction.
            </p>
          </div>
          <div className="rounded-2xl bg-accent p-6 sm:p-10">
            <div className="space-y-7">
              <a className="flex items-start gap-4" href="mailto:hello@courtside.example">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-foreground text-lime">
                  <Mail size={19} />
                </span>
                <span>
                  <b className="block text-sm">Email us</b>
                  <small className="mt-1 block text-muted-foreground">
                    hello@courtside.example
                  </small>
                </span>
              </a>
              <a className="flex items-start gap-4" href="#contact-form">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-foreground text-lime">
                  <MessageCircle size={19} />
                </span>
                <span>
                  <b className="block text-sm">Player support</b>
                  <small className="mt-1 block text-muted-foreground">
                    Questions about booking or your club
                  </small>
                </span>
              </a>
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-foreground text-lime">
                  <MapPin size={19} />
                </span>
                <span>
                  <b className="block text-sm">Based in Dhaka</b>
                  <small className="mt-1 block text-muted-foreground">
                    Building better court time for local players
                  </small>
                </span>
              </div>
            </div>
          </div>
        </section>
        <section id="contact-form" className="mb-24 max-w-180">
          <h2 className="text-3xl font-bold tracking-[-.05em] sm:text-4xl">Send a message</h2>
          <form
            className="mt-7 grid gap-5"
            action="mailto:hello@courtside.example"
            method="post"
            encType="text/plain"
          >
            <label className="grid gap-2 text-sm font-semibold" htmlFor="contact-name">
              Your name
              <input
                className="h-12 rounded-xl border border-border bg-white px-4 font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
                id="contact-name"
                name="name"
                required
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold" htmlFor="contact-email">
              Email address
              <input
                className="h-12 rounded-xl border border-border bg-white px-4 font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
                id="contact-email"
                type="email"
                name="email"
                required
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold" htmlFor="contact-message">
              Message
              <textarea
                className="min-h-32 rounded-xl border border-border bg-white p-4 font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
                id="contact-message"
                name="message"
                required
              />
            </label>
            <button
              className="h-12 w-fit rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover"
              type="submit"
            >
              Send message
            </button>
          </form>
        </section>
        <section id="provider-interest" className="mb-28 rounded-2xl bg-court-wash p-6 sm:p-10">
          <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
            Provider interest
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-.05em] sm:text-4xl">
            Tell us about your courts or turfs.
          </h2>
          <p className="mt-3 max-w-150 text-sm leading-6 text-muted-foreground">
            Create an account, submit your interest, and our team will contact you about bringing
            your venue to CourtSide.
          </p>
          <div className="mt-7">
            <ProviderInterestForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
