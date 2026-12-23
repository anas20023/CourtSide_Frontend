import { NextResponse } from 'next/server';
import { getReviews } from '@/lib/data';

export async function GET() {
  return NextResponse.json(await getReviews(), {
    headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=900' },
  });
}
