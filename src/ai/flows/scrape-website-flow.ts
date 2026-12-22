'use server';
/**
 * @fileOverview High-performance, resilient extraction engine to scrape business websites for professional email addresses.
 * Combines advanced multi-strategy regex/DOM extraction with AI enhancement, featuring zero-failure fallback
 * when AI APIs are blocked, restricted, or rate-limited.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ScrapeWebsiteInputSchema = z.object({
  url: z.string(),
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

// Junk domains and extensions to discard during scraping
const IGNORED_DOMAINS = new Set([
  'example.com', 'example.org', 'domain.com', 'yourdomain.com', 'test.com',
  'sentry.io', 'wixpress.com', 'wordpress.org', 'schema.org', 'w3.org',
  'github.com', 'google.com', 'apple.com', 'cloudflare.com', 'gravatar.com',
  'bootstrap.com', 'fontawesome.com', 'googleapis.com', 'mysite.com'
]);

const IGNORED_EXTENSIONS = /\.(png|jpe?g|gif|svg|webp|bmp|ico|css|js|woff2?|ttf|eot|mp4|pdf|zip)$/i;

const HR_KEYWORDS_REGEX = /(hr|rh|job|jobs|career|careers|recrut|recrutement|recruitment|talent|hiring|candidat|emploi|work|stage)/i;

/**
 * Normalizes URL and ensures protocol
 */
function normalizeUrl(rawUrl: string): string {
  let url = rawUrl.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}`;
  }
  return url;
}

/**
 * Decodes HTML entities like &#64; -> @, &#46; -> .
 */
function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&#64;/g, '@')
    .replace(/&#46;/g, '.')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/**
 * Extracts emails using regex, mailto links, and obfuscation patterns from raw HTML
 */
function extractEmailsLocally(html: string): { address: string; type: 'recruiter/HR' | 'general/contact' }[] {
  const decodedHtml = decodeHtmlEntities(html);
  const foundMap = new Map<string, 'recruiter/HR' | 'general/contact'>();

  // 1. Mailto links extraction (highest confidence)
  const mailtoRegex = /href=["']mailto:([^"'?#\s>]+)/gi;
  let match: RegExpExecArray | null;
  while ((match = mailtoRegex.exec(decodedHtml)) !== null) {
    try {
      const email = decodeURIComponent(match[1]).trim().toLowerCase();
      if (isValidEmail(email)) {
        const type = classifyEmailType(email, getSurroundingText(decodedHtml, match.index));
        foundMap.set(email, type);
      }
    } catch {
      // ignore malformed URI
    }
  }

  // 2. Standard pattern matching in entire HTML and text
  const standardRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
  while ((match = standardRegex.exec(decodedHtml)) !== null) {
    const email = match[0].trim().toLowerCase();
    if (isValidEmail(email) && !foundMap.has(email)) {
      const type = classifyEmailType(email, getSurroundingText(decodedHtml, match.index));
      foundMap.set(email, type);
    }
  }

  // 3. Obfuscated email patterns: "contact [at] domain [dot] com", "info (at) domain.fr"
  const obfuscatedRegex = /([a-zA-Z0-9._%+-]+)\s*(?:\[at\]|\(at\)|\[@\])\s*([a-zA-Z0-9.-]+)\s*(?:\[dot\]|\(dot\)|\.)\s*([a-zA-Z]{2,})/gi;
  while ((match = obfuscatedRegex.exec(decodedHtml)) !== null) {
    const email = `${match[1]}@${match[2]}.${match[3]}`.toLowerCase();
    if (isValidEmail(email) && !foundMap.has(email)) {
      const type = classifyEmailType(email, getSurroundingText(decodedHtml, match.index));
      foundMap.set(email, type);
    }
  }

  return Array.from(foundMap.entries()).map(([address, type]) => ({ address, type }));
}

/**
 * Validates if an email is legitimate and not an asset filename or dummy domain
 */
function isValidEmail(email: string): boolean {
  if (!email || email.length < 5 || email.length > 100) return false;
  if (!email.includes('@')) return false;

  const [local, domain] = email.split('@');
  if (!local || !domain || !domain.includes('.')) return false;

  // Filter out image assets like logo@2x.png
  if (IGNORED_EXTENSIONS.test(email)) return false;

  // Filter out dummy or CDN domains
  const cleanDomain = domain.toLowerCase();
  if (IGNORED_DOMAINS.has(cleanDomain)) return false;
  if (cleanDomain.endsWith('.png') || cleanDomain.endsWith('.jpg') || cleanDomain.endsWith('.webp')) return false;

  // Filter out numeric prefixes like "2x", "3x", "100"
  if (/^\d+x?$/i.test(local)) return false;

  return true;
}

/**
 * Classifies email into recruiter/HR or general/contact
 */
function classifyEmailType(email: string, surroundingContext: string): 'recruiter/HR' | 'general/contact' {
  const localPart = email.split('@')[0] || '';
  if (HR_KEYWORDS_REGEX.test(localPart)) {
    return 'recruiter/HR';
  }
  if (HR_KEYWORDS_REGEX.test(surroundingContext)) {
    return 'recruiter/HR';
  }
  return 'general/contact';
}

function getSurroundingText(text: string, index: number, radius = 60): string {
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + radius);
  return text.substring(start, end).toLowerCase();
}

/**
 * Extracts fallback website summary from meta description, title, and headings
 */
function extractLocalSummary(html: string): string {
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
                    html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i) ||
                    html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);

  const title = titleMatch ? titleMatch[1].trim() : '';
  const desc = descMatch ? descMatch[1].trim() : '';

  if (title && desc) {
    return `${title} - ${desc}`.substring(0, 300);
  }
  if (desc) return desc.substring(0, 300);
  if (title) return title.substring(0, 300);

  // Fallback to text snippet
  const cleaned = html
    .replace(/<script\b[^<]*>([\s\S]*?)<\/script>/gim, '')
    .replace(/<style\b[^<]*>([\s\S]*?)<\/style>/gim, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned.substring(0, 200);
}

const scrapeWebsiteFlow = ai.defineFlow(
  {
    name: 'scrapeWebsiteFlow',
    inputSchema: ScrapeWebsiteInputSchema,
    outputSchema: ScrapeWebsiteOutputSchema,
  },
  async (input) => {
    const targetUrl = normalizeUrl(input.url);

    try {
      // 1. Fetch website with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(targetUrl, {
        headers: { 
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        signal: controller.signal,
        next: { revalidate: 3600 }
      }).catch(err => {
        return null;
      });

      clearTimeout(timeoutId);

      if (!response || !response.ok) {
        return { emails: [], websiteContent: '', success: false };
      }

      const html = await response.text();

      // 2. High-speed local regex & DOM extraction (always reliable, 0ms latency)
      const localEmails = extractEmailsLocally(html);
      const localSummary = extractLocalSummary(html);

      // 3. AI Enhancement (Gemini) - Wrapped in isolated try/catch so API 403 or quota limits NEVER crash extraction!
      let aiEmails: { address: string; type: 'recruiter/HR' | 'general/contact' }[] = [];
      let aiSummary = '';

      try {
        const cleanedHtml = html
          .replace(/<script\b[^<]*>([\s\S]*?)<\/script>/gim, '')
          .replace(/<style\b[^<]*>([\s\S]*?)<\/style>/gim, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .substring(0, 10000);

        const aiResult = await ai.generate({
          prompt: `You are a professional Data Extraction Agent. 
