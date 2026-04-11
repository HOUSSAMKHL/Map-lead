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
}

export const COUNTRIES: CountryData[] = [
  { name: 'United States', code: 'US' },
  { name: 'United Kingdom', code: 'GB' },
  { name: 'Germany', code: 'DE' },
  { name: 'France', code: 'FR' },
  { name: 'Canada', code: 'CA' },
  { name: 'Australia', code: 'AU' },
  { name: 'India', code: 'IN' },
  { name: 'Japan', code: 'JP' },
  { name: 'Brazil', code: 'BR' },
  { name: 'Spain', code: 'ES' },
  { name: 'Italy', code: 'IT' },
];

export const SECTORS = [
  'IT & Software',
  'Restaurants & Cafes',
  'Marketing Agencies',
  'Real Estate',
  'Healthcare & Clinics',
  'Education & Schools',
  'Legal Services',
  'Finance & Accounting',
  'Construction & Architecture',
  'Retail & E-commerce',
  'Dental Clinics',
  'Beauty Salons',
  'Gyms & Fitness',
  'Auto Repair',
  'Law Firms'
];
