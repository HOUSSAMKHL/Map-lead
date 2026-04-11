'use server';
/**
 * @fileOverview A flow to scrape business websites for professional email addresses.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ScrapeWebsiteInputSchema = z.object({
  url: z.string().url(),
});

const ScrapeWebsiteOutputSchema = z.object({
  emails: z.array(z.object({
    address: z.string(),
    type: z.enum(['recruiter/HR', 'general/contact']),
  })),
  success: z.boolean(),
});

export async function scrapeWebsite(input: { url: string }) {
  return scrapeWebsiteFlow(input);
}

const scrapeWebsiteFlow = ai.defineFlow(
  {
    name: 'scrapeWebsiteFlow',
    inputSchema: ScrapeWebsiteInputSchema,
    outputSchema: ScrapeWebsiteOutputSchema,
  },
  async (input) => {
    try {
      const response = await fetch(input.url, {
        headers: { 
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' 
        },
        next: { revalidate: 3600 }
      });

      if (!response.ok) throw new Error('Failed to fetch website');

      const html = await response.text();
      // Simple text extraction from HTML
      const text = html.replace(/<[^>]*>?/gm, ' ').substring(0, 10000);

      const { output } = await ai.generate({
        prompt: `Extract professional email addresses from the following website text. 
        Categorize them as 'recruiter/HR' if they relate to jobs, careers, or hiring. 
        Otherwise, categorize as 'general/contact'.
        
        Website Content:
        ${text}`,
        output: {
          schema: z.object({
            emails: z.array(z.object({
              address: z.string().email(),
              type: z.enum(['recruiter/HR', 'general/contact']),
            }))
          })
        }
      });

      return {
        emails: output?.emails || [],
        success: true,
      };
    } catch (error) {
      console.error('Scraping error for URL:', input.url, error);
      return { emails: [], success: false };
    }
  }
);
