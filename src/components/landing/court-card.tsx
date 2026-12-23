import Image from 'next/image';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { type PublicCourt } from '@/lib/public-courts';
import { CourtSlots } from './court-slots';

export function CourtCard({ court }: { court: PublicCourt }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-white wrap-anywhere">
      <Image
        className="h-48 w-full object-cover"
        src={court.images[0]?.url ?? '/court-hero.png'}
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
          <Link
            className="shrink-0 text-sm font-semibold text-brand underline underline-offset-4"
            href={'/courts/' + court.id}
          >
            Details
          </Link>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {[court.address, court.surface].filter(Boolean).join(' · ')}
        </p>
        <CourtSlots key={court.id} court={court} initialTime={court.fetchedAt} />
      </div>
    </article>
  );
}