Extract all professional email addresses from the following website text.
CRITICAL RULES:
1. Extract professional emails and categorize as 'recruiter/HR' if related to jobs, careers, hiring, hr. Otherwise 'general/contact'.
2. Provide a 150-character summary of what this business actually does.
Known preliminary emails: ${localEmails.map(e => e.address).join(', ')}

Website Content:
${cleanedHtml}`,
          output: {
            schema: z.object({
              emails: z.array(z.object({
                address: z.string(),
                type: z.enum(['recruiter/HR', 'general/contact']),
              })),
              businessSummary: z.string().optional()
            })
          }
        });

        if (aiResult?.output?.emails) {
          aiEmails = aiResult.output.emails.filter(e => isValidEmail(e.address));
        }
        if (aiResult?.output?.businessSummary) {
          aiSummary = aiResult.output.businessSummary;
        }
      } catch (aiError: any) {
        // Expected when Generative Language API is blocked or key is restricted
        console.warn(`[Scrape Website] Gemini API unavailable (${aiError?.message || 'blocked'}). Using robust local extraction engine.`);
      }

      // 4. Merge local emails with AI emails (deduplicating by address)
      const emailMap = new Map<string, 'recruiter/HR' | 'general/contact'>();
      localEmails.forEach(e => emailMap.set(e.address.toLowerCase(), e.type));
      aiEmails.forEach(e => {
        const lower = e.address.toLowerCase();
        if (!emailMap.has(lower) || e.type === 'recruiter/HR') {
          emailMap.set(lower, e.type);
        }
      });

      const finalEmails = Array.from(emailMap.entries()).map(([address, type]) => ({ address, type }));
      const finalSummary = aiSummary || localSummary;

      return {
        emails: finalEmails,
        websiteContent: finalSummary,
        success: true,
      };
    } catch (error) {
      console.error('Extraction Engine error for URL:', input.url, error);
      return { emails: [], websiteContent: '', success: false };
    }
  }
);
