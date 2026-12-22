import { NextRequest, NextResponse } from 'next/server';
import { getCourts } from '@/lib/data';

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const query = params.get('q')?.trim().toLowerCase() ?? '';
    const area = params.get('area') ?? 'all';
    const maxPrice = Number(params.get('maxPrice') ?? '0');
    const result = (await getCourts()).filter((court) => {
        const matchesQuery = !query || `${court.name} ${court.area} ${court.address}`.toLowerCase().includes(query);
        const matchesArea = area === 'all' || court.area === area;
        const matchesPrice = !maxPrice || court.price <= maxPrice;
        return matchesQuery && matchesArea && matchesPrice;
    });
    return NextResponse.json(result, { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' } });
}
