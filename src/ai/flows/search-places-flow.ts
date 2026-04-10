
'use server';
/**
 * @fileOverview A flow to search for real-time business data via Google Maps Places API.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SearchPlacesInputSchema = z.object({
  keyword: z.string(),
  city: z.string(),
  country: z.string(),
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
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_MAPS_API_KEY is not configured.');
    }

    const query = `${input.keyword} in ${input.city}, ${input.country}`;
    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      throw new Error(`Google Maps API error: ${data.status} ${data.error_message || ''}`);
    }

    const results = (data.results || []).map((place: any) => ({
      id: place.place_id,
      name: place.name,
      address: place.formatted_address,
      phone: place.formatted_phone_number || 'N/A', // TextSearch doesn't always return phone/website
      website: 'Fetching...', // We'll need Place Details for website/phone if not in TextSearch
      rating: place.rating,
      userRatingsTotal: place.user_ratings_total,
      placeId: place.place_id,
    }));

    // For production-ready results, we should fetch details for each place
    // but for the MVP, we'll return the initial list and enrich later
    return { results };
  }
);
