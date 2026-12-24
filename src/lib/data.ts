import courts from '../../data/courts.json';
import slots from '../../data/slots.json';
import { cacheLife } from 'next/cache';

export type Court = {
  id: string;
  name: string;
  area: string;
  address: string;
  surface: string;
  price: number;
  image: string;
};
export type Review = {
  name: string;
  court: string;
  comment: string;
  rating: number;
  createdAt: string;
};
export type Slot = (typeof slots)[number];

export async function getCourts(): Promise<Court[]> {
  'use cache';
  cacheLife('minutes');
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'}/courts?page=1&pageSize=50`,
      { next: { revalidate: 60 } },
    );
    if (!response.ok) throw new Error('Unable to load courts');
    const remote = (await response.json()) as Array<{
      id: string;
      name: string;
      area: string;
      address: string;
      surface: string;
      priceMinor: number;
      images?: Array<{ url: string }>;
    }>;
    return remote.map((court) => ({
      id: court.id,
      name: court.name,
      area: court.area,
      address: court.address,
      surface: court.surface,
      price: Math.round(court.priceMinor / 100),
      image: court.images?.[0]?.url ?? '/court-hero.png',
    }));
  } catch {
    return courts as Court[];
  }
}
export async function getReviews(): Promise<Review[]> {
  try {
    const response = await fetch(
      (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1') + '/reviews/published',
      { cache: 'no-store', signal: AbortSignal.timeout(5000) },
    );
    return response.ok ? await response.json() : [];
  } catch {
    return [];
  }
}
export async function getSlots() {
  'use cache';
  cacheLife('minutes');
  return slots;
}
