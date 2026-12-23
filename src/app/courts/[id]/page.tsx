import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock3, MapPin } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Navbar } from '@/components/landing/navbar';
import { getCourts, getSlots } from '@/lib/data';

async function CourtDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [courts, slots] = await Promise.all([getCourts(), getSlots()]);
  const court = courts.find((item) => item.id === id);

  if (!court) notFound();

  const courtSlots = slots.filter((slot) => slot.courtId === court.id);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-[calc(100%-32px)] max-w-290 py-12 sm:w-[calc(100%-48px)] sm:py-20">
        <Link
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
          href="/courts"
        >
          <ArrowLeft size={15} /> Back to courts
        </Link>
        <section className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-center">
          <Image
            className="h-auto w-full rounded-2xl object-cover"
            src={court.image}
            alt={`${court.name} court`}
            width={900}
            height={560}
            priority
          />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
              Court details
            </p>
            <h1 className="mt-3 text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[.94] tracking-[-.08em]">
              {court.name}
            </h1>
            <p className="mt-5 flex items-center gap-2 text-muted-foreground">
              <MapPin size={17} /> {court.address}
            </p>
            <p className="mt-2 text-muted-foreground">
              {court.surface} · ৳{court.price} per session
            </p>
            <div className="mt-8 rounded-2xl bg-accent p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Clock3 size={18} /> Available times
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {courtSlots.map((slot) => (
                  <span
                    className={`rounded-lg px-3 py-3 text-center text-sm font-bold ${slot.status === 'available' ? 'bg-white text-brand' : 'bg-foreground/10 text-muted-foreground line-through'}`}
                    key={slot.id}
                  >
                    {slot.time}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default function CourtDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <p className="mx-auto max-w-290 px-4 py-24 text-sm text-muted-foreground">Loading court…</p>
      }
    >
      <CourtDetailContent params={params} />
    </Suspense>
  );
}
