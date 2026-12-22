import { NextRequest, NextResponse } from 'next/server';
import { SEEDED_INDUSTRIES, FLAT_SECTORS } from '@/lib/data/industries';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category')?.toLowerCase()?.trim();
    const query = searchParams.get('q')?.toLowerCase()?.trim();

    if (category) {
      const found = SEEDED_INDUSTRIES.find(cat => cat.category.toLowerCase().includes(category));
      return NextResponse.json({
        category: found?.category || category,
        sectors: found?.sectors || []
      }, {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let flatList = [...FLAT_SECTORS];
    if (query) {
      flatList = flatList.filter(s => s.toLowerCase().includes(query));
    }

    return NextResponse.json({
      categories: SEEDED_INDUSTRIES,
      sectors: flatList
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200'
      }
    });
  } catch (error: any) {
    console.error('Error fetching industries:', error);
    return NextResponse.json({
      categories: SEEDED_INDUSTRIES,
      sectors: FLAT_SECTORS
    }, {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
