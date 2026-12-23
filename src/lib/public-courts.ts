export type PublicSlot = { id: string; startsAt: string; endsAt: string; priceMinor: number };
export type PublicCourt = {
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
export const browseCourts = (filters: Record<string, string>) =>
  read<Results>('browse?' + new URLSearchParams(filters));
export const getPublicCourt = (id: string) => read<PublicCourt>(encodeURIComponent(id));
