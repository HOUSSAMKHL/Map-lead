import { SEEDED_COUNTRIES, CountryItem } from './data/countries';
import { FLAT_SECTORS } from './data/industries';

export interface LeadEmail {
  address: string;
  type: 'recruiter/HR' | 'general/contact';
  reasoning?: string;
}

export interface Lead {
  id: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  industry: string;
  city: string;
  country: string;
  rating?: number;
  userRatingsTotal?: number;
  placeId: string;
  emails?: LeadEmail[];
  summary?: string;
  relevanceScore?: number; // Match rate percentage (0-100)
  createdAt: string;
  scrapingStatus?: 'idle' | 'loading' | 'success' | 'failed';
}

export interface CountryData {
  name: string;
  code: string;
  flag?: string;
  region?: string;
  phoneCode?: string;
}

export const COUNTRIES: CountryData[] = SEEDED_COUNTRIES;

export const SECTORS: string[] = FLAT_SECTORS;
