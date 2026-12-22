'use server';
/**
 * @fileOverview This file implements a Genkit flow to classify lead email types with resilient fallback.
 *
 * - classifyLeadEmailType - A function that handles the email classification process.
 * - ClassifyLeadEmailTypeInput - The input type for the classifyLeadEmailType function.
 * - ClassifyLeadEmailTypeOutput - The return type for the classifyLeadEmailType function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ClassifyLeadEmailTypeInputSchema = z.object({
  email: z.string().describe('The email address to classify.'),
  pageTitle: z.string().optional().describe('The title of the webpage where the email was found.'),
  surroundingText: z.string().optional().describe('A snippet of text surrounding the email address on the webpage.'),
});
export type ClassifyLeadEmailTypeInput = z.infer<typeof ClassifyLeadEmailTypeInputSchema>;

const ClassifyLeadEmailTypeOutputSchema = z.object({
  emailType: z.enum(['recruiter/HR', 'general/contact']).describe("The classified type of the email: 'recruiter/HR' or 'general/contact'."),
  reasoning: z.string().describe('A brief explanation for the classification.'),
});
export type ClassifyLeadEmailTypeOutput = z.infer<typeof ClassifyLeadEmailTypeOutputSchema>;

export async function classifyLeadEmailType(input: ClassifyLeadEmailTypeInput): Promise<ClassifyLeadEmailTypeOutput> {
  return classifyLeadEmailTypeFlow(input);
}

const classifyLeadEmailTypePrompt = ai.definePrompt({
  name: 'classifyLeadEmailTypePrompt',
  input: { schema: ClassifyLeadEmailTypeInputSchema },
  output: { schema: ClassifyLeadEmailTypeOutputSchema },
  prompt: `You are an AI assistant specialized in classifying business email addresses. Your task is to determine if a given email is primarily for 'recruiter/HR' purposes or 'general/contact' purposes.

Analyze the provided email, page title, and surrounding text to make an accurate classification.

If the email or context contains keywords related to hiring, jobs, careers, HR, talent acquisition, recruitment, or similar, classify it as 'recruiter/HR'. Otherwise, classify it as 'general/contact'.

Email: {{{email}}}
{{#if pageTitle}}Page Title: {{{pageTitle}}}{{/if}}
{{#if surroundingText}}Surrounding Text: """{{{surroundingText}}}"""{{/if}}

Provide the classification and a brief reasoning.`,
});

const HR_PATTERN = /(hr|rh|job|jobs|career|careers|recrut|recrutement|recruitment|talent|hiring|candidat|emploi)/i;

const classifyLeadEmailTypeFlow = ai.defineFlow(
  {
    name: 'classifyLeadEmailTypeFlow',
    inputSchema: ClassifyLeadEmailTypeInputSchema,
    outputSchema: ClassifyLeadEmailTypeOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await classifyLeadEmailTypePrompt(input);
      if (output) return output;
    } catch {
      // Fallback
    }

    const isHr = HR_PATTERN.test(input.email) || 
                 (input.surroundingText && HR_PATTERN.test(input.surroundingText)) ||
                 (input.pageTitle && HR_PATTERN.test(input.pageTitle));

    const emailType: 'recruiter/HR' | 'general/contact' = isHr ? 'recruiter/HR' : 'general/contact';

    return {
      emailType,
      reasoning: isHr ? 'Matched HR / career keyword pattern.' : 'Standard general contact email.'
    };
  }
);
