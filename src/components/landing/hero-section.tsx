'use client';

import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingPreview } from './booking-preview';

export function HeroSection() {
    return (
        <section className="mx-auto grid min-h-0 w-[calc(100%-32px)] max-w-290 grid-cols-1 items-center gap-10 overflow-x-clip py-12 animate-in fade-in slide-in-from-bottom-4 duration-700 sm:w-[calc(100%-48px)] sm:gap-12 sm:py-20 lg:min-h-180 lg:grid-cols-[.82fr_1.18fr] lg:gap-14">
            <div className="relative z-1">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
                    <span className="size-2 rounded-full bg-brand ring-4 ring-accent" />{' '}
                    Booked for better games
                </div>
                <h1 className="mt-5 max-w-150 text-[clamp(2.9rem,13vw,5.4rem)] font-bold leading-[.96] tracking-[-.075em] text-foreground sm:text-[clamp(3.25rem,6.4vw,5.4rem)]">
                    Book your next{' '}
                    <em className="not-italic text-brand">match</em> in seconds.
                </h1>
                <p className="mt-6 max-w-112.5 text-[17px] leading-relaxed text-muted-foreground">
                    CourtSide helps players find open badminton courts, invite
                    their crew, and show up ready to play.
                </p>
                <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
                    <Button
                        size="lg"
                        onClick={() =>
                            document
                                .getElementById('browse-courts')
                                ?.scrollIntoView({ behavior: 'smooth' })
                        }>
                        Book now <ArrowRight size={17} />
                    </Button>
                    <a
                        className="group inline-flex items-center gap-2 text-sm font-bold text-foreground"
                        href="#contact">
                        Contact us{' '}
                        <ArrowRight
                            className="transition-transform group-hover:translate-x-1"
                            size={15}
                        />
                    </a>
                </div>
            </div>
            <BookingPreview />
        </section>
    );
}
