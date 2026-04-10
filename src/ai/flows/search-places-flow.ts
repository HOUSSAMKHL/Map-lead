
'use server';
/**
 * @fileOverview A flow to search for real-time business data via Google Maps Places API (New).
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
      throw new Error('GOOGLE_MAPS_API_KEY is not configured in your environment variables.');
    }

    // Using the Places API (New) endpoint
    const url = 'https://places.googleapis.com/v1/places:searchText';
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount',
        },
        body: JSON.stringify({
          textQuery: `${input.keyword} in ${input.city}, ${input.country}`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error?.message || 'Unknown API error';
        if (data.error?.status === 'PERMISSION_DENIED' || errorMsg.includes('REQUEST_DENIED')) {
          throw new Error(`Google Maps API access denied. Please ensure "Places API (New)" is enabled in your Google Cloud Console for this API key.`);
        }
        throw new Error(`Google Maps API error: ${errorMsg}`);
      }

      const results = (data.places || []).map((place: any) => ({
        id: place.id,
        name: place.displayName?.text || 'Unnamed Business',
        address: place.formattedAddress || 'No address available',
        phone: place.nationalPhoneNumber || 'N/A',
        website: place.websiteUri || 'N/A',
        rating: place.rating,
        userRatingsTotal: place.userRatingCount,
        placeId: place.id,
      }));

      return { results };
    } catch (error: any) {
      console.error('Search Flow Error:', error);
      throw error;
    }
  }
);
