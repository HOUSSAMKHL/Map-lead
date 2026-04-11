import { config } from 'dotenv';
config();

import '@/ai/flows/classify-lead-email-type.ts';
import '@/ai/flows/analyze-prospect-relevance.ts';
import '@/ai/flows/search-places-flow.ts';
import '@/ai/flows/scrape-website-flow.ts';
