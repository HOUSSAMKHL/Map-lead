import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
const modelName = process.env.GEMINI_MODEL || 'googleai/gemini-1.5-flash';

export const ai = genkit({
  plugins: [googleAI({ apiKey })],
  model: modelName,
});
