'use server';
/**
 * @fileOverview A robust extraction engine to scrape business websites for professional email addresses.
 * Uses a combination of pattern matching and AI analysis to ensure high hit rates.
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
  websiteContent: z.string().describe('A summary of the website content for relevance analysis.'),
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
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        },
        next: { revalidate: 3600 }
      });

      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

      const html = await response.text();
      
      // Extraction Strategy 1: Find all mailto links (highest confidence)
      const mailtoRegex = /href="mailto:([^">?]+)"/gi;
      const mailtoMatches = [...html.matchAll(mailtoRegex)].map(m => m[1]);

      // Extraction Strategy 2: Clean text extraction for Gemini
      // We preserve important attributes like href to help Gemini see hidden contact info
      const cleanedHtml = html
        .replace(/<script\b[^<]*>([\s\S]*?)<\/script>/gim, '')
        .replace(/<style\b[^<]*>([\s\S]*?)<\/style>/gim, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 15000);

      const { output } = await ai.generate({
        prompt: `You are a professional Data Extraction Agent. 
        Extract all professional email addresses from the following website text.
        
        CRITICAL RULES:
        1. Look for patterns like "email AT company DOT com" or "contact [at] website [dot] fr".
        2. Categorize as 'recruiter/HR' if keywords like jobs, careers, hiring, hr, talent, or recruitment are nearby.
        3. Otherwise, categorize as 'general/contact'.
        4. Also provide a 200-character summary of what this business actually does.
        
        Known mailto links discovered: ${mailtoMatches.join(', ')}
        
        Website Content:
        ${cleanedHtml}`,
        output: {
          schema: z.object({
            emails: z.array(z.object({
              address: z.string().email(),
              type: z.enum(['recruiter/HR', 'general/contact']),
            })),
            businessSummary: z.string()
          })
        }
      });

      // Merge mailto matches with AI results, deduplicating by address
      const allEmails = [...(output?.emails || [])];
      mailtoMatches.forEach(addr => {
        if (!allEmails.some(e => e.address.toLowerCase() === addr.toLowerCase())) {
          allEmails.push({ address: addr, type: 'general/contact' });
        }
      });

      return {
        emails: allEmails,
        websiteContent: output?.businessSummary || '',
        success: true,
      };
    } catch (error) {
      console.error('Extraction Engine failure for URL:', input.url, error);
      return { emails: [], websiteContent: '', success: false };
    }
  }
);
