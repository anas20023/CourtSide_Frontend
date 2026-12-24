import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { connection } from 'next/server';
import Link from 'next/link';
import { Suspense } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Navbar } from '@/components/landing/navbar';
import { BookingDate } from '@/components/landing/booking-date';
import { bookingDay, browseCourts } from '@/lib/public-courts';
import { CourtCard } from '@/components/landing/court-card';
import { Skeleton } from '@/components/ui/skeleton';
type SearchParams = Promise<{
  date?: string;
  q?: string;
  area?: string;
  max?: string;
  sort?: string;
  page?: string;
}>;

async function CourtsResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = String(params.q ?? '').trim();
  const area = params.area ?? 'all';
  const max = params.max ?? 'all';
  const sort = params.sort ?? 'recommended';
  await connection();
  const { day, today } = bookingDay(params.date);
  const filters = { date: day, q, area, max, sort };
  const result = await browseCourts({ ...filters, page: String(params.page ?? 1) });
  if (!result) throw new Error('Court listings unavailable');
  const { areas, items: visibleCourts, totalPages, page: safePage, total } = result;
  const buildPageUrl = (page: number) =>
    '?' + new URLSearchParams({ ...filters, page: String(page) });
  return (
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 sm:w-[calc(100%-48px)]">
        <section className="py-10 sm:py-14">
          <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
            Courts and turfs
          </p>
          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[.94] tracking-[-.08em]">
                Find your next court.
              </h1>
              <p className="mt-5 max-w-120 text-muted-foreground">
                Search by club, area, or price and compare courts before you book.
              </p>
            </div>
            <span className="text-sm font-semibold text-court-muted">
              {total} court{total === 1 ? '' : 's'} found
            </span>
          </div>
          <BookingDate day={day} today={today} />
        </section>
        <section className="grid gap-8 pb-28 lg:grid-cols-[250px_minmax(0,1fr)]">
          <form
            className="grid h-fit gap-4 rounded-2xl border p-5"
            method="get"
            key={new URLSearchParams(filters).toString()}
          >
            <input type="hidden" name="date" value={day} />
            <div className="flex items-center gap-2 text-sm font-bold">
              <SlidersHorizontal size={17} />
              Filter courts
            </div>
            <Label className="grid gap-2 text-xs font-bold">
              Search
              <Input
                name="q"
                className="h-11 font-normal"
                defaultValue={q}
                placeholder="Court or area"
              />
            </Label>
            <Label className="grid gap-2 text-xs font-bold">
              Area
              <Select name="area" defaultValue={area} className="h-11 bg-white font-normal">
                <option value="all">All areas</option>
                {areas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </Label>
            <Label className="grid gap-2 text-xs font-bold">
              Maximum price
              <Select name="max" defaultValue={max} className="h-11 bg-white font-normal">
                <option value="all">Any price</option>
                {[800, 900, 1000].map((price) => (
                  <option value={price} key={price}>
                    Up to ৳{price.toLocaleString('en-BD')}
                  </option>
                ))}
              </Select>
            </Label>
            <Label className="grid gap-2 text-xs font-bold">
              Sort by
              <Select name="sort" defaultValue={sort} className="h-11 bg-white font-normal">
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </Select>
            </Label>
            <Button type="submit" className="h-11">
              Apply filters
            </Button>
          </form>
          <div>
            <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {visibleCourts.map((court) => (
                <CourtCard key={court.id} court={court} />
              ))}
            </div>
            {visibleCourts.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                <h2 className="text-xl font-bold">No courts match those filters.</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try a different area, price, or search term.
                </p>
              </div>
            )}
            <nav className="mt-8 flex items-center justify-between" aria-label="Court pagination">
              <span className="text-sm text-court-muted">
                Page {safePage} of {totalPages}
              </span>
              <div className="flex gap-2">
                {safePage > 1 && (
                  <Link
                    className="rounded-full border border-border px-4 py-2 text-sm font-bold"
                    href={buildPageUrl(safePage - 1)}
                  >
                    Previous
                  </Link>
                )}
                {safePage < totalPages && (
                  <Link
                    className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
                    href={buildPageUrl(safePage + 1)}
                  >
                    Next
                  </Link>
                )}
              </div>
            </nav>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function CourtsFallback() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 py-24 sm:w-[calc(100%-48px)]">
        <Skeleton className="h-80 w-full" />
      </main>
      <Footer />
    </>
  );
}

export default function CourtsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<CourtsFallback />}>
      <CourtsResults searchParams={searchParams} />
    </Suspense>
  );
}
