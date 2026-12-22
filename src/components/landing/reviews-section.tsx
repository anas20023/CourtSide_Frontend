'use client';

import Marquee from 'react-fast-marquee';

const reviews = [
    {
        quote: 'Find an open court, choose a time, and get back to playing.',
        label: 'Court booking',
    },
    {
        quote: 'One place for the court, the crew, and the game plan.',
        label: 'Player invites',
    },
    {
        quote: 'A clearer day for clubs and a simpler booking for players.',
        label: 'Club management',
    },
    {
        quote: 'Less time coordinating. More time on court.',
        label: 'Game days',
    },
];
export function ReviewsSection() {
    return (
        <section
            className="overflow-hidden bg-court-wash py-24 sm:py-32"
            aria-labelledby="reviews-title">
            <div className="mx-auto mb-10 w-[calc(100%-32px)] max-w-290 sm:mb-14 sm:w-[calc(100%-48px)]">
                <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
                    Built around the game
                </p>
                <h2
                    id="reviews-title"
                    className="mt-3 text-[clamp(2.6rem,5vw,4rem)] font-bold leading-[.98] tracking-[-.07em]">
                    Good games start
                    <br />
                    <span className="text-court-heading-muted">
                        before the first serve.
                    </span>
                </h2>
            </div>
            <div aria-label="CourtSide feedback">
                <Marquee autoFill speed={12} pauseOnHover gradient={false}>
                    {reviews.map((review) => (
                        <article
                            className="mx-2 flex h-47.5 w-77.5 shrink-0 flex-col justify-between rounded-2xl border border-court-line bg-white p-6"
                            key={review.label}>
                            <span className="text-xs tracking-[.18em] text-brand">
                                ★★★★★
                            </span>
                            <p className="text-lg leading-snug tracking-[-.03em] text-foreground">
                                “{review.quote}”
                            </p>
                            <small className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                {review.label}
                            </small>
                        </article>
                    ))}
                </Marquee>
            </div>
        </section>
    );
}
