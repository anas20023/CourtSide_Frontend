export type PublicSlot = {
  status: 'available' | 'unavailable' | 'booked' | 'ended' | 'in-progress';
  id: string;
  startsAt: string;
  endsAt: string;
  priceMinor: number;
};
export type PublicCourt = {
  date: string;
  fetchedAt: number;
  id: string;
  name: string;
  area: string;
  address: string;
  description: string;
  surface: string;
  currency: string;
  provider: { name: string };
  images: { url: string }[];
  slots: PublicSlot[];
};
type Results = {
  date: string;
  items: PublicCourt[];
  areas: string[];
  total: number;
  totalPages: number;
  page: number;
};
async function read<T>(path: string) {
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
  const res = await fetch(`${base}/courts/${path}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Unable to retrieve court availability.');
  return (await res.json()) as T;
}
export async function browseCourts(filters: Record<string, string>) {
  const result = await read<Results>('browse?' + new URLSearchParams(filters));
  const fetchedAt = Date.now();
  return result && { ...result, items: result.items.map((court) => ({ ...court, fetchedAt })) };
}
export async function getPublicCourt(id: string, date: string) {
  const court = await read<PublicCourt>(encodeURIComponent(id) + '?date=' + date);
  return court && { ...court, fetchedAt: Date.now() };
}
export function bookingDay(input?: string) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Dhaka' }).format(new Date());
  const valid =
    input &&
    /^\d{4}-\d{2}-\d{2}$/.test(input) &&
    input >= today &&
    Number.isFinite(Date.parse(input)) &&
    new Date(input).toISOString().startsWith(input);
  return { today, day: valid ? input : today };
}
