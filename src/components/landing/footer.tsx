'use client';

import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Brand } from './brand';
import Link from 'next/link';

export function Footer() {
    const [year, setYear] = useState<number | null>(null);
    useEffect(() => {
        const timer = window.setTimeout(
            () => setYear(new Date(Date.now()).getFullYear()),
            0,
        );
        return () => window.clearTimeout(timer);
    }, []);
    return (
        <footer className="bg-court-wash pb-7">
            <div className="mx-auto w-[calc(100%-32px)] max-w-290 pt-5 sm:w-[calc(100%-48px)] sm:pt-8">
                <div className="flex flex-col items-start justify-between gap-7 rounded-2xl bg-foreground px-6 py-9 text-surface-foreground sm:flex-row sm:items-end sm:px-14 sm:py-14">
                    <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-lime">
                            Ready to play?
                        </p>
                        <h2 className="mt-3 max-w-150 text-[clamp(2.4rem,5vw,3.75rem)] font-bold leading-[.98] tracking-[-.07em]">
                            Make your next game easier to book.
                        </h2>
                    </div>
                    <Link
                        className="inline-flex h-13 shrink-0 items-center gap-2 rounded-full bg-lime px-5 text-[13px] font-extrabold text-foreground transition hover:-translate-y-0.5 hover:bg-lime"
                        href="/courts">
                        Book a court <ArrowUpRight size={17} />
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-9 py-10 sm:grid-cols-[2fr_1fr_1fr] sm:py-14">
                    <div className="col-span-2 sm:col-span-1">
                        <Link href="/" aria-label="CourtSide home">
                            <Brand className="h-auto w-39.5" />
                        </Link>
                        <p className="mt-5 max-w-55 text-[13px] leading-relaxed text-muted-foreground">
                            Book the court. Bring the crew. Play the game.
                        </p>
                    </div>
                    <nav
                        className="flex flex-col gap-3"
                        aria-label="Explore CourtSide">
                        <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[.12em]">
                            Explore
                        </p>
                        <Link
                            className="w-fit text-[13px] text-muted-foreground hover:text-foreground"
                            href="/courts">
                            Browse courts
                        </Link>
                        <Link
                            className="w-fit text-[13px] text-muted-foreground hover:text-foreground"
                            href="/how-it-works">
                            How it works
                        </Link>
                        <Link
                            className="w-fit text-[13px] text-muted-foreground hover:text-foreground"
                            href="/contact">
                            Contact
                        </Link>
                    </nav>
                    <nav
                        className="flex flex-col gap-3"
                        aria-label="CourtSide support">
                        <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[.12em]">
                            Support
                        </p>
                        <Link
                            className="w-fit text-[13px] text-muted-foreground hover:text-foreground"
                            href="/contact">
                            Join the waitlist
                        </Link>
                        <Link
                            className="inline-flex w-fit items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground"
                            href="mailto:hello@courtside.example">
                            <Mail size={14} /> Email us
                        </Link>
                    </nav>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-5 text-[11px] text-muted-foreground">
                    <span>© {year ?? ''} CourtSide</span>
                    <span className="order-3 w-full sm:order-0 sm:w-auto">
                        Made for people who play.
                    </span>
                    <button
                        className="inline-flex items-center gap-2 font-bold text-foreground"
                        type="button"
                        onClick={() =>
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                        }>
                        Back to top <ArrowUp size={15} />
                    </button>
                </div>
            </div>
        </footer>
    );
}
