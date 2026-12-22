import { NextRequest, NextResponse } from 'next/server';
import { SEEDED_COUNTRIES } from '@/lib/data/countries';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q')?.toLowerCase()?.trim();
    const region = searchParams.get('region')?.toLowerCase()?.trim();

    let list = [...SEEDED_COUNTRIES];

    if (region) {
      list = list.filter(c => c.region.toLowerCase() === region);
    }

    if (query) {
      list = list.filter(c => 
        c.name.toLowerCase().includes(query) || 
        c.code.toLowerCase().includes(query)
      );
    }

    // Return the seeded list sorted alphabetically
    const sorted = list.sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json(sorted, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200'
      }
    });
  } catch (error) {
    console.error('Error fetching countries:', error);
    return NextResponse.json(SEEDED_COUNTRIES, {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
