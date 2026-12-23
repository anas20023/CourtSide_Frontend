import { MarkdownDescription } from '@/components/markdown-description';
import { connection } from 'next/server';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Navbar } from '@/components/landing/navbar';
import { BookingDate } from '@/components/landing/booking-date';
import { bookingDay, getPublicCourt } from '@/lib/public-courts';
import { CourtSlots } from '@/components/landing/court-slots';
import { Skeleton } from '@/components/ui/skeleton';

async function CourtDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const { id } = await params;
  await connection();
  const { day, today } = bookingDay((await searchParams).date);
  const court = await getPublicCourt(id, day);
  if (!court) notFound();
  return (
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 py-12 sm:w-[calc(100%-48px)] sm:py-20">
        <Link
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
          href={'/courts?date=' + day}
        >
          <ArrowLeft size={15} /> Back to courts
        </Link>
        <section className="mt-8 grid gap-10 lg:grid-cols-2 items-start wrap-anywhere">
          <div>
            <Image
              className="h-auto w-full rounded-2xl object-cover"
              src={court.images[0]?.url ?? '/court-hero.png'}
              alt={`${court.name} court`}
              width={900}
              height={560}
              priority
            />
            <div className="mt-3 grid grid-cols-2 gap-3">
              {court.images.slice(1).map((image) => (
                <Image
                  key={image.url}
                  src={image.url}
                  width={440}
                  height={300}
                  alt={court.name}
                  className="aspect-video w-full rounded-xl object-cover"
                />
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
              {court.provider.name}
            </p>
            <h1 className="mt-3 text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[.94] tracking-[-.08em]">
              {court.name}
            </h1>
            <p className="mt-5 flex items-center gap-2 text-muted-foreground">
              <MapPin size={17} /> {court.address}, {court.area}
            </p>
            <p className="mt-2 text-sm font-semibold">{court.surface}</p>
            <MarkdownDescription source={court.description} className="mt-3" />
            <BookingDate day={day} today={today} />
            <CourtSlots key={day} court={court} initialTime={court.fetchedAt} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default function CourtDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-16 h-96 w-11/12" />}>
      <CourtDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
