import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { MapPin, SlidersHorizontal } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Navbar } from '@/components/landing/navbar';
import { getCourts, getSlots } from '@/lib/data';

const pageSize = 6;
type SearchParams = Promise<{
  q?: string;
  area?: string;
  max?: string;
  sort?: string;
  page?: string;
}>;

function queryString(values: Record<string, string>) {
  const params = new URLSearchParams(values);
  return `?${params.toString()}`;
}

async function CourtsResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = params.q?.trim() ?? '';
  const area = params.area ?? 'all';
  const max = params.max ?? 'all';
  const sort = params.sort ?? 'recommended';
  const currentPage = Math.max(1, Number(params.page ?? '1') || 1);
  const [courts, slots] = await Promise.all([getCourts(), getSlots()]);
  const areas = [...new Set(courts.map((court) => court.area))];
  const maxPrice = max === '800' ? 800 : max === '900' ? 900 : max === '1000' ? 1000 : Infinity;
  const filtered = courts
    .filter(
      (court) =>
        `${court.name} ${court.area} ${court.address}`.toLowerCase().includes(q.toLowerCase()) &&
        (area === 'all' || court.area === area) &&
        court.price <= maxPrice,
    )
    .sort((a, b) =>
      sort === 'price-low'
        ? a.price - b.price
        : sort === 'price-high'
          ? b.price - a.price
          : a.name.localeCompare(b.name),
    );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleCourts = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const buildPageUrl = (page: number) => queryString({ q, area, max, sort, page: String(page) });
  return (
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 sm:w-[calc(100%-48px)]">
        <section className="py-16 sm:py-24">
          <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
            Browse badminton courts
          </p>
          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-[clamp(3rem,6vw,5.5rem)] font-bold leading-[.94] tracking-[-.08em]">
                Find your next court.
              </h1>
              <p className="mt-5 max-w-120 text-muted-foreground">
                Search by club, area, or price and compare courts before you book.
              </p>
            </div>
            <span className="text-sm font-semibold text-court-muted">
              {filtered.length} court{filtered.length === 1 ? '' : 's'} found
            </span>
          </div>
        </section>
        <section className="grid gap-8 pb-28 lg:grid-cols-[260px_1fr]">
          <form className="h-fit rounded-2xl border border-border p-5" method="get">
            <div className="mb-5 flex items-center gap-2 text-sm font-bold">
              <SlidersHorizontal size={17} /> Filter courts
            </div>
            <label className="grid gap-2 text-xs font-bold" htmlFor="q">
              Search
              <input
                className="h-11 rounded-lg border border-border px-3 font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
                id="q"
                name="q"
                defaultValue={q}
                placeholder="Court or area"
              />
            </label>
            <label className="mt-4 grid gap-2 text-xs font-bold" htmlFor="area">
              Area
              <select
                className="h-11 rounded-lg border border-border bg-white px-3 font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
                id="area"
                name="area"
                defaultValue={area}
              >
                <option value="all">All areas</option>
                {areas.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 grid gap-2 text-xs font-bold" htmlFor="max">
              Maximum price
              <select
                className="h-11 rounded-lg border border-border bg-white px-3 font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
                id="max"
                name="max"
                defaultValue={max}
              >
                <option value="all">Any price</option>
                <option value="800">Up to ৳800</option>
                <option value="900">Up to ৳900</option>
                <option value="1000">Up to ৳1,000</option>
              </select>
            </label>
            <label className="mt-4 grid gap-2 text-xs font-bold" htmlFor="sort">
              Sort by
              <select
                className="h-11 rounded-lg border border-border bg-white px-3 font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
                id="sort"
                name="sort"
                defaultValue={sort}
              >
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
            <button
              className="mt-5 h-11 w-full rounded-full bg-primary text-sm font-bold text-primary-foreground transition hover:bg-primary-hover"
              type="submit"
            >
              Apply filters
            </button>
          </form>
          <div>
            <div className="grid gap-5 sm:grid-cols-2">
              {visibleCourts.map((court) => {
                const available = slots.filter(
                  (slot) => slot.courtId === court.id && slot.status === 'available',
                ).length;
                return (
                  <article
                    className="overflow-hidden rounded-2xl border border-border bg-white transition hover:-translate-y-1 hover:shadow-lg"
                    key={court.id}
                  >
                    <Image
                      className="h-48 w-full object-cover"
                      src={court.image}
                      alt={`${court.name} court`}
                      width={640}
                      height={360}
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-bold tracking-tight">{court.name}</h2>
                          <p className="mt-1 flex items-center gap-1 text-sm text-court-muted">
                            <MapPin size={14} /> {court.area}
                          </p>
                        </div>
                        <span className="rounded-full bg-accent px-2 py-1 text-xs font-bold text-brand">
                          ৳{court.price}
                        </span>
                      </div>
                      <p className="mt-4 text-sm text-muted-foreground">{court.surface}</p>
                      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
                        <span className="font-semibold text-brand">
                          {available} available slots
                        </span>
                        <Link
                          className="font-bold text-foreground hover:text-brand"
                          href={`/courts/${court.id}`}
                        >
                          View court →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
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
        <p className="text-sm font-semibold text-muted-foreground">Loading courts…</p>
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
