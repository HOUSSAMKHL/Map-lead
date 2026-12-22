'use server';
/**
 * @fileOverview A flow to search for real-time business data via Google Maps Places API (New).
 * Supports multi-page aggregation to reach high-scale result counts (up to 500+).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SearchPlacesInputSchema = z.object({
  keyword: z.string(),
  city: z.string(),
  country: z.string(),
  maxPages: z.number().optional().default(25), // Increased to support 500+ results (20 per page)
});
export type SearchPlacesInput = z.infer<typeof SearchPlacesInputSchema>;

const SearchPlacesOutputSchema = z.object({
  results: z.array(z.object({
    id: z.string(),
    name: z.string(),
    address: z.string(),
    phone: z.string().optional(),
    website: z.string().optional(),
    rating: z.number().optional(),
    userRatingsTotal: z.number().optional(),
    placeId: z.string(),
  })),
  totalFound: z.number(),
});
export type SearchPlacesOutput = z.infer<typeof SearchPlacesOutputSchema>;

export async function searchPlaces(input: SearchPlacesInput): Promise<SearchPlacesOutput> {
  return searchPlacesFlow(input);
}

const searchPlacesFlow = ai.defineFlow(
  {
    name: 'searchPlacesFlow',
    inputSchema: SearchPlacesInputSchema,
    outputSchema: SearchPlacesOutputSchema,
  },
  async (input) => {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_MAPS_API_KEY is not configured. Please add GOOGLE_MAPS_API_KEY to your .env.local file.');
    }

    const url = 'https://places.googleapis.com/v1/places:searchText';
    let allResults: any[] = [];
    let nextPageToken: string | null = null;
    let pagesFetched = 0;

    const cleanCountry = input.country.replace(/\s*\(.*?\)\s*/g, '').trim() || input.country;

    // High-scale multi-page fetch loop
    do {
      const body: any = {
        textQuery: `${input.keyword} in ${input.city}, ${cleanCountry}`,
        maxResultCount: 20, // Max results per page in V1 API
      };
      
      if (nextPageToken) {
        body.pageToken = nextPageToken;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,nextPageToken',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(`Google Maps API error: ${data.error?.message || 'Unknown error'}`);
      }

      const pageResults = (data.places || []).map((place: any) => ({
        id: place.id,
        name: place.displayName?.text || 'Unnamed Business',
        address: place.formattedAddress || 'No address available',
        phone: place.nationalPhoneNumber || 'N/A',
        website: place.websiteUri || 'N/A',
        rating: place.rating,
        userRatingsTotal: place.userRatingCount,
        placeId: place.id,
      }));

      allResults = [...allResults, ...pageResults];
      nextPageToken = data.nextPageToken || null;
      pagesFetched++;

      // Short delay between pages to respect API pacing
      if (nextPageToken && pagesFetched < input.maxPages) {
        await new Promise(r => setTimeout(r, 1500));
      }

    } while (nextPageToken && pagesFetched < input.maxPages);

    // Deduplicate by placeId to ensure data integrity
    const seen = new Set();
    const uniqueResults = allResults.filter(item => {
      if (seen.has(item.placeId)) return false;
      seen.add(item.placeId);
      return true;
    });

    return { 
      results: uniqueResults,
      totalFound: uniqueResults.length 
    };
  }
);
