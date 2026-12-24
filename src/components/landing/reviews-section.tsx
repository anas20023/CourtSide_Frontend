import { getReviews } from '@/lib/data';
import { ReviewsMarquee } from './reviews-marquee';

export async function ReviewsSection() {
  const reviews = await getReviews();
  if (!reviews.length) return null;
  return (
    <section
      className="overflow-hidden bg-court-wash py-24 sm:py-32"
      aria-labelledby="reviews-title"
    >
      <div className="mx-auto mb-10 w-[calc(100%-32px)] max-w-[1160px] sm:mb-14 sm:w-[calc(100%-48px)]">
        <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
          Player feedback
        </p>
        <h2
          id="reviews-title"
          className="mt-3 text-[clamp(2.6rem,5vw,4rem)] font-bold leading-[.98] tracking-[-.07em]"
        >
          Good games start
          <br />
          <span className="text-court-heading-muted">before the first serve.</span>
        </h2>
      </div>
      <div aria-label="CourtSide player reviews">
        <ReviewsMarquee reviews={reviews} />
      </div>
    </section>
  );
}
