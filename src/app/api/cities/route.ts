import { NextRequest, NextResponse } from 'next/server';
import { getCitiesForCountry, getCitiesForCountries, SEEDED_CITIES } from '@/lib/data/cities';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const country = searchParams.get('country');
    const countries = searchParams.get('countries');
    const query = searchParams.get('q')?.toLowerCase()?.trim();

    let resultCities: string[] = [];

    if (countries) {
      const countryList = countries.split(',').map(c => c.trim()).filter(Boolean);
      resultCities = getCitiesForCountries(countryList);
    } else if (country) {
      resultCities = getCitiesForCountry(country);
    } else {
      // If no specific country, return top cities across all seeded countries
      const allUnique = new Set<string>();
      Object.values(SEEDED_CITIES).forEach(list => list.forEach(c => allUnique.add(c)));
      resultCities = Array.from(allUnique).sort();
    }

    // Optional city name search filter
    if (query) {
      resultCities = resultCities.filter(c => c.toLowerCase().includes(query));
    }

    return NextResponse.json({
      success: true,
      count: resultCities.length,
      cities: resultCities
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200'
      }
    });
  } catch (error: any) {
    console.error('Error fetching cities:', error);
    return NextResponse.json({
      success: false,
      count: 0,
      cities: []
    }, { 
      status: 200, // Return 200 with empty array so client json parsing never crashes
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const country = body.country;
    const countries = body.countries;

    let resultCities: string[] = [];
    if (Array.isArray(countries)) {
      resultCities = getCitiesForCountries(countries);
    } else if (typeof country === 'string') {
      resultCities = getCitiesForCountry(country);
    }

    return NextResponse.json({
      success: true,
      data: resultCities,
      cities: resultCities
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, cities: [], data: [] }, { 
      status: 200, 
      headers: { 'Content-Type': 'application/json' } 
    });
  }
}
