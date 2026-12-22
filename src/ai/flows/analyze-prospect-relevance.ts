'use server';
/**
 * @fileOverview A flow for analyzing business prospect relevance with resilient fallback.
 *
 * - analyzeProspectRelevance - A function that analyzes the relevance of a business prospect.
 * - AnalyzeProspectRelevanceInput - The input type for the analyzeProspectRelevance function.
 * - AnalyzeProspectRelevanceOutput - The return type for the analyzeProspectRelevance function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeProspectRelevanceInputSchema = z.object({
  websiteContent: z.string().describe('The scraped content of the business website.'),
  searchQuery: z.string().describe('The original search query used to find the business (e.g., "restaurants in Paris", "IT companies in Berlin").'),
  targetIndustry: z.string().describe('The target industry specified by the user.'),
});
export type AnalyzeProspectRelevanceInput = z.infer<typeof AnalyzeProspectRelevanceInputSchema>;

const AnalyzeProspectRelevanceOutputSchema = z.object({
  summary: z.string().describe('A short, AI-generated summary of the business\'s main offerings.'),
  relevanceScore: z.number().min(0).max(10).describe('A relevance score between 0 and 10, indicating how well the business fits the search query and target industry. 10 is a perfect fit, 0 is no fit.'),
});
export type AnalyzeProspectRelevanceOutput = z.infer<typeof AnalyzeProspectRelevanceOutputSchema>;

const analyzeProspectRelevancePrompt = ai.definePrompt({
  name: 'analyzeProspectRelevancePrompt',
  input: { schema: AnalyzeProspectRelevanceInputSchema },
  output: { schema: AnalyzeProspectRelevanceOutputSchema },
  prompt: `You are an AI analyst designed to assess business prospects. Your task is to analyze the provided website content for a business and determine its main offerings, then rate its relevance to a given search query and target industry.

Based on the following information:
Website Content:
{{{websiteContent}}}

Original Search Query: "{{{searchQuery}}}"
Target Industry: "{{{targetIndustry}}}"

Provide:
1. A concise summary of the business's main offerings.
2. A relevance score from 0 to 10. A score of 10 means a perfect fit with the search query and target industry, while 0 means no relevance at all.

Ensure the output strictly adheres to the JSON schema:
{{outputSchema}}`,
});

/**
 * Fallback relevance scoring based on keyword overlap when AI service is unavailable
 */
function calculateFallbackRelevance(content: string, industry: string, query: string): { summary: string; relevanceScore: number } {
  const text = (content + ' ' + query).toLowerCase();
  const industryTerms = industry.toLowerCase().split(/[&,/ -]+/).filter(w => w.length > 2);

  let matchCount = 0;
  for (const term of industryTerms) {
    if (text.includes(term)) {
      matchCount++;
    }
  }

  // Calculate score between 5 and 9 if matching, or 4 if generic
  let score = 5;
  if (industryTerms.length > 0) {
    const ratio = matchCount / industryTerms.length;
    score = Math.min(10, Math.max(3, Math.round(5 + ratio * 4)));
  }

  const cleanSummary = content.slice(0, 180).trim() || `${industry} business match.`;

  return {
    summary: cleanSummary,
    relevanceScore: score
  };
}

const analyzeProspectRelevanceFlow = ai.defineFlow(
  {
    name: 'analyzeProspectRelevanceFlow',
    inputSchema: AnalyzeProspectRelevanceInputSchema,
    outputSchema: AnalyzeProspectRelevanceOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await analyzeProspectRelevancePrompt(input);
      if (output && typeof output.relevanceScore === 'number') {
        return output;
      }
      return calculateFallbackRelevance(input.websiteContent, input.targetIndustry, input.searchQuery);
    } catch (error: any) {
      // Graceful fallback when Gemini API key is restricted or blocked
      return calculateFallbackRelevance(input.websiteContent, input.targetIndustry, input.searchQuery);
    }
  }
);

export async function analyzeProspectRelevance(input: AnalyzeProspectRelevanceInput): Promise<AnalyzeProspectRelevanceOutput> {
  return analyzeProspectRelevanceFlow(input);
}
