'use client';

import Marquee from 'react-fast-marquee';
import type { Review } from '@/lib/data';

export function ReviewsMarquee({ reviews }: { reviews: Review[] }) {
  return (
    <Marquee autoFill speed={12} pauseOnHover gradient={false}>
      {reviews.map((review) => (
        <article
          className="mx-2 flex h-[190px] w-[310px] shrink-0 flex-col justify-between rounded-2xl border border-court-line bg-white p-6"
          key={review.id}
        >
          <span className="text-xs tracking-[.18em] text-brand">{'★'.repeat(review.rating)}</span>
          <p className="text-lg leading-snug tracking-[-.03em] text-foreground">
            “{review.comment}”
          </p>
          <small className="text-[11px] font-bold uppercase tracking-[.1em] text-muted-foreground">
            {review.name} · {review.court}
          </small>
        </article>
      ))}
    </Marquee>
  );
}
