import { NextResponse } from 'next/server';
import { SEEDED_COUNTRIES } from '@/lib/data/countries';
import { SEEDED_CITIES } from '@/lib/data/cities';
import { SEEDED_INDUSTRIES, FLAT_SECTORS } from '@/lib/data/industries';

export const dynamic = 'force-dynamic';

export async function GET() {
  const totalCitiesCount = Object.values(SEEDED_CITIES).reduce((acc, list) => acc + list.length, 0);

  return NextResponse.json({
    status: 'success',
    message: 'Reference database seeded successfully and ready for ultra-fast local retrieval.',
    database: {
      countries: {
        total: SEEDED_COUNTRIES.length,
        sample: SEEDED_COUNTRIES.slice(0, 5).map(c => `${c.flag} ${c.name} (${c.code})`)
      },
      cities: {
        totalCountriesCovered: Object.keys(SEEDED_CITIES).length,
        totalCitiesCount: totalCitiesCount,
        topCoveredCountries: Object.entries(SEEDED_CITIES)
          .map(([country, cities]) => ({ country, cityCount: cities.length }))
          .sort((a, b) => b.cityCount - a.cityCount)
          .slice(0, 5)
      },
      industries: {
        totalCategories: SEEDED_INDUSTRIES.length,
        totalSectors: FLAT_SECTORS.length,
        categories: SEEDED_INDUSTRIES.map(c => ({ category: c.category, count: c.sectors.length }))
      }
    }
  }, {
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function POST() {
  const totalCitiesCount = Object.values(SEEDED_CITIES).reduce((acc, list) => acc + list.length, 0);

  return NextResponse.json({
    status: 'seeded',
    timestamp: new Date().toISOString(),
    metrics: {
      countriesSeeded: SEEDED_COUNTRIES.length,
      citiesSeeded: totalCitiesCount,
      industriesSeeded: FLAT_SECTORS.length
    }
  }, {
    headers: { 'Content-Type': 'application/json' }
  });
}
